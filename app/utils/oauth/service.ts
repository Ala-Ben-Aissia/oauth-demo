// ============================================================================
// utils/oauth/service.ts - Business logic layer (DB operations)
// ============================================================================

import prisma from '~/lib/prisma.ts'
import {getSessionExpirationDate} from '../session.server.ts'
import type {ConnectionResult, OAuthTokens, ProviderUser} from './types.ts'

/**
 * OAuth service handles all business logic and database operations.
 * Separated from route handlers for testability and reusability.
 */
export class OAuthService {
	/**
	 * Handles the complete OAuth connection/login flow after successful authentication.
	 *
	 * This method implements a transaction to prevent race conditions and handles:
	 * - Linking OAuth account to existing user (when logged in)
	 * - Logging in with existing OAuth connection
	 * - Error cases (duplicate connections, unlinked accounts)
	 *
	 * @param params.providerName - OAuth provider name (e.g., 'github')
	 * @param params.profile - Normalized user profile from provider
	 * @param params.tokens - OAuth tokens (access token, refresh token, etc.)
	 * @param params.currentUserId - ID of currently logged in user (if any)
	 */
	async handleCallback(params: {
		providerName: string
		providerLabel: string
		profile: ProviderUser
		tokens: OAuthTokens
		currentUserId?: string
	}): Promise<ConnectionResult> {
		const {providerName, providerLabel, profile, tokens, currentUserId} = params

		// Use transaction to prevent race conditions
		return await prisma.$transaction(async tx => {
			// Check if this provider account is already connected
			const existingConnection = await tx.connection.findUnique({
				where: {
					providerName_providerId: {
						providerName,
						providerId: profile.providerId,
					},
				},
				select: {userId: true, user: {select: {username: true}}},
			})

			// ========================================================================
			// CASE 1: User is logged in (connecting new OAuth account)
			// ========================================================================

			if (currentUserId) {
				// Prevent duplicate connection to same user
				if (existingConnection && existingConnection.userId === currentUserId) {
					return {
						type: 'error',
						code: 'already_connected_self',
						message: `Your account is already connected to this ${providerLabel} account.`,
						redirectTo: '/settings/profile/connections',
					}
				}

				// Prevent connecting account that belongs to another user
				if (existingConnection && existingConnection.userId !== currentUserId) {
					return {
						type: 'error',
						code: 'already_connected_other',
						message: `This ${providerLabel} account is already connected to another user.`,
						redirectTo: '/settings/profile/connections',
					}
				}

				// Create new connection
				await tx.connection.create({
					data: {
						userId: currentUserId,
						providerName,
						providerId: profile.providerId,
					},
				})

				return {
					type: 'connection',
					message: `Successfully connected your ${providerLabel} account!`,
					redirectTo: '/settings/profile/connections',
				}
			}

			// ========================================================================
			// CASE 2: User is not logged in
			// ========================================================================

			// Login with existing connection
			if (existingConnection) {
				const session = await tx.session.create({
					data: {
						userId: existingConnection.userId,
						expirationDate: getSessionExpirationDate(),
					},
					select: {
						id: true,
						userId: true,
						expirationDate: true,
						user: {select: {username: true}},
					},
				})

				return {
					type: 'login',
					session,
				}
			}

			// ========================================================================
			// CASE 3: No connection exists and user is not logged in
			// ========================================================================

			// Option A: Auto-create user (uncomment if you want this behavior)
			// const newUser = await tx.user.create({
			//   data: {
			//     email: profile.email,
			//     username: profile.username || `user_${profile.providerId}`,
			//     name: profile.name,
			//   },
			// })
			//
			// await tx.connection.create({
			//   data: {
			//     userId: newUser.id,
			//     providerName,
			//     providerId: profile.providerId,
			//   },
			// })
			//
			// const session = await tx.session.create({
			//   data: {
			//     userId: newUser.id,
			//     expirationDate: getSessionExpirationDate(),
			//   },
			//   select: {
			//     id: true,
			//     userId: true,
			//     expirationDate: true,
			//     user: { select: { username: true } },
			//   },
			// })
			//
			// return { type: 'login', session }

			// Option B: Require explicit signup (current behavior)
			return {
				type: 'error',
				code: 'no_user_found',
				message: `This ${providerLabel} account isn't connected to any user. Please create an account first.`,
				redirectTo: '/signup',
			}
		})
	}

	/**
	 * Disconnects an OAuth provider from a user's account.
	 *
	 * @param userId - User ID
	 * @param providerName - Provider to disconnect
	 * @throws {Error} If user has no other login method (prevents lockout)
	 */
	async disconnectProvider(userId: string, providerName: string): Promise<void> {
		await prisma.$transaction(async tx => {
			// Check if user has other connections or a password
			const user = await tx.user.findUnique({
				where: {id: userId},
				select: {
					_count: {
						select: {connections: true},
					},
					password: true,
				},
			})

			// Prevent lockout: user must have password OR another connection
			if (user && user._count.connections === 1 && user.password === null) {
				throw new Error(
					'Cannot disconnect last login method. Add a password or connect another account first.',
				)
			}

			// Delete connection
			await tx.connection.delete({
				where: {
					providerName_providerId: {
						providerName,
						providerId: userId,
					},
				},
			})
		})
	}

	/**
	 * Gets all OAuth connections for a user.
	 */
	async getUserConnections(userId: string) {
		return await prisma.connection.findMany({
			where: {userId},
			select: {
				providerName: true,
				providerId: true,
				createdAt: true,
			},
			orderBy: {createdAt: 'desc'},
		})
	}
}
