// ============================================================================
// utils/oauth/handlers.ts - Generic OAuth flow handlers
// ============================================================================

import {redirect} from 'react-router'
import {PKCE} from './pkce.ts'
import {getProvider} from './providers.ts'
import {OAUTH_FLOW_MAX_AGE, oauthSessionStorage} from './session.ts'
import type {
	OAuthProviderConfig,
	OAuthTokens,
	ProviderName,
	ProviderUser,
} from './types.ts'
import {OAuthError} from './types.ts'

// ============================================================================
// INITIATE OAUTH - Step 1: Redirect to provider
// ============================================================================

/**
 * Initiates OAuth flow by redirecting to the provider's authorization endpoint.
 *
 * Security features:
 * - Generates cryptographically secure state for CSRF protection
 * - Implements PKCE for additional security (when provider requires it)
 * - Stores state/verifier in short-lived secure cookie
 *
 * @param request - The incoming request
 * @param providerName - Name of the OAuth provider (e.g., 'github')
 * @param redirectTo - Optional URL to redirect to after successful auth
 */
export async function initiateOAuth(
	request: Request,
	providerName: ProviderName,
	redirectTo?: string,
): Promise<Response> {
	const provider = getProvider(providerName)

	// Get or create OAuth session
	const session = await oauthSessionStorage.getSession(request.headers.get('Cookie'))

	// Generate security parameters
	const state = PKCE.generateState()
	session.set('state', state)

	if (redirectTo) {
		session.set('redirectTo', redirectTo)
	}

	// Generate PKCE parameters if required
	let codeChallenge: string | undefined
	if (provider.usePKCE) {
		const codeVerifier = PKCE.generateCodeVerifier()
		codeChallenge = PKCE.generateCodeChallenge(codeVerifier)
		session.set('codeVerifier', codeVerifier)
	}

	// Build authorization URL
	const redirectUri = `${process.env.APP_DOMAIN}/auth/${providerName}/callback`
	const authUrl = new URL(provider.authorizeEndpoint)

	provider.buildAuthorizeUrl!(authUrl, {
		clientId: provider.clientId,
		redirectUri,
		state,
		codeChallenge,
		scopes: provider.scopes,
	})

	return redirect(authUrl.toString(), {
		headers: {
			'Set-Cookie': await oauthSessionStorage.commitSession(session, {
				maxAge: OAUTH_FLOW_MAX_AGE,
			}),
		},
	})
}

// ============================================================================
// HANDLE OAUTH CALLBACK - Step 2: Process provider callback
// ============================================================================

export interface OAuthCallbackResult {
	provider: OAuthProviderConfig
	tokens: OAuthTokens
	user: ProviderUser
	redirectTo?: string
}

/**
 * Handles OAuth callback from provider.
 *
 * This function:
 * 1. Validates state parameter (CSRF protection)
 * 2. Checks for provider errors
 * 3. Exchanges authorization code for access token
 * 4. Fetches user profile from provider
 * 5. Returns normalized user data
 *
 * @throws {OAuthError} If any step fails
 */
export async function handleOAuthCallback(params: {
	request: Request
	providerName: ProviderName
}): Promise<OAuthCallbackResult> {
	const {request, providerName} = params
	const provider = getProvider(providerName)
	const url = new URL(request.url)

	// ============================================================================
	// STEP 1: Validate session and state
	// ============================================================================

	const session = await oauthSessionStorage.getSession(request.headers.get('Cookie'))

	const expectedState = session.get('state')
	const returnedState = url.searchParams.get('state')

	if (!expectedState || returnedState !== expectedState) {
		throw new OAuthError(
			'Invalid state parameter. This may be a CSRF attack or an expired OAuth session.',
			'invalid_state',
			providerName,
		)
	}

	// ============================================================================
	// STEP 2: Check for provider errors (e.g., user denied access)
	// ============================================================================

	const error = url.searchParams.get('error')
	if (error) {
		const errorDescription =
			url.searchParams.get('error_description') || 'No description provided'
		const errorUri = url.searchParams.get('error_uri')

		throw new OAuthError(errorDescription, error, providerName, {errorUri})
	}

	// ============================================================================
	// STEP 3: Get authorization code
	// ============================================================================

	const code = url.searchParams.get('code')
	if (!code) {
		throw new OAuthError(
			'No authorization code received from provider.',
			'missing_code',
			providerName,
		)
	}

	// ============================================================================
	// STEP 4: Exchange code for access token
	// ============================================================================

	const redirectUri = url.origin + url.pathname
	const tokenBody = provider.buildTokenBody!({
		code,
		redirectUri,
		codeVerifier: session.get('codeVerifier'),
		clientId: provider.clientId,
		clientSecret: provider.clientSecret,
	})

	// Prepare request body based on content type
	const body =
		provider.tokenContentType === 'application/json'
			? JSON.stringify(tokenBody)
			: new URLSearchParams(tokenBody).toString()

	const tokenResponse = await fetch(provider.tokenEndpoint, {
		method: 'POST',
		headers: {
			'Content-Type': provider.tokenContentType!,
			Accept: 'application/json',
			...provider.tokenHeaders,
		},
		body,
	})

	if (!tokenResponse.ok) {
		const errorText = await tokenResponse.text()
		let errorData: any
		try {
			errorData = JSON.parse(errorText)
		} catch {
			errorData = {raw: errorText}
		}

		throw new OAuthError(
			`Token exchange failed: ${tokenResponse.statusText}`,
			'token_exchange_failed',
			providerName,
			{
				status: tokenResponse.status,
				error: errorData,
			},
		)
	}

	const tokenData = await tokenResponse.json()
	const tokens = provider.parseTokenResponse(tokenData)

	// ============================================================================
	// STEP 5: Fetch user profile
	// ============================================================================

	const userHeaders = provider.userHeaders!(tokens.accessToken)
	const userResponse = await fetch(provider.userInfoEndpoint, {
		headers: userHeaders,
	})

	if (!userResponse.ok) {
		throw new OAuthError(
			`Failed to fetch user profile: ${userResponse.statusText}`,
			'user_fetch_failed',
			providerName,
			{status: userResponse.status},
		)
	}

	const userData = await userResponse.json()
	const user = provider.parseUserResponse(userData)

	// ============================================================================
	// STEP 6: Return complete result
	// ============================================================================

	return {
		provider,
		tokens,
		user,
		redirectTo: session.get('redirectTo'),
	}
}

// ============================================================================
// CLEANUP - Destroy OAuth session
// ============================================================================

/**
 * Destroys the OAuth session cookie.
 * Call this after successfully handling the callback.
 */
export async function destroyOAuthSession(request: Request): Promise<string> {
	const session = await oauthSessionStorage.getSession(request.headers.get('Cookie'))
	return await oauthSessionStorage.destroySession(session)
}
