import {createCookieSessionStorage} from 'react-router'

/**
 * OAuth session data stored in secure cookie during the OAuth flow.
 * This is separate from the user's main session.
 */
export interface OAuthSessionData {
	state: string
	codeVerifier?: string
	redirectTo?: string // Where to send user after successful auth
}

const OAUTH_FLOW_MAX_AGE = 60 * 10 // 10 minutes - OAuth flows should be quick

/**
 * Secure cookie session storage for OAuth state.
 * Automatically expires after 10 minutes to prevent stale flows.
 */
export const oauthSessionStorage = createCookieSessionStorage<OAuthSessionData>({
	cookie: {
		name: '__oauth_session',
		httpOnly: true,
		maxAge: OAUTH_FLOW_MAX_AGE,
		path: '/',
		sameSite: 'lax',
		secrets: process.env.SESSION_SECRET.split(','),
		secure: process.env.NODE_ENV === 'production',
	},
})

export {OAUTH_FLOW_MAX_AGE}
