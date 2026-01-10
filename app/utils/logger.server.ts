import chalk from 'chalk'

const isDev = process.env.NODE_ENV === 'development'

/**
 * Formats a value for logging - handles objects, arrays, errors, and primitives.
 */
function formatValue(value: any): string {
	if (value === null) return 'null'
	if (value === undefined) return 'undefined'
	if (value instanceof Error) {
		return `${value.name}: ${value.message}\n${value.stack}`
	}
	if (typeof value === 'object') {
		try {
			return JSON.stringify(value, null, 2)
		} catch {
			return String(value)
		}
	}
	return String(value)
}

/**
 * Formats log messages by joining multiple arguments intelligently.
 */
function formatMessage(...args: any[]): string {
	return args.map(formatValue).join(' ')
}

/**
 * Development logger with colored output using chalk.
 * Only logs in development mode - silent in production.
 */
export const logger = {
	/**
	 * Logs authentication-related messages in cyan.
	 * @example logger.auth('User logged in:', { userId: '123' })
	 */
	auth: (...message: any[]) => {
		if (isDev) {
			console.log(
				chalk.bold.bgCyan(' AUTH '),
				chalk.cyan(formatMessage(...message)),
			)
		}
	},

	/**
	 * Logs informational messages in blue.
	 * @example logger.info('Route accessed:', '/dashboard')
	 */
	info: (...message: any[]) => {
		if (isDev) {
			console.log(
				chalk.bold.bgBlue(' INFO '),
				chalk.blue(formatMessage(...message)),
			)
		}
	},

	/**
	 * Logs debug messages in gray.
	 * @example logger.debug('Cache hit:', { key: 'user:123' })
	 */
	debug: (...message: any[]) => {
		if (isDev) {
			console.log(
				chalk.bold.bgGray(' DEBUG '),
				chalk.gray(formatMessage(...message)),
			)
		}
	},

	/**
	 * Logs warning messages in yellow.
	 * @example logger.warn('Session expired:', sessionId)
	 */
	warn: (...message: any[]) => {
		if (isDev) {
			console.warn(
				chalk.bold.bgYellow(' WARN '),
				chalk.yellow(formatMessage(...message)),
			)
		}
	},

	/**
	 * Logs error messages in red.
	 * @example logger.error('Database error:', error)
	 */
	error: (...message: any[]) => {
		if (isDev) {
			console.error(
				chalk.bold.bgRed(' ERROR '),
				chalk.red(formatMessage(...message)),
			)
		}
	},

	/**
	 * Logs success messages in green.
	 * @example logger.success('User created:', user.email)
	 */
	success: (...message: any[]) => {
		if (isDev) {
			console.log(
				chalk.bold.bgGreen(' SUCCESS '),
				chalk.green(formatMessage(...message)),
			)
		}
	},
}
