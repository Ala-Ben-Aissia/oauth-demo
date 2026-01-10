import {jwtDecode} from 'jwt-decode'
import {data, redirect} from 'react-router'
import {logger} from '~/utils/logger.server'
import {getDomainURL, invariant} from '~/utils/misc'
import {sessionCookie} from '~/utils/session.server'
import type {Route} from '../+types/callback'

export async function loader({request}: Route.LoaderArgs) {
	const url = new URL(request.url)
	const code = url.searchParams.get('code')
	const error = url.searchParams.get('error')
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))

	// Handle OAuth errors
	if (error) {
		if (error === 'access_denied') {
			return redirect('/', {
				headers: {
					'Set-Cookie': await sessionCookie.destroySession(session),
				},
			})
		}
		const errorDescription = url.searchParams.get('error_description')
		throw data(`OAuth Error: ${error} - ${errorDescription}`, {
			status: 400,
		})
	}

	invariant(code, 'Missing authorization code')

	const codeVerifier = session.get('code_verifier')
	const state = session.get('state')

	invariant(codeVerifier, 'Missing code verifier')
	invariant(state, 'Missing state parameter')

	// Verify state parameter (CSRF protection)
	const returnedState = url.searchParams.get('state')
	if (returnedState !== state) {
		throw data('Invalid state parameter', {status: 400})
	}

	try {
		// Exchange authorization code for tokens
		const redirectUri = `${getDomainURL(request)}/auth/callback`
		const response = await fetch(process.env.AUTH0_TOKEN_URL, {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({
				grant_type: 'authorization_code',
				code: code,
				redirect_uri: redirectUri,
				client_id: process.env.AUTH0_CLIENT_ID,
				client_secret: process.env.AUTH0_CLIENT_SECRET,
				code_verifier: codeVerifier,
			}),
		})

		if (!response.ok) {
			const errorData = await response.text()
			logger.error('Token exchange failed', errorData)
			throw new Error(`Token exchange failed: ${errorData}`)
		}

		const tokens = (await response.json()) as {
			access_token: string
			id_token: string
			scope: string
			token_type: string
			expires_in: number // in seconds
			refresh_token: string
		}
		logger.auth('Exchanged authorization code for tokens', {code, tokens})
		// Store tokens in session
		session.set('access_token', tokens.access_token)
		session.set('id_token', tokens.id_token)
		session.set('scope', tokens.scope)
		session.set('token_type', tokens.token_type)
		const accessTokenExpiresAt = Date.now() + tokens.expires_in * 1000
		session.set('access_token_expires_at', accessTokenExpiresAt)
		const idTokenClaim = jwtDecode(tokens.id_token)
		session.set('id_token_expires_at', (idTokenClaim.exp ?? 0) * 1000)
		if (tokens.refresh_token) {
			session.set('refresh_token', tokens.refresh_token)
		}
		if ('auth_time' in idTokenClaim && typeof idTokenClaim.auth_time === 'number') {
			// for sensitive route protection (e.g. requireRecentLogin)
			session.set('auth_time', idTokenClaim.auth_time)
		}

		// Clear OAuth flow data
		session.unset('code_verifier')
		session.unset('state')

		return redirect('/profile', {
			headers: {
				'Set-Cookie': await sessionCookie.commitSession(session),
			},
		})
	} catch (error) {
		console.error('Failed to exchange authorization code:', error)
		throw data('Authentication failed. Please try again.', {status: 500})
	}
}

export default function Callback() {
	return (
		<div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
			<div className="text-center">
				{/* Animated Lock Icon */}
				<div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 dark:bg-blue-500 rounded-full mb-6 shadow-xl animate-pulse">
					<svg
						className="w-10 h-10 text-white"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
						/>
					</svg>
				</div>

				{/* Loading Text */}
				<h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
					Completing authentication...
				</h2>
				<p className="text-gray-600 dark:text-gray-400 mb-8">
					Please wait while we securely sign you in
				</p>

				{/* Loading Spinner */}
				<div className="flex justify-center">
					<div className="w-12 h-12 border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin"></div>
				</div>

				{/* Security Note */}
				<div className="mt-8 inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
					<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
						/>
					</svg>
					<span>Secured with OAuth 2.0 + PKCE</span>
				</div>
			</div>
		</div>
	)
}
