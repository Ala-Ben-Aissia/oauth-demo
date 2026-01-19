import {z} from 'zod'
import {createOAuthProvider} from '../factory'
import {ProviderUserSchema} from '../types'

const GitHubUserResponseSchema = z.object({
	id: z.number(),
	login: z.string(),
	email: z.email().nullable(),
	name: z.string().nullable(),
	avatar_url: z.url().nullable(),
})

export const github = createOAuthProvider({
	name: 'github',
	label: 'GitHub',
	clientIdEnv: 'GITHUB_CLIENT_ID',
	clientSecretEnv: 'GITHUB_CLIENT_SECRET',
	scopes: ['read:user', 'user:email'],
	usePKCE: true,

	authorizeEndpoint: 'https://github.com/login/oauth/authorize',
	tokenEndpoint: 'https://github.com/login/oauth/access_token',
	userInfoEndpoint: 'https://api.github.com/user',

	parseUserResponse: (raw: unknown) => {
		const user = GitHubUserResponseSchema.parse(raw)

		return ProviderUserSchema.parse({
			providerId: String(user.id),
			email: user.email,
			emailVerified: user.email !== null, // GitHub only returns verified emails
			name: user.name,
			username: user.login,
			avatarUrl: user.avatar_url,
			raw: user,
		})
	},
})
