import express from 'express'
import { getB2bUser } from '../controllers/billingController/B2B/getUser.js'
import { insetProduct } from '../controllers/billingController/B2B/inserProduct.js'

const B2bRouter = express.Router()
B2bRouter.post("/getB2BUser", getB2bUser)
B2bRouter.post("/insetProduct/:id", insetProduct)


export default B2bRouter