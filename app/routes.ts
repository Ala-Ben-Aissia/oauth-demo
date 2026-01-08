import {type RouteConfig, index, route} from '@react-router/dev/routes'

export default [
	index('routes/home.tsx'),
	route('auth/login', './routes/auth/login.tsx'),
	route('callback', './routes/callback.tsx'),
	route('profile', './routes/profile.tsx'),
	route('auth/logout', './routes/auth/logout.tsx'),
] satisfies RouteConfig
