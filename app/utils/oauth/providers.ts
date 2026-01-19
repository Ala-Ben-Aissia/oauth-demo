import {github} from './providers/github.ts'
import {google} from './providers/google.ts'
import {type OAuthProviderConfig, type ProviderName} from './types.ts'

/**
 * Central registry of all configured OAuth providers.
 * Type-safe access ensures you can't reference an invalid provider.
 */
export const providers = {
	github,
	google,
} satisfies Record<ProviderName, OAuthProviderConfig>

/**
 * Get a provider configuration by name with runtime validation.
 * Throws if provider doesn't exist.
 */
export function getProvider(name: ProviderName): OAuthProviderConfig {
	const provider = providers[name]

	if (!provider) {
		throw new Error(
			`Unknown OAuth provider: "${name}". ` +
				`Available providers: ${Object.keys(providers).join(', ')}`,
		)
	}

	return provider
}

/**
 * Get all available providers (useful for UI).
 */
export function getAvailableProviders(): Array<{
	name: ProviderName
	label: string
}> {
	return Object.values(providers).map(p => ({
		name: p.name,
		label: p.label,
	}))
}

/**
 * Check if a provider exists.
 */
export function hasProvider(name: string): name is ProviderName {
	return name in providers
}
