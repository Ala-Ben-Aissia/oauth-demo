import z from 'zod'

const schema = z.object({
	PORT: z.string(),
	DOMAIN_URL: z.string(),
	OAUTH_AUTHORIZATION_URL: z.string(),
	OAUTH_TOKEN_URL: z.string(),
	JSON_WEB_KEY_SET: z.string(),
	OPENID_CONFIG: z.string(),
	CLIENT_ID: z.string(),
	CLIENT_SECRET: z.string(),
	CALLBACK_URL: z.string(),
	LOGOUT_URL: z.string(),
})

export function init() {
	const parsed = schema.safeParse(process.env)
	if (parsed.success === false) {
		console.error('❌ Invalid environment variables')
		console.dir(z.treeifyError(parsed.error), {depth: null})
		throw new Error('Invalid environment variables')
	}
}

declare global {
	namespace NodeJS {
		interface ProcessEnv extends z.infer<typeof schema> {}
	}
}
