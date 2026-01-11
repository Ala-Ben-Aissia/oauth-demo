import {data, Form, Link, redirect} from 'react-router'
import {requireAuthentication} from '~/utils/misc'
import {sessionCookie} from '~/utils/session.server'
import type {Route} from './+types/profile'
import auth0Banner from '/auth0_banner.avif'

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
	await requireAuthentication(request)
	const session = await sessionCookie.getSession(request.headers.get('Cookie'))
	const accessToken = session.get('access_token')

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
		<div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 py-12 px-4 sm:px-6 lg:px-8">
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

			<div className="relative max-w-4xl mx-auto">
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

				{/* Profile Card */}
				<div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
					{/* Header Gradient - FIXED CSS */}
					<img className="h-40 w-full object-cover" src={auth0Banner} alt="auth0" />

					{/* Profile Content */}
					<div className="relative px-8 pb-8">
						{/* Avatar */}
						<div className="absolute -top-20 left-8">
							<div className="relative">
								<img
									src={user.picture}
									alt={user.name}
									className="w-36 h-36 rounded-full border-4 border-white dark:border-gray-800 shadow-xl"
								/>
								{user.email_verified && (
									<div className="absolute bottom-2 right-2 bg-green-500 rounded-full p-2 shadow-lg">
										<svg
											className="w-5 h-5 text-white"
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
						</div>

						{/* User Info & Actions */}
						<div className="pt-20">
							<div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
								<div>
									<h1 className="text-4xl font-bold text-gray-900 dark:text-white">
										{user.name}
									</h1>
									{user.nickname && (
										<p className="text-xl text-gray-600 dark:text-gray-400 mt-2">
											@{user.nickname}
										</p>
									)}
								</div>

								{/* Logout Options */}
								<div className="flex flex-col sm:flex-row gap-2">
									{/* Local Logout */}
									<Form method="post" action="/auth/logout">
										<button
											type="submit"
											className="w-full sm:w-auto px-5 py-2.5 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-medium transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
											title="Sign out of this app only"
										>
											Sign Out
										</button>
									</Form>

									{/* Global Logout */}
									<Form method="post" action="/auth/logout?global=true">
										<button
											type="submit"
											className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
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

				{/* Account Information */}
				<div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
					<h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
						<div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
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
									d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
								/>
							</svg>
						</div>
						Account Information
					</h2>

					<div className="grid md:grid-cols-2 gap-6">
						{/* Email */}
						<div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
							<div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center shrink-0">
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
										d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
									/>
								</svg>
							</div>
							<div className="flex-1 min-w-0">
								<p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
									Email Address
								</p>
								<p className="text-base font-semibold text-gray-900 dark:text-white break-all">
									{user.email}
								</p>
								{user.email_verified ? (
									<span className="inline-flex items-center gap-1 mt-2 px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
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
									<span className="inline-flex items-center gap-1 mt-2 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200">
										Unverified
									</span>
								)}
							</div>
						</div>

						{/* User ID */}
						<div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
							<div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center shrink-0">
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
										d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
									/>
								</svg>
							</div>
							<div className="flex-1 min-w-0">
								<p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
									User ID
								</p>
								<p className="text-sm font-mono text-gray-900 dark:text-white break-all">
									{user.sub}
								</p>
							</div>
						</div>

						{/* Full Name */}
						{(user.given_name || user.family_name) && (
							<div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
								<div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center shrink-0">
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
											d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
										/>
									</svg>
								</div>
								<div>
									<p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
										Full Name
									</p>
									<p className="text-base font-semibold text-gray-900 dark:text-white">
										{user.given_name} {user.family_name}
									</p>
								</div>
							</div>
						)}

						{/* Last Updated */}
						<div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
							<div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-xl flex items-center justify-center shrink-0">
								<svg
									className="w-6 h-6 text-orange-600 dark:text-orange-400"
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
								<p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
									Last Updated
								</p>
								<p className="text-base font-semibold text-gray-900 dark:text-white">
									{new Date(user.updated_at).toLocaleDateString('en-US', {
										year: 'numeric',
										month: 'long',
										day: 'numeric',
									})}
								</p>
								<p className="text-sm text-gray-500 dark:text-gray-400">
									{new Date(user.updated_at).toLocaleTimeString('en-US', {
										hour: '2-digit',
										minute: '2-digit',
									})}
								</p>
							</div>
						</div>
					</div>
				</div>

				{/* Info Box */}
				<div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-2xl p-6">
					<div className="flex gap-4">
						<div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center shrink-0">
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
									d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						</div>
						<div className="text-sm">
							<p className="font-semibold text-blue-900 dark:text-blue-200 text-base mb-2">
								Logout Options
							</p>
							<p className="text-blue-700 dark:text-blue-300 leading-relaxed">
								<strong>Sign Out:</strong> Logs you out of this app only. Your Auth0
								session remains active.
								<br />
								<strong>Sign Out Everywhere:</strong> Logs you out of this app and
								terminates your Auth0 session completely.
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}

export function meta() {
	return [
		{title: 'OAuth Demo - Profile'},
		{name: 'description', content: 'Profile page of OAuth Demo app.'},
	]
}
