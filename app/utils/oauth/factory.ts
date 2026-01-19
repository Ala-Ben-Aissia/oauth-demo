import {
	OAuthTokensSchema,
	type AuthorizeParams,
	type OAuthProviderConfig,
	type OAuthTokens,
	type ProviderName,
	type ProviderUser,
	type TokenExchangeParams,
} from './types.ts'

interface CreateProviderOptions {
	name: ProviderName
	label: string

	// Environment variable names (not the values)
	clientIdEnv: string
	clientSecretEnv?: string

	// OAuth configuration
	scopes: string[]
	usePKCE?: boolean

	// Endpoints
	authorizeEndpoint: string
	tokenEndpoint: string
	userInfoEndpoint: string

	// Required: Provider-specific user parser
	parseUserResponse: (raw: unknown) => ProviderUser

	// Optional: Override defaults when needed
	buildAuthorizeUrl?: (base: URL, params: AuthorizeParams) => void
	buildTokenBody?: (params: TokenExchangeParams) => Record<string, string>
	tokenContentType?: 'application/json' | 'application/x-www-form-urlencoded'
	tokenHeaders?: Record<string, string>
	userHeaders?: (accessToken: string) => Record<string, string>
	parseTokenResponse?: (raw: unknown) => OAuthTokens
}

/**
 * Creates an OAuth provider configuration with intelligent defaults.
 * Only requires provider-specific details - handles standard OAuth2 automatically.
 */
export function createOAuthProvider(options: CreateProviderOptions): OAuthProviderConfig {
	// Validate environment variables exist
	const clientId = process.env[options.clientIdEnv]
	if (!clientId) {
		throw new Error(
			`Missing environment variable: ${options.clientIdEnv}. ` +
				`Add it to your .env file to enable ${options.label} authentication.`,
		)
	}

	const clientSecret = options.clientSecretEnv
		? process.env[options.clientSecretEnv]
		: undefined

	if (options.clientSecretEnv && !clientSecret) {
		throw new Error(
			`Missing environment variable: ${options.clientSecretEnv}. ` +
				`Add it to your .env file to enable ${options.label} authentication.`,
		)
	}

	return {
		name: options.name,
		label: options.label,
		clientId,
		clientSecret,
		scopes: options.scopes,
		usePKCE: options.usePKCE ?? true,
		authorizeEndpoint: options.authorizeEndpoint,
		tokenEndpoint: options.tokenEndpoint,
		userInfoEndpoint: options.userInfoEndpoint,

		// DEFAULT: Standard OAuth2 authorization URL builder
		buildAuthorizeUrl:
			options.buildAuthorizeUrl ??
			((base, params) => {
				base.searchParams.set('response_type', 'code')
				base.searchParams.set('client_id', params.clientId)
				base.searchParams.set('redirect_uri', params.redirectUri)
				base.searchParams.set('state', params.state)
				base.searchParams.set('scope', params.scopes.join(' '))

				if (params.codeChallenge) {
					base.searchParams.set('code_challenge', params.codeChallenge)
					base.searchParams.set('code_challenge_method', 'S256')
				}
			}),

		// DEFAULT: Standard OAuth2 token exchange body
		buildTokenBody:
			options.buildTokenBody ??
			(params => {
				const body: Record<string, string> = {
					grant_type: 'authorization_code',
					code: params.code,
					redirect_uri: params.redirectUri,
					client_id: params.clientId,
				}

				if (params.clientSecret) {
					body.client_secret = params.clientSecret
				}

				if (params.codeVerifier) {
					body.code_verifier = params.codeVerifier
				}

				return body
			}),

		// DEFAULT: JSON content type (most common)
		tokenContentType: options.tokenContentType ?? 'application/json',

		// DEFAULT: No extra headers
		tokenHeaders: options.tokenHeaders ?? {},

		// DEFAULT: Bearer token authorization
		userHeaders:
			options.userHeaders ??
			(accessToken => ({
				Authorization: `Bearer ${accessToken}`,
			})),

		// DEFAULT: Standard token response parser
		parseTokenResponse:
			options.parseTokenResponse ??
			((raw: unknown) => {
				const data = raw as any
				return OAuthTokensSchema.parse({
					accessToken: data.access_token,
					refreshToken: data.refresh_token,
					expiresIn: data.expires_in,
					tokenType: data.token_type,
					scope: data.scope,
				})
			}),

		// REQUIRED: Provider-specific user parser
		parseUserResponse: options.parseUserResponse,
	}
}
