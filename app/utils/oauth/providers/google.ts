import {z} from 'zod'
import {createOAuthProvider} from '../factory'
import {ProviderUserSchema} from '../types'

const GoogleUserResponseSchema = z.object({
	id: z.string(),
	email: z.string().email(),
	verified_email: z.boolean(),
	name: z.string(),
	given_name: z.string().optional(),
	family_name: z.string().optional(),
	picture: z.string().url(),
	locale: z.string().optional(),
})

export const google = createOAuthProvider({
	name: 'google',
	label: 'Google',
	clientIdEnv: 'GOOGLE_CLIENT_ID',
	clientSecretEnv: 'GOOGLE_CLIENT_SECRET',
	scopes: ['openid', 'email', 'profile'],
	usePKCE: false, // Google doesn't require PKCE but supports it

	authorizeEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
	tokenEndpoint: 'https://oauth2.googleapis.com/token',
	userInfoEndpoint: 'https://www.googleapis.com/oauth2/v2/userinfo',

	// Google uses form-encoded token exchange
	tokenContentType: 'application/x-www-form-urlencoded',

	// Google-specific authorization parameters
	buildAuthorizeUrl: (base, params) => {
		base.searchParams.set('response_type', 'code')
		base.searchParams.set('client_id', params.clientId)
		base.searchParams.set('redirect_uri', params.redirectUri)
		base.searchParams.set('state', params.state)
		base.searchParams.set('scope', params.scopes.join(' '))
		base.searchParams.set('access_type', 'offline') // Request refresh token
		base.searchParams.set('prompt', 'consent') // Force consent to get refresh token
	},

	parseUserResponse: (raw: unknown) => {
		const user = GoogleUserResponseSchema.parse(raw)

		return ProviderUserSchema.parse({
			providerId: user.id,
			email: user.email,
			emailVerified: user.verified_email,
			name: user.name,
			username: null, // Google doesn't have usernames
			avatarUrl: user.picture,
			raw: user,
		})
	},
})
