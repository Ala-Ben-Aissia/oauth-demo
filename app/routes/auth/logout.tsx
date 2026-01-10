import {redirect} from 'react-router'
import {getDomainURL} from '~/utils/misc'
import {sessionCookie} from '~/utils/session.server'
import type {Route} from './+types/logout'

export async function loader({request}: Route.LoaderArgs) {
	const url = new URL(request.url)
	const globalLogout = url.searchParams.get('global') === 'true'

	const session = await sessionCookie.getSession(request.headers.get('Cookie'))

	// Always destroy local session
	const cookieHeader = await sessionCookie.destroySession(session)

	if (globalLogout) {
		const logoutUrl = new URL(process.env.AUTH0_LOGOUT_URL)

		logoutUrl.searchParams.set('client_id', process.env.AUTH0_CLIENT_ID)

		const postLogoutRedirectUri = `${getDomainURL(request)}/auth/login`
		logoutUrl.searchParams.set(
			'post_logout_redirect_uri',
			encodeURIComponent(postLogoutRedirectUri)
		)

		// Optional but recommended for security/better behavior
		const idToken = session.get('id_token')
		idToken && logoutUrl.searchParams.set('id_token_hint', idToken)

		return redirect(logoutUrl.toString(), {
			headers: {'Set-Cookie': cookieHeader},
		})
	}

	// Local logout: Just destroy session
	return redirect('/auth/login', {
		headers: {'Set-Cookie': cookieHeader},
	})
}

export async function action({request}: Route.ActionArgs) {
	// Handle POST requests by redirecting to GET with same params
	const url = new URL(request.url)
	const globalLogout = url.searchParams.get('global') === 'true'

	if (globalLogout) {
		return redirect('/auth/logout?global=true')
	}

	return redirect('/auth/logout')
}

export default function Logout() {
	return null
}
