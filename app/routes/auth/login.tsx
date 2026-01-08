import {Form, Link, redirect} from 'react-router'
import {Auth0Icon, GithubIcon, GoogleIcon} from '~/components/icons'
import {generateState, invariant, PKCE} from '~/utils/misc'
import {sessionCookie} from '~/utils/session.server'
import type {Route} from './+types/login'

export function meta() {
	return [
		{title: 'Sign In - OAuth App'},
		{name: 'description', content: 'Sign in with GitHub, Google, or Auth0'},
	]
}

export function loader() {
	return {}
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
	authorizationUrl.searchParams.set('redirect_uri', process.env.AUTH0_CALLBACK_URL)
	authorizationUrl.searchParams.set('response_type', 'code')
	authorizationUrl.searchParams.set('scope', 'openid email profile')
	authorizationUrl.searchParams.set('state', state)
	authorizationUrl.searchParams.set('code_challenge', codeChallenge)
	authorizationUrl.searchParams.set('code_challenge_method', 'S256')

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
		'Invalid provider selected'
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
		<div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 px-4 py-12">
			<div className="max-w-md w-full">
				{/* Card Container */}
				<div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 space-y-8">
					{/* Header */}
					<div className="text-center">
						<div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
							<svg
								className="w-8 h-8 text-blue-600 dark:text-blue-400"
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
							Sign in to continue to your account
						</p>
					</div>

					{/* OAuth Buttons */}
					<div className="space-y-3">
						{/* Auth0 Button */}
						<Form method="post">
							<input type="hidden" name="provider" value="auth0" />
							<button
								type="submit"
								className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 dark:focus:ring-offset-gray-800 transition-colors font-medium"
							>
								<Auth0Icon />
								Continue with Auth0
							</button>
						</Form>

						{/* GitHub Button */}
						<Form method="post">
							<input type="hidden" name="provider" value="github" />
							<button
								type="submit"
								className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-offset-gray-800 transition-colors font-medium"
							>
								<GithubIcon />
								Continue with GitHub
							</button>
						</Form>

						{/* Google Button */}
						<Form method="post">
							<input type="hidden" name="provider" value="google" />
							<button
								type="submit"
								className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800 transition-colors font-medium"
							>
								<GoogleIcon />
								Continue with Google
							</button>
						</Form>
					</div>

					{/* Divider */}
					<div className="relative">
						<div className="absolute inset-0 flex items-center">
							<div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
						</div>
						<div className="relative flex justify-center text-sm">
							<span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
								Or
							</span>
						</div>
					</div>

					{/* Guest Access */}
					<div className="text-center">
						<Link
							to="/"
							className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
						>
							Continue as guest →
						</Link>
					</div>
				</div>

				{/* Footer */}
				<p className="mt-8 text-center text-xs text-gray-500 dark:text-gray-400">
					By continuing, you agree to our{' '}
					<a
						href="/terms"
						className="underline hover:text-gray-700 dark:hover:text-gray-300"
					>
						Terms of Service
					</a>{' '}
					and{' '}
					<a
						href="/privacy"
						className="underline hover:text-gray-700 dark:hover:text-gray-300"
					>
						Privacy Policy
					</a>
				</p>
			</div>
		</div>
	)
}
