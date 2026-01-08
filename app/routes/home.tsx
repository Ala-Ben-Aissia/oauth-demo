import {Link} from 'react-router'

export function meta() {
	return [
		{title: 'OAuth Demo - Secure Authentication Flow'},
		{
			name: 'description',
			content: 'Demonstration of OAuth 2.0 Authorization Code Flow with PKCE',
		},
	]
}

export default function Home() {
	return (
		<div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
			{/* Hero Section */}
			<div className="relative overflow-hidden">
				{/* Subtle background pattern */}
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

				<div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
					<div className="text-center">
						{/* Logo/Icon */}
						<div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 dark:bg-blue-500 rounded-2xl mb-8 shadow-lg">
							<svg
								className="w-10 h-10 text-white"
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

						{/* Title */}
						<h1 className="text-5xl sm:text-6xl font-bold text-gray-900 dark:text-white mb-6">
							OAuth 2.0
							<span className="block text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
								Authentication Demo
							</span>
						</h1>

						{/* Description */}
						<p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-12">
							Secure authentication implementation using OAuth 2.0 Authorization Code Flow
							with PKCE, supporting multiple identity providers.
						</p>

						{/* CTA Buttons */}
						<div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
							<Link
								to="/auth/login"
								className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2"
							>
								Get Started
								<svg
									className="w-5 h-5 group-hover:translate-x-1 transition-transform"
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
							</Link>

							<a
								href="https://github.com/Ala-Ben-Aissia/oauth-demo"
								target="_blank"
								rel="noopener noreferrer"
								className="px-8 py-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-xl font-semibold text-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
							>
								<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
									<path
										fillRule="evenodd"
										d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
										clipRule="evenodd"
									/>
								</svg>
								View Source
							</a>
						</div>
					</div>
				</div>
			</div>

			{/* Features Section */}
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
				<div className="grid md:grid-cols-3 gap-8">
					{/* Feature 1 */}
					<div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-md hover:shadow-xl transition-shadow">
						<div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center mb-4">
							<svg
								className="w-6 h-6 text-blue-600 dark:text-blue-400"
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
						</div>
						<h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
							Secure by Design
						</h3>
						<p className="text-gray-600 dark:text-gray-300">
							Implementation follows OAuth 2.0 and OIDC standards with PKCE for enhanced
							security against authorization code interception.
						</p>
					</div>

					{/* Feature 2 */}
					<div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-md hover:shadow-xl transition-shadow">
						<div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-4">
							<svg
								className="w-6 h-6 text-purple-600 dark:text-purple-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
								/>
							</svg>
						</div>
						<h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
							Multiple Providers
						</h3>
						<p className="text-gray-600 dark:text-gray-300">
							Support for Auth0, GitHub, and Google OAuth providers with unified session
							management and token handling.
						</p>
					</div>

					{/* Feature 3 */}
					<div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-md hover:shadow-xl transition-shadow">
						<div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center mb-4">
							<svg
								className="w-6 h-6 text-green-600 dark:text-green-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
								/>
							</svg>
						</div>
						<h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
							Modern Stack
						</h3>
						<p className="text-gray-600 dark:text-gray-300">
							Built with React Router v7, TypeScript, and Tailwind CSS with full dark mode
							support and responsive design.
						</p>
					</div>
				</div>
			</div>

			{/* Technical Details */}
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
				<div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
					<h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
						Implementation Highlights
					</h2>
					<div className="grid md:grid-cols-2 gap-6">
						<div className="flex gap-3">
							<div className="shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
								<svg
									className="w-4 h-4 text-blue-600 dark:text-blue-400"
									fill="currentColor"
									viewBox="0 0 20 20"
								>
									<path
										fillRule="evenodd"
										d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
										clipRule="evenodd"
									/>
								</svg>
							</div>
							<div>
								<h4 className="font-semibold text-gray-900 dark:text-white">
									Authorization Code Flow with PKCE
								</h4>
								<p className="text-sm text-gray-600 dark:text-gray-300">
									Enhanced security for public clients
								</p>
							</div>
						</div>

						<div className="flex gap-3">
							<div className="shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
								<svg
									className="w-4 h-4 text-blue-600 dark:text-blue-400"
									fill="currentColor"
									viewBox="0 0 20 20"
								>
									<path
										fillRule="evenodd"
										d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
										clipRule="evenodd"
									/>
								</svg>
							</div>
							<div>
								<h4 className="font-semibold text-gray-900 dark:text-white">
									State Parameter Validation
								</h4>
								<p className="text-sm text-gray-600 dark:text-gray-300">
									CSRF protection on callback
								</p>
							</div>
						</div>

						<div className="flex gap-3">
							<div className="shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
								<svg
									className="w-4 h-4 text-blue-600 dark:text-blue-400"
									fill="currentColor"
									viewBox="0 0 20 20"
								>
									<path
										fillRule="evenodd"
										d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
										clipRule="evenodd"
									/>
								</svg>
							</div>
							<div>
								<h4 className="font-semibold text-gray-900 dark:text-white">
									Secure Session Management
								</h4>
								<p className="text-sm text-gray-600 dark:text-gray-300">
									HTTP-only cookies with token storage
								</p>
							</div>
						</div>

						<div className="flex gap-3">
							<div className="shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
								<svg
									className="w-4 h-4 text-blue-600 dark:text-blue-400"
									fill="currentColor"
									viewBox="0 0 20 20"
								>
									<path
										fillRule="evenodd"
										d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
										clipRule="evenodd"
									/>
								</svg>
							</div>
							<div>
								<h4 className="font-semibold text-gray-900 dark:text-white">
									Local & Global Logout
								</h4>
								<p className="text-sm text-gray-600 dark:text-gray-300">
									App-level and provider-level logout options
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Footer */}
			<div className="border-t border-gray-200 dark:border-gray-700 mt-16">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
					<p className="text-center text-gray-600 dark:text-gray-400">
						Built with React Router v7, TypeScript, and Tailwind CSS
					</p>
				</div>
			</div>
		</div>
	)
}
