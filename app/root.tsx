import {Links, Meta, Outlet, Scripts, ScrollRestoration} from 'react-router'

import './app.css'

export const links: Route.LinksFunction = () => [
	{rel: 'preconnect', href: 'https://fonts.googleapis.com'},
	{
		rel: 'preconnect',
		href: 'https://fonts.gstatic.com',
		crossOrigin: 'anonymous',
	},
	{
		rel: 'stylesheet',
		href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
	},
]

export function Layout({children}: {children: React.ReactNode}) {
	return (
		<html lang="en">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<Links />
			</head>
			<body>
				<main>{children}</main>
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	)
}

export default function App() {
	return <Outlet />
}

import {isRouteErrorResponse, Link} from 'react-router'
import type {Route} from './+types/root'

export function ErrorBoundary({error}: Route.ErrorBoundaryProps) {
	const isDev = process.env.NODE_ENV === 'development'

	if (isRouteErrorResponse(error)) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 px-4 py-12">
				{/* Background Pattern */}
				<div className="absolute inset-0 opacity-5 pointer-events-none">
					<div
						className="absolute inset-0"
						style={{
							backgroundImage:
								'radial-gradient(circle at 2px 2px, rgb(59, 130, 246) 1px, transparent 0)',
							backgroundSize: '32px 32px',
						}}
					></div>
				</div>

				<div className="relative max-w-2xl w-full">
					<div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 sm:p-12 border border-gray-100 dark:border-gray-700">
						{/* Error Icon */}
						<div className="flex justify-center mb-6">
							<div className="w-20 h-20 bg-red-100 dark:bg-red-900 rounded-2xl flex items-center justify-center">
								{error.status === 404 ? (
									<svg
										className="w-10 h-10 text-red-600 dark:text-red-400"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
										/>
									</svg>
								) : (
									<svg
										className="w-10 h-10 text-red-600 dark:text-red-400"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
										/>
									</svg>
								)}
							</div>
						</div>

						{/* Error Message */}
						<div className="text-center mb-8">
							<h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4">
								{error.status}
							</h1>
							<h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
								{error.statusText || getErrorTitle(error.status)}
							</h2>
							<p className="text-gray-600 dark:text-gray-400 text-lg">
								{error.data || getErrorMessage(error.status)}
							</p>
						</div>

						{/* Actions */}
						<div className="flex flex-col sm:flex-row gap-3 justify-center">
							<Link
								to="/"
								className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
							>
								<svg
									className="w-5 h-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
									/>
								</svg>
								Go Home
							</Link>

							<button
								onClick={() => window.history.back()}
								className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
							>
								<svg
									className="w-5 h-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M15 19l-7-7 7-7"
									/>
								</svg>
								Go Back
							</button>
						</div>

						{/* Development Info */}
						{isDev && error.status >= 500 && (
							<details className="mt-8 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
								<summary className="cursor-pointer font-semibold text-gray-900 dark:text-white mb-2 hover:text-blue-600 dark:hover:text-blue-400">
									🔧 Development Info
								</summary>
								<pre className="text-xs text-gray-700 dark:text-gray-300 overflow-x-auto whitespace-pre-wrap wrap-break-word">
									{JSON.stringify(error, null, 2)}
								</pre>
							</details>
						)}
					</div>

					{/* Help Text */}
					<p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
						Need help? Contact support or check our{' '}
						<a href="/docs" className="text-blue-600 dark:text-blue-400 hover:underline">
							documentation
						</a>
					</p>
				</div>
			</div>
		)
	}

	// JavaScript Error (Exception)
	if (error instanceof Error) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 px-4 py-12">
				{/* Background Pattern */}
				<div className="absolute inset-0 opacity-5 pointer-events-none">
					<div
						className="absolute inset-0"
						style={{
							backgroundImage:
								'radial-gradient(circle at 2px 2px, rgb(59, 130, 246) 1px, transparent 0)',
							backgroundSize: '32px 32px',
						}}
					></div>
				</div>

				<div className="relative max-w-4xl w-full">
					<div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 sm:p-12 border border-gray-100 dark:border-gray-700">
						{/* Error Icon */}
						<div className="flex justify-center mb-6">
							<div className="w-20 h-20 bg-red-100 dark:bg-red-900 rounded-2xl flex items-center justify-center">
								<svg
									className="w-10 h-10 text-red-600 dark:text-red-400"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
							</div>
						</div>

						{/* Error Title */}
						<div className="text-center mb-8">
							<h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
								Something went wrong
							</h1>
							<p className="text-gray-600 dark:text-gray-400 text-lg">
								An unexpected error occurred
							</p>
						</div>

						{/* Error Message */}
						<div className="mb-8 p-6 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-xl">
							<h3 className="font-semibold text-red-900 dark:text-red-200 mb-2 flex items-center gap-2">
								<svg
									className="w-5 h-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
								Error Message
							</h3>
							<p className="text-red-800 dark:text-red-300 font-mono text-sm">
								{error.message}
							</p>
						</div>

						{/* Stack Trace (Dev Only) */}
						{isDev && error.stack && (
							<details className="mb-8">
								<summary className="cursor-pointer font-semibold text-gray-900 dark:text-white mb-3 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2">
									<svg
										className="w-5 h-5"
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
									Stack Trace (Development)
								</summary>
								<div className="p-4 bg-gray-900 rounded-xl overflow-x-auto">
									<pre className="text-xs text-green-400 font-mono whitespace-pre-wrap wrap-break-word">
										{error.stack}
									</pre>
								</div>
							</details>
						)}

						{/* Actions */}
						<div className="flex flex-col sm:flex-row gap-3 justify-center">
							<button
								onClick={() => window.location.reload()}
								className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
							>
								<svg
									className="w-5 h-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
									/>
								</svg>
								Reload Page
							</button>

							<Link
								to="/"
								className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
							>
								<svg
									className="w-5 h-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
									/>
								</svg>
								Go Home
							</Link>
						</div>
					</div>

					{/* Production Note */}
					{!isDev && (
						<div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
							<p className="text-sm text-blue-800 dark:text-blue-300 text-center">
								💡 This error has been logged. Our team has been notified and will
								investigate.
							</p>
						</div>
					)}
				</div>
			</div>
		)
	}

	// Unknown Error
	return (
		<div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 px-4 py-12">
			{/* Background Pattern */}
			<div className="absolute inset-0 opacity-5 pointer-events-none">
				<div
					className="absolute inset-0"
					style={{
						backgroundImage:
							'radial-gradient(circle at 2px 2px, rgb(59, 130, 246) 1px, transparent 0)',
						backgroundSize: '32px 32px',
					}}
				></div>
			</div>

			<div className="relative max-w-2xl w-full">
				<div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 sm:p-12 border border-gray-100 dark:border-gray-700 text-center">
					{/* Error Icon */}
					<div className="flex justify-center mb-6">
						<div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
							<svg
								className="w-10 h-10 text-gray-600 dark:text-gray-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						</div>
					</div>

					<h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
						Unknown Error
					</h1>
					<p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
						An unexpected error occurred. Please try again.
					</p>

					{/* Actions */}
					<div className="flex flex-col sm:flex-row gap-3 justify-center">
						<button
							onClick={() => window.location.reload()}
							className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
						>
							<svg
								className="w-5 h-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
								/>
							</svg>
							Reload Page
						</button>

						<Link
							to="/"
							className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
						>
							<svg
								className="w-5 h-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
								/>
							</svg>
							Go Home
						</Link>
					</div>
				</div>
			</div>
		</div>
	)
}

// Helper functions
function getErrorTitle(status: number): string {
	switch (status) {
		case 400:
			return 'Bad Request'
		case 401:
			return 'Unauthorized'
		case 403:
			return 'Forbidden'
		case 404:
			return 'Page Not Found'
		case 500:
			return 'Internal Server Error'
		case 503:
			return 'Service Unavailable'
		default:
			return 'Error'
	}
}

function getErrorMessage(status: number): string {
	switch (status) {
		case 400:
			return 'The request could not be understood by the server.'
		case 401:
			return 'You need to be authenticated to access this page.'
		case 403:
			return "You don't have permission to access this resource."
		case 404:
			return "The page you're looking for doesn't exist or has been moved."
		case 500:
			return 'The server encountered an error and could not complete your request.'
		case 503:
			return 'The service is temporarily unavailable. Please try again later.'
		default:
			return 'An unexpected error occurred.'
	}
}
