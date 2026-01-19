// ============================================================================
// utils/oauth/index.ts - Public API exports
// ============================================================================

/**
 * OAuth Integration System
 *
 * A type-safe, extensible OAuth 2.0 implementation for Remix applications.
 *
 * Features:
 * - PKCE support for enhanced security
 * - CSRF protection via state parameter
 * - Provider abstraction for easy extensibility
 * - Transaction-safe database operations
 * - Comprehensive error handling
 *
 * @example Basic Usage
 * ```typescript
 * // 1. Initiate OAuth flow from UI
 * <Form method="post" action="/auth/github">
 *   <button>Connect with GitHub</button>
 * </Form>
 *
 * // 2. Provider redirects to /auth/github/callback
 * // 3. System handles login/connection automatically
 * ```
 *
 * @example Adding a New Provider
 * ```typescript
 * // In utils/oauth/providers.ts
 * export const twitter = createOAuthProvider({
 *   name: 'twitter',
 *   label: 'Twitter',
 *   clientIdEnv: 'TWITTER_CLIENT_ID',
 *   clientSecretEnv: 'TWITTER_CLIENT_SECRET',
 *   scopes: ['tweet.read', 'users.read'],
 *   authorizeEndpoint: 'https://twitter.com/i/oauth2/authorize',
 *   tokenEndpoint: 'https://api.twitter.com/2/oauth2/token',
 *   userInfoEndpoint: 'https://api.twitter.com/2/users/me',
 *   parseUserResponse: (raw) => { ... },
 * })
 *
 * // Add to registry
 * export const providers = { github, google, discord, twitter }
 * ```
 */

// Core types
export type {
	AuthorizeParams,
	ConnectionResult,
	OAuthProviderConfig,
	OAuthTokens,
	ProviderName,
	ProviderUser,
	TokenExchangeParams,
} from './types.ts'

export {
	OAuthError,
	OAuthTokensSchema,
	ProviderNameSchema,
	ProviderUserSchema,
} from './types.ts'

// Provider factory
export {createOAuthProvider} from './factory.ts'

// Provider registry
export {getAvailableProviders, getProvider, hasProvider, providers} from './providers.ts'

// Flow handlers
export {destroyOAuthSession, handleOAuthCallback, initiateOAuth} from './handlers.ts'

// Business logic
export {OAuthService} from './service.ts'

// ============================================================================
// USAGE EXAMPLES & DOCUMENTATION
// ============================================================================

/**
 * EXAMPLE 1: Display OAuth Buttons in UI
 *
 * ```tsx
 * import { Form } from '@remix-run/react'
 * import { getAvailableProviders } from '#app/utils/oauth'
 *
 * export default function LoginPage() {
 *   const providers = getAvailableProviders()
 *
 *   return (
 *     <div>
 *       <h2>Sign in with:</h2>
 *       {providers.map((provider) => (
 *         <Form
 *           key={provider.name}
 *           method="post"
 *           action={`/auth/${provider.name}`}
 *         >
 *           <button type="submit">
 *             Continue with {provider.label}
 *           </button>
 *         </Form>
 *       ))}
 *     </div>
 *   )
 * }
 * ```
 */

/**
 * EXAMPLE 2: Disconnect Provider
 *
 * ```tsx
 * import { Form } from '@remix-run/react'
 *
 * export default function ConnectionsPage() {
 *   return (
 *     <Form method="post">
 *       <input type="hidden" name="intent" value="disconnect" />
 *       <input type="hidden" name="provider" value="github" />
 *       <button type="submit">Disconnect GitHub</button>
 *     </Form>
 *   )
 * }
 *
 * // In the action
 * export async function action({ request }: ActionFunctionArgs) {
 *   const formData = await request.formData()
 *   const intent = formData.get('intent')
 *
 *   if (intent === 'disconnect') {
 *     const provider = formData.get('provider')
 *     const userId = await requireUserId(request)
 *     const service = new OAuthService()
 *     await service.disconnectProvider(userId, provider)
 *     return redirect('/settings/profile/connections')
 *   }
 * }
 * ```
 */

