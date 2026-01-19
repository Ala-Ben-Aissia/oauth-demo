import crypto from 'node:crypto'

/**
 * PKCE (Proof Key for Code Exchange) utilities for secure OAuth2 flows.
 * Always use PKCE for public clients and consider using it for confidential clients too.
 */
export const PKCE = {
	/**
	 * Generates a cryptographically secure code verifier.
	 * Min length: 43 characters (32 bytes base64url = 43 chars)
	 * Max length: 128 characters (96 bytes base64url = 128 chars)
	 */
	generateCodeVerifier(): string {
		return crypto.randomBytes(64).toString('base64url')
	},

	/**
	 * Generates a code challenge from a verifier using SHA256.
	 * This is sent in the authorization request.
	 */
	generateCodeChallenge(verifier: string): string {
		return crypto.createHash('sha256').update(verifier).digest('base64url')
	},

	/**
	 * Generates a cryptographically secure state parameter for CSRF protection.
	 */
	generateState(): string {
		return crypto.randomBytes(32).toString('base64url')
	},
} as const
