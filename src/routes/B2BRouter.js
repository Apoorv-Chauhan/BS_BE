import express from 'express'
import { getB2bUser } from '../controllers/billingController/B2B/getUser.js'
import { insetProduct } from '../controllers/billingController/B2B/inserProduct.js'
import { getVendorByPhone,conformBill,PurchseReturn,getautomaticrecordsPurchase,getautomaticrecordsPurchaseReturns,updatePurchaseStatus,getmanualrecordsPurchase } from "../controllers/billingController/B2B/vendorBilling.js";
import { getPurchaseList } from "../controllers/billingController/B2B/getPurchaseList.js";
import protect from "../utils/authMiddleware.js";

const B2bRouter = express.Router()
B2bRouter.post("/getB2BUser", getB2bUser)
B2bRouter.post("/insetProduct/:id", insetProduct)

B2bRouter.get('/vendor/phone/:phone',protect, getVendorByPhone);
B2bRouter.post('/vendor/conformBill',protect, conformBill);
B2bRouter.post('/vendor/PurchseReturn',protect, PurchseReturn);
B2bRouter.get('/vendor/getautomaticrecordsPurchase',protect, getautomaticrecordsPurchase);
B2bRouter.get('/vendor/getmanualrecordsPurchase',protect, getmanualrecordsPurchase);
B2bRouter.get('/vendor/getautomaticrecordsPurchaseReturns',protect, getautomaticrecordsPurchaseReturns);
B2bRouter.post('/getPurchaseList', protect, getPurchaseList);
B2bRouter.post('/updatePurchaseStatus', protect, updatePurchaseStatus);

export default B2bRouter