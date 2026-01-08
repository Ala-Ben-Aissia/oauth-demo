import z from 'zod'

const schema = z.object({
	SESSION_SECRET: z.string(),
	AUTH0_DOMAIN_URL: z.string(),
	AUTH0_AUTHORIZATION_URL: z.string(),
	AUTH0_REDIRECT_URI: z.string(),
	AUTH0_TOKEN_URL: z.string(),
	AUTH0_JSON_WEB_KEY_SET: z.string(),
	AUTH0_OPENID_CONFIG: z.string(),
	AUTH0_CLIENT_ID: z.string(),
	AUTH0_CLIENT_SECRET: z.string(),
	AUTH0_CALLBACK_URL: z.string(),
	AUTH0_LOGOUT_URL: z.string(),
	AUTH0_USER_INFO_URL: z.string(),
	AUTH0_API_AUDIENCE: z.string(),
	AUTH0_REVOKE_TOKEN_URL: z.string(),
})

export function init() {
	const parsed = schema.safeParse(process.env)
	if (!parsed.success) {
		console.error('❌ Invalid environment variables')
		console.dir(z.treeifyError(parsed.error), {depth: null})
		throw new Error('Invalid environment variables')
	}
}

declare global {
	namespace NodeJS {
		export interface ProcessEnv extends z.infer<typeof schema> {}
	}
}
