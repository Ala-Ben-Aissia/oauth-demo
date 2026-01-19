import {createCookieSessionStorage} from 'react-router'

// type SessionData = {
// 	code_verifier: string
// 	state: string
// 	access_token: string
// 	id_token: string
// 	scope: string
// 	token_type: string
// 	access_token_expires_at: number
// 	id_token_expires_at: number
// 	refresh_token: string
// 	auth_time: number
// }

// export const sessionCookie = createCookieSessionStorage<SessionData>({
// 	cookie: {
// 		name: '__session',
// 		path: '/',
// 		sameSite: 'lax',
// 		httpOnly: true,
// 		secure: process.env.NODE_ENV === 'production',
// 		secrets: process.env.SESSION_SECRET.split(','),
// 		maxAge: 60 * 60 * 24 * 7, // 7 days
// 	},
// })

export function getSessionExpirationDate() {
	return new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) // 7 days from now
}

export const sessionCookie = createCookieSessionStorage({
	cookie: {
		name: '__session',
		path: '/',
		sameSite: 'lax',
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		secrets: process.env.SESSION_SECRET.split(','),
		maxAge: getSessionExpirationDate().getTime() / 1000, // in seconds
	},
})