/**
 * EXAMPLE 3: Custom Provider with Special Requirements
 *
 * ```typescript
 * // Some providers need special handling (e.g., LinkedIn uses different scopes)
 * export const linkedin = createOAuthProvider({
 *   name: 'linkedin',
 *   label: 'LinkedIn',
 *   clientIdEnv: 'LINKEDIN_CLIENT_ID',
 *   clientSecretEnv: 'LINKEDIN_CLIENT_SECRET',
 *   scopes: ['openid', 'profile', 'email'],
 *   authorizeEndpoint: 'https://www.linkedin.com/oauth/v2/authorization',
 *   tokenEndpoint: 'https://www.linkedin.com/oauth/v2/accessToken',
 *   userInfoEndpoint: 'https://api.linkedin.com/v2/userinfo',
 *
 *   // LinkedIn requires form-encoded token exchange
 *   tokenContentType: 'application/x-www-form-urlencoded',
 *
 *   // Custom authorization URL with additional parameters
 *   buildAuthorizeUrl: (base, params) => {
 *     base.searchParams.set('response_type', 'code')
 *     base.searchParams.set('client_id', params.clientId)
 *     base.searchParams.set('redirect_uri', params.redirectUri)
 *     base.searchParams.set('state', params.state)
 *     base.searchParams.set('scope', params.scopes.join(' '))
 *   },
 *
 *   parseUserResponse: (raw) => {
 *     const user = LinkedInUserSchema.parse(raw)
 *     return {
 *       providerId: user.sub,
 *       email: user.email,
 *       emailVerified: user.email_verified,
 *       name: user.name,
 *       username: null,
 *       avatarUrl: user.picture,
 *       raw: user,
 *     }
 *   },
 * })
 * ```
 */

/**
 * ENVIRONMENT VARIABLES REQUIRED
 *
 * Add to your .env file:
 *
 * ```env
 * # Required for all OAuth
 * APP_DOMAIN=http://localhost:3000
 * SESSION_SECRET=your-secret-key
 *
 * # GitHub OAuth
 * GITHUB_CLIENT_ID=your-github-client-id
 * GITHUB_CLIENT_SECRET=your-github-client-secret
 *
 * # Google OAuth
 * GOOGLE_CLIENT_ID=your-google-client-id
 * GOOGLE_CLIENT_SECRET=your-google-client-secret
 *
 * # Discord OAuth
 * DISCORD_CLIENT_ID=your-discord-client-id
 * DISCORD_CLIENT_SECRET=your-discord-client-secret
 * ```
 */

/**
 * DATABASE SCHEMA
 *
 * Required Prisma models:
 *
 * ```prisma
 * model User {
 *   id          String       @id @default(cuid())
 *   email       String       @unique
 *   username    String       @unique
 *   name        String?
 *   password    String?      // Nullable for OAuth-only users
 *
 *   connections Connection[]
 *   sessions    Session[]
 * }
 *
 * model Connection {
 *   id           String   @id @default(cuid())
 *   providerName String
 *   providerId   String
 *   userId       String
 *   createdAt    DateTime @default(now())
 *
 *   user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 *
 *   @@unique([providerName, providerId])
 *   @@index([userId])
 * }
 *
 * model Session {
 *   id             String   @id @default(cuid())
 *   userId         String
 *   expirationDate DateTime
 *   createdAt      DateTime @default(now())
 *
 *   user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 *
 *   @@index([userId])
 * }
 * ```
 */

/**
 * SECURITY CONSIDERATIONS
 *
 * 1. PKCE (Proof Key for Code Exchange)
 *    - Enabled by default for all providers
 *    - Prevents authorization code interception attacks
 *    - Required for public clients (SPAs, mobile apps)
 *
 * 2. State Parameter
 *    - Cryptographically random, stored in secure cookie
 *    - Prevents CSRF attacks
 *    - Validated on callback
 *
 * 3. Session Storage
 *    - Short-lived (10 minutes max)
 *    - HTTP-only cookies
 *    - Secure flag in production
 *    - SameSite=lax for CSRF protection
 *
 * 4. Database Transactions
 *    - Prevent race conditions on connection creation
 *    - Ensure data consistency
 *
 * 5. Provider Validation
 *    - Type-safe provider names
 *    - Runtime validation of provider existence
 *    - Zod schemas for all external data
 *
 * 6. Error Handling
 *    - No sensitive data in error messages
 *    - Proper cleanup on failures
 *    - User-friendly error descriptions
 */

/**
 * TESTING GUIDE
 *
 * ```typescript
 * // Mock provider for testing
 * import { createOAuthProvider } from '#app/utils/oauth'
 *
 * export const mockProvider = createOAuthProvider({
 *   name: 'mock',
 *   label: 'Mock Provider',
 *   clientIdEnv: 'MOCK_CLIENT_ID',
 *   scopes: ['profile'],
 *   authorizeEndpoint: 'https://mock.example.com/auth',
 *   tokenEndpoint: 'https://mock.example.com/token',
 *   userInfoEndpoint: 'https://mock.example.com/user',
 *
 *   parseUserResponse: (raw) => ({
 *     providerId: '12345',
 *     email: 'test@example.com',
 *     emailVerified: true,
 *     name: 'Test User',
 *     username: 'testuser',
 *     avatarUrl: null,
 *     raw,
 *   }),
 * })
 * ```
 */
