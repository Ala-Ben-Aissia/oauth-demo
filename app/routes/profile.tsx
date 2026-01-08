import {data, Form, redirect} from 'react-router'
import {sessionCookie} from '~/utils/session.server'
import type {Route} from './+types/profile'

interface Auth0User {
	sub: string
	given_name?: string
	family_name?: string
	nickname?: string
	name: string
	picture: string
	updated_at: string
	email: string
	email_verified: boolean
}

export async function loader({request}: Route.LoaderArgs) {
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
	const accessToken = session.get('access_token')

	if (!accessToken) {
		throw redirect('/auth/login')
	}

	try {
		const response = await fetch(process.env.AUTH0_USER_INFO_URL, {
			headers: {Authorization: `Bearer ${accessToken}`},
		})

		if (!response.ok) {
			throw redirect('/auth/login')
		}

		const user: Auth0User = await response.json()
		return data({user})
	} catch (error) {
		console.error('Error fetching user profile:', error)
		throw redirect('/auth/login')
	}
}

export default function Profile({loaderData}: Route.ComponentProps) {
	const {user} = loaderData

	return (
		<div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
			<div className="max-w-3xl mx-auto">
				{/* Profile Card */}
				<div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
					{/* Header Gradient */}
					<div className="h-32 bg-linear-to-r from-blue-500 to-purple-600"></div>

					{/* Profile Content */}
					<div className="relative px-6 pb-6">
						{/* Avatar */}
						<div className="absolute -top-16 left-6">
							<img
								src={user.picture}
								alt={user.name}
								className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-lg"
							/>
							{user.email_verified && (
								<div className="absolute bottom-2 right-2 bg-green-500 rounded-full p-1.5">
									<svg
										className="w-4 h-4 text-white"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={3}
											d="M5 13l4 4L19 7"
										/>
									</svg>
								</div>
							)}
						</div>

						{/* User Info & Logout Buttons */}
						<div className="pt-20">
							<div className="flex items-start justify-between flex-wrap gap-4">
								<div>
									<h1 className="text-3xl font-bold text-gray-900 dark:text-white">
										{user.name}
									</h1>
									{user.nickname && (
										<p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
											@{user.nickname}
										</p>
									)}
								</div>

								{/* Logout Options */}
								<div className="flex gap-2">
									{/* Local Logout */}
									<Form method="post" action="/auth/logout">
										<button
											type="submit"
											className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
											title="Sign out of this app only"
										>
											Sign Out
										</button>
									</Form>

									{/* Global Logout */}
									<Form method="post" action="/auth/logout?global=true">
										<button
											type="submit"
											className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
											title="Sign out everywhere (including Auth0)"
										>
											Sign Out Everywhere
										</button>
									</Form>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Details Card */}
				<div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
					<h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
						Account Information
					</h2>

					<div className="space-y-4">
						{/* Email */}
						<div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
							<div className="flex items-center gap-3">
								<div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
									<svg
										className="w-5 h-5 text-blue-600 dark:text-blue-400"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
										/>
									</svg>
								</div>
								<div>
									<p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
									<p className="text-base font-medium text-gray-900 dark:text-white">
										{user.email}
									</p>
								</div>
							</div>
							{user.email_verified ? (
								<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
									<svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
										<path
											fillRule="evenodd"
											d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
											clipRule="evenodd"
										/>
									</svg>
									Verified
								</span>
							) : (
								<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200">
									Unverified
								</span>
							)}
						</div>

						{/* User ID */}
						<div className="flex items-center gap-3 py-3 border-b border-gray-200 dark:border-gray-700">
							<div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
								<svg
									className="w-5 h-5 text-purple-600 dark:text-purple-400"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
									/>
								</svg>
							</div>
							<div className="flex-1 min-w-0">
								<p className="text-sm text-gray-500 dark:text-gray-400">User ID</p>
								<p className="text-sm font-mono text-gray-900 dark:text-white truncate">
									{user.sub}
								</p>
							</div>
						</div>

						{/* Full Name */}
						{(user.given_name || user.family_name) && (
							<div className="flex items-center gap-3 py-3 border-b border-gray-200 dark:border-gray-700">
								<div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
									<svg
										className="w-5 h-5 text-green-600 dark:text-green-400"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
										/>
									</svg>
								</div>
								<div>
									<p className="text-sm text-gray-500 dark:text-gray-400">Full Name</p>
									<p className="text-base font-medium text-gray-900 dark:text-white">
										{user.given_name} {user.family_name}
									</p>
								</div>
							</div>
						)}

						{/* Last Updated */}
						<div className="flex items-center gap-3 py-3">
							<div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
								<svg
									className="w-5 h-5 text-gray-600 dark:text-gray-400"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
							</div>
							<div>
								<p className="text-sm text-gray-500 dark:text-gray-400">Last Updated</p>
								<p className="text-base font-medium text-gray-900 dark:text-white">
									{new Date(user.updated_at).toLocaleDateString('en-US', {
										year: 'numeric',
										month: 'long',
										day: 'numeric',
										hour: '2-digit',
										minute: '2-digit',
									})}
								</p>
							</div>
						</div>
					</div>
				</div>

				{/* Info Box */}
				<div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
					<div className="flex gap-3">
						<svg
							className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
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
						<div className="text-sm">
							<p className="font-medium text-blue-900 dark:text-blue-200">
								Logout Options
							</p>
							<p className="text-blue-700 dark:text-blue-300 mt-1">
								<strong>Sign Out:</strong> Logs you out of this app only.{' '}
								<strong>Sign Out Everywhere:</strong> Logs you out of this app and Auth0
								completely.
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
