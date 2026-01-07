import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import authRouter from './controllers/authRouter'
import {init} from './init'

init()

const app = express()

app.use(express.json())

app.use(express.urlencoded({extended: true}))

app.use(authRouter)

app.use(morgan('dev'))

app.get('/', (req, res) => {
	return res.send(`<form action="/login" method="POST">
		<input type="text" name="username" placeholder="username" />
		<input type="password" name="password" placeholder="password" />
		<button type="submit">Login</button>
	</form>`)
})

app.listen(process.env.PORT, () => {
	console.log(`Listening on port ${process.env.PORT}!`)
})

export default app
