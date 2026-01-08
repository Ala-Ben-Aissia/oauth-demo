import {createCookieSessionStorage} from 'react-router'

type SessionData = {
	code_verifier: string
	state: string
	access_token: string
	id_token: string
	scope: string
	token_type: string
	expires_in: number
}

export const sessionCookie = createCookieSessionStorage<SessionData>({
	cookie: {
		name: '__session',
		path: '/',
		sameSite: 'lax',
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		secrets: process.env.SESSION_SECRET.split(','),
		maxAge: 60 * 10, // 10 minutes
	},
})
