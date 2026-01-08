import {Form, Link, redirect} from 'react-router'
import type {Route} from '../+types/root'

export function meta({}: Route.MetaArgs) {
	return [
		{title: 'New React Router App'},
		{name: 'description', content: 'Welcome to React Router!'},
	]
}

export async function action() {
	throw redirect('/auth/login')
}

export default function Home() {
	return (
		<Form method="post">
			<Link to="/auth/login">Sign In</Link>
		</Form>
	)
}
