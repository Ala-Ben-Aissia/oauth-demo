import express from 'express'

const authRouter = express.Router()

authRouter.post('/login', (req, res, next) => {
	console.log(req.body)
	res.redirect('/')
})

export default authRouter
