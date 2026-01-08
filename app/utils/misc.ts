import crypto from 'crypto'
import {data, redirect} from 'react-router'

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

export function generateState(length: number = 32) {
	const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
	let state = ''
	for (let i = 0; i < length; i++) {
		state += charset.charAt(Math.floor(Math.random() * charset.length))
	}
	return state
}

export class PKCE {
	generateCodeVerifier() {
		return crypto.randomBytes(32).toString('base64url') // 32 bytes = 43 chars base64url (minimum)
	}

	generateCodeChallenge(codeVerifier: string) {
		return crypto.createHash('sha256').update(codeVerifier).digest('base64url')
	}
}
