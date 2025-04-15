import express from 'express'
import { getB2bUser } from '../controllers/billingController/B2B/getUser.js'
import { insetProduct } from '../controllers/billingController/B2B/inserProduct.js'
import { getVendorByPhone,conformBill,PurchseReturn } from "../controllers/billingController/B2B/vendorBilling.js";
import protect from "../utils/authMiddleware.js";

const B2bRouter = express.Router()
B2bRouter.post("/getB2BUser", getB2bUser)
B2bRouter.post("/insetProduct/:id", insetProduct)

B2bRouter.get('/vendor/phone/:phone',protect, getVendorByPhone);
B2bRouter.post('/vendor/conformBill',protect, conformBill);
B2bRouter.post('/vendor/PurchseReturn',protect, PurchseReturn);

export default B2bRouter