import {data, redirect} from 'react-router'
import {invariant} from '~/utils/misc'
import {sessionCookie} from '~/utils/session.server'
import type {Route} from './+types/callback'

export async function loader({request}: Route.LoaderArgs) {
	const url = new URL(request.url)
	const code = url.searchParams.get('code')
	const error = url.searchParams.get('error')

	// Handle OAuth errors
	if (error) {
		const errorDescription = url.searchParams.get('error_description')
		throw data(`OAuth Error: ${error} - ${errorDescription}`, {
			status: 400,
			headers: {'Content-Type': 'text/plain'},
		})
	}

	invariant(code, 'Missing authorization code')

	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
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
		const response = await fetch(process.env.AUTH0_TOKEN_URL, {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({
				grant_type: 'authorization_code',
				code: code,
				redirect_uri: process.env.AUTH0_REDIRECT_URI,
				client_id: process.env.AUTH0_CLIENT_ID,
				client_secret: process.env.AUTH0_CLIENT_SECRET,
				code_verifier: codeVerifier,
			}),
		})

		if (!response.ok) {
			const errorData = await response.text()
			throw new Error(`Token exchange failed: ${errorData}`)
		}

		const tokens = (await response.json()) as {
			access_token: string
			id_token: string
			scope: string
			token_type: string
			expires_in: number
		}

		// Store tokens in session
		session.set('access_token', tokens.access_token)
		session.set('id_token', tokens.id_token)
		session.set('scope', tokens.scope)
		session.set('token_type', tokens.token_type)
		session.set('expires_in', tokens.expires_in)

		// Clear OAuth flow data
		session.unset('code_verifier')
		session.unset('state')

		return redirect('/profile', {
			headers: {
				'Set-Cookie': await sessionCookie.commitSession(session, {
					maxAge: 60 * 60 * 24 * 7, // 7 days
				}),
			},
		})
	} catch (error) {
		console.error('Failed to exchange authorization code:', error)
		throw data('Authentication failed. Please try again.', {status: 500})
	}
}
