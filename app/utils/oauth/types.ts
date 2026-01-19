import {z} from 'zod'

// Provider name validation - add new providers here
export const ProviderNameSchema = z.enum(['github', 'google'])
export type ProviderName = z.infer<typeof ProviderNameSchema>

// Normalized user profile - consistent interface across all providers
export const ProviderUserSchema = z.object({
	providerId: z.string(),
	email: z.email().nullable(),
	emailVerified: z.boolean(),
	name: z.string().nullable(),
	username: z.string().nullable(),
	avatarUrl: z.url().nullable(),
	raw: z.object(z.unknown()), // Store original provider response
})
export type ProviderUser = z.infer<typeof ProviderUserSchema>

// OAuth tokens with expiration tracking
export const OAuthTokensSchema = z.object({
	accessToken: z.string(),
	refreshToken: z.string().optional(),
	expiresIn: z.number().optional(),
	tokenType: z.string().default('Bearer'),
	scope: z.string().optional(),
	issuedAt: z.number().default(() => Date.now()),
})
export type OAuthTokens = z.infer<typeof OAuthTokensSchema>

// Authorization URL parameters
export interface AuthorizeParams {
	clientId: string
	redirectUri: string
	state: string
	codeChallenge?: string
	scopes: string[]
}

// Token exchange parameters
export interface TokenExchangeParams {
	code: string
	redirectUri: string
	codeVerifier?: string
	clientId: string
	clientSecret?: string
}

// Provider configuration interface
export interface OAuthProviderConfig {
	// Identity
	name: ProviderName
	label: string

	// Credentials
	clientId: string
	clientSecret?: string

	// OAuth2 configuration
	scopes: string[]
	usePKCE: boolean

	// Endpoints
	authorizeEndpoint: string
	tokenEndpoint: string
	userInfoEndpoint: string

	// Customization hooks (with sensible defaults)
	buildAuthorizeUrl?: (base: URL, params: AuthorizeParams) => void
	buildTokenBody?: (params: TokenExchangeParams) => Record<string, string>
	tokenContentType?: 'application/json' | 'application/x-www-form-urlencoded'
	tokenHeaders?: Record<string, string>
	userHeaders?: (accessToken: string) => Record<string, string>

	// Response parsers (required per provider)
	parseTokenResponse: (raw: unknown) => OAuthTokens
	parseUserResponse: (raw: unknown) => ProviderUser
}

// Connection result types for route handlers
export type ConnectionResult =
	| {
			type: 'login'
			session: {
				id: string
				userId: string
				expirationDate: Date
				user: {username: string}
			}
	  }
	| {
			type: 'connection'
			message: string
			redirectTo: string
	  }
	| {
			type: 'error'
			code: string
			message: string
			redirectTo: string
	  }

// Custom error class for OAuth-specific errors
export class OAuthError extends Error {
	constructor(
		message: string,
		public readonly code: string,
		public readonly provider?: string,
		public readonly details?: Record<string, unknown>,
	) {
		super(message)
		this.name = 'OAuthError'

		// Maintain proper stack trace in V8
		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, OAuthError)
		}
	}
}
