import crypto from 'crypto'
import {jwtDecode} from 'jwt-decode'
import {data, redirect} from 'react-router'
import {logger} from './logger.server'
import {sessionCookie} from './session.server'

/**
 * Throws an error or redirect based on the condition
 * @param condition condition to check
 * @param redirectOrMessage redirect URL or error message
 * @param responseInit optional response init
 * @throws redirect or error
 */
export function invariant(
	condition: unknown,
	redirectOrMessage: string,
	responseInit?: ResponseInit | number
): asserts condition {
	if (!condition) {
		responseInit =
			typeof responseInit === 'number' ? {status: responseInit} : responseInit
		if (redirectOrMessage.startsWith('/')) {
			throw redirect(redirectOrMessage)
		}
		throw data(redirectOrMessage, responseInit ?? {status: 400})
	}
}

/**
 * Generates a random state string of the specified length for CSRF protection
 * @param length length of the state string
 * @returns A random state string
 */

export function generateState(length: number = 32) {
	const state = crypto.randomBytes(length).toString('base64url')
	logger.debug('Generated CSRF state', {state})
	return state
}

/**
 * Class for generating and verifying PKCE (Proof Key for Code Exchange) code challenge and verifier.
 *
 */
export class PKCE {
	generateCodeVerifier() {
		const codeVerifier = crypto.randomBytes(32).toString('base64url') // 32 bytes = 43 chars base64url (minimum)
		logger.debug('Generated PKCE code verifier', {codeVerifier})
		return codeVerifier
	}

	generateCodeChallenge(codeVerifier: string) {
		const codeChallenge = crypto
			.createHash('sha256')
			.update(codeVerifier)
			.digest('base64url')
		logger.debug('Generated PKCE code challenge', {codeChallenge})
		return codeChallenge
	}
}

/**
 *
 * @param expires_at TimeStamp of token expiration (in ms)
 * @returns True if token has expired
 */
export function isExpired(expires_at: number = 0) {
	return Date.now() > expires_at
}

export async function requireAuthentication(request: Request) {
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
	const idToken = session.get('id_token')
	const expiresAt = session.get('id_token_expires_at')
	if (idToken && !isExpired(expiresAt)) return
	try {
		logger.auth('ID token expired, attempting refresh', {
			idToken,
			expiresAt,
			refreshToken: session.get('refresh_token'),
		})
		await refreshSessionToken(session)
	} catch {
		throw redirect('/auth/login', {
			headers: {
				'Set-Cookie': await sessionCookie.destroySession(session),
			},
		})
	}
}

export async function requireAuthorization(request: Request) {
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
	const accessToken = session.get('access_token')
	const expiresAt = session.get('access_token_expires_at')
	if (!accessToken || isExpired(expiresAt)) {
		throw data('Unauthorized', {status: 401})
	}
}

export async function requireAnonymous(request: Request) {
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
	const idToken = session.get('id_token')
	if (idToken && !isExpired(session.get('id_token_expires_at'))) {
		throw redirect('/profile')
	}
}

export async function logout(request: Request) {
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
	logger.info('User logged out', {sessionId: session.id})
	return redirect('/auth/login', {
		headers: {
			'Set-Cookie': await sessionCookie.destroySession(session),
		},
	})
}

async function refreshSessionToken(
	session: Awaited<ReturnType<typeof sessionCookie.getSession>>
) {
	const response = await fetch(process.env.AUTH0_TOKEN_URL, {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({
			grant_type: 'refresh_token',
			client_id: process.env.AUTH0_CLIENT_ID,
			client_secret: process.env.AUTH0_CLIENT_SECRET,
			refresh_token: session.get('refresh_token'),
		}),
	})
	if (!response.ok) {
		logger.warn('Refresh token missing or refresh failed, redirecting to login', {
			sessionId: session.id,
		})
		throw redirect('/auth/login', {
			headers: {
				'Set-Cookie': await sessionCookie.destroySession(session),
			},
		})
	}
	const tokens = (await response.json()) as {
		access_token: string
		id_token: string
		expires_in: number
	}
	if (!tokens.id_token || !tokens.expires_in) {
		throw new Error('Invalid refresh response')
	}
	logger.success('Token refresh succeeded', {
		idToken: tokens.id_token,
		accessToken: tokens.access_token,
	})

	session.set('access_token', tokens.access_token)
	session.set('id_token', tokens.id_token)
	session.set('access_token_expires_at', Date.now() + tokens.expires_in * 1000)
	const {exp: idTokenExpiresAt} = jwtDecode(tokens.id_token)
	if (!idTokenExpiresAt) throw new Error('ID token missing exp claim')
	session.set('id_token_expires_at', idTokenExpiresAt * 1000)
	return data(null, {
		headers: {
			'Set-Cookie': await sessionCookie.commitSession(session),
		},
	})
}

export function getDomainURL(request: Request) {
	const host =
		request.headers.get('X-Forwarded-Host') ??
		request.headers.get('host') ??
		new URL(request.url).host
	const protocol = request.headers.get('X-Forwarded-Proto') ?? 'http'
	return `${protocol}://${host}`
}
