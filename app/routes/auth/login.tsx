import {Form, Link, redirect} from 'react-router'
import {Auth0Icon, GithubIcon, GoogleIcon} from '~/components/icons'
import {
	generateState,
	getDomainURL,
	invariant,
	PKCE,
	requireAnonymous,
} from '~/utils/misc'
import {sessionCookie} from '~/utils/session.server'
import type {Route} from './+types/login'

export function meta() {
	return [
		{title: 'OAuth Demo - Sign In'},
		{name: 'description', content: 'Sign in with GitHub, Google, or Auth0'},
	]
}

export async function loader({request}: Route.LoaderArgs) {
	await requireAnonymous(request)
}

function githubAction(request: Request) {
	// TODO: Implement GitHub OAuth
	throw new Error('GitHub OAuth not implemented yet')
}

function googleAction(request: Request) {
	// TODO: Implement Google OAuth
	throw new Error('Google OAuth not implemented yet')
}

async function auth0Action(request: Request) {
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
	const pkce = new PKCE()
	const state = generateState()

	// Store state and code_verifier for validation in callback
	session.set('state', state)
	const codeVerifier = pkce.generateCodeVerifier()
	session.set('code_verifier', codeVerifier)
	const codeChallenge = pkce.generateCodeChallenge(codeVerifier)

	// Build Auth0 authorization URL
	const authorizationUrl = new URL(process.env.AUTH0_AUTHORIZATION_URL)
	authorizationUrl.searchParams.set('client_id', process.env.AUTH0_CLIENT_ID)
	const redirectUri = `${getDomainURL(request)}/auth/callback`
	authorizationUrl.searchParams.set('redirect_uri', redirectUri)
	authorizationUrl.searchParams.set('response_type', 'code')
	authorizationUrl.searchParams.set('scope', 'openid email profile offline_access') // offline_access for refresh tokens
	authorizationUrl.searchParams.set('state', state)
	authorizationUrl.searchParams.set('code_challenge', codeChallenge)
	authorizationUrl.searchParams.set('code_challenge_method', 'S256')
	authorizationUrl.searchParams.set('max_age', (60 * 60 * 24 * 7).toString()) // Auth0 session validity => 7 days before showing login screen again
	// for dev purposes we can make max_age shorter (e.g. 1 hour)

	return redirect(authorizationUrl.toString(), {
		headers: {
			'Set-Cookie': await sessionCookie.commitSession(session, {
				maxAge: 60 * 10, // 10 minutes for OAuth flow
			}),
		},
	})
}

export async function action({request}: Route.ActionArgs) {
	const formData = await request.formData()
	const provider = formData.get('provider')

	invariant(
		provider === 'github' || provider === 'google' || provider === 'auth0',
		'Invalid provider selected',
	)

	switch (provider) {
		case 'github':
			return githubAction(request)
		case 'google':
			return googleAction(request)
		case 'auth0':
			return auth0Action(request)
	}
}

export default function Login() {
	return (
		<div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 px-4 py-12">
			{/* Background Pattern */}
			<div className="absolute inset-0 opacity-5">
				<div
					className="absolute inset-0"
					style={{
						backgroundImage:
							'radial-gradient(circle at 2px 2px, rgb(59, 130, 246) 1px, transparent 0)',
						backgroundSize: '32px 32px',
					}}
				></div>
			</div>

			<div className="relative max-w-md w-full">
				{/* Back Button */}
				<Link
					to="/"
					className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-8 transition-colors"
				>
					<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M15 19l-7-7 7-7"
						/>
					</svg>
					Back to home
				</Link>

				{/* Card Container */}
				<div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 space-y-8 border border-gray-100 dark:border-gray-700">
					{/* Header */}
					<div className="text-center">
						<div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-blue-600 to-purple-600 rounded-2xl mb-4 shadow-lg">
							<svg
								className="w-8 h-8 text-white"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
								/>
							</svg>
						</div>
						<h2 className="text-3xl font-bold text-gray-900 dark:text-white">
							Welcome back
						</h2>
						<p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
							Choose your authentication provider
						</p>
					</div>

					{/* OAuth Buttons */}
					<div className="space-y-3">
						{/* Auth0 Button */}
						<Form method="post">
							<input type="hidden" name="provider" value="auth0" />
							<button
								type="submit"
								className="group w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-orange-300 dark:hover:border-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800 transition-all font-medium shadow-sm hover:shadow-md"
							>
								<Auth0Icon />
								<span>Continue with Auth0</span>
								<svg
									className="w-5 h-5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 7l5 5m0 0l-5 5m5-5H6"
									/>
								</svg>
							</button>
						</Form>

						{/* GitHub Button */}
						<Form method="post">
							<input type="hidden" name="provider" value="github" />
							<button
								type="submit"
								className="group w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-offset-gray-800 transition-all font-medium shadow-sm hover:shadow-md"
							>
								<GithubIcon />
								<span>Continue with GitHub</span>
								<svg
									className="w-5 h-5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 7l5 5m0 0l-5 5m5-5H6"
									/>
								</svg>
							</button>
						</Form>

						{/* Google Button */}
						<Form method="post">
							<input type="hidden" name="provider" value="google" />
							<button
								type="submit"
								className="group w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-blue-300 dark:hover:border-orange-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 dark:focus:ring-offset-gray-800 transition-all font-medium shadow-sm hover:shadow-md"
							>
								<GoogleIcon />
								<span>Continue with Google</span>
								<svg
									className="w-5 h-5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 7l5 5m0 0l-5 5m5-5H6"
									/>
								</svg>
							</button>
						</Form>
					</div>

					{/* Security Badge */}
					<div className="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
						<svg
							className="w-4 h-4"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
							/>
						</svg>
						<span>Secured with OAuth 2.0 + PKCE</span>
					</div>
				</div>

				{/* Footer */}
				<p className="mt-8 text-center text-xs text-gray-500 dark:text-gray-400">
					By continuing, you agree to our{' '}
					<a
						href="/terms"
						className="underline hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
					>
						Terms of Service
					</a>{' '}
					and{' '}
					<a
						href="/privacy"
						className="underline hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
					>
						Privacy Policy
					</a>
				</p>
			</div>
		</div>
	)
}
