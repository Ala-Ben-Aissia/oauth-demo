import crypto from 'crypto'
import {data, redirect} from 'react-router'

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
	const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
	let state = ''
	for (let i = 0; i < length; i++) {
		state += charset.charAt(Math.floor(Math.random() * charset.length))
	}
	return state
}

/**
 * Class for generating and verifying PKCE (Proof Key for Code Exchange) code challenge and verifier.
 *
 */
export class PKCE {
	generateCodeVerifier() {
		return crypto.randomBytes(32).toString('base64url') // 32 bytes = 43 chars base64url (minimum)
	}

	generateCodeChallenge(codeVerifier: string) {
		return crypto.createHash('sha256').update(codeVerifier).digest('base64url')
	}
}

/**
 *
 * @param expires_in Number of milliseconds until token expires
 * @returns True if token has expired
 */
export function isExpired(expires_in: number = 0) {
	return Date.now() > expires_in
}
