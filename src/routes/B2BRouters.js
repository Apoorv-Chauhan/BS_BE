import express from 'express'
import { getB2bUser } from '../controllers/B2BInvoice/getUser.js'
import { insetProduct } from '../controllers/B2BInvoice/inserProduct.js'
import { getVendorByPhone,conformBill,PurchaseReturnBill,getautomaticrecordsPurchase,getautomaticrecordsPurchaseReturns,updatePurchaseStatus,getmanualrecordsPurchase, getmanualrecordsPurchaseReturns, getB2BPurchase, updatePurchaseReturnStatus,purchasemanual,getpurchasemanualrecords } from "../controllers/B2BInvoice/vendorBilling.js";
import deletePurchase from "../controllers/B2BInvoice/deletePurchase.js";
import { getPurchaseList } from "../controllers/B2BInvoice/getPurchaseList.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";

import deletePurchaseReturn from '../controllers/B2BInvoice/deletePurchaseReturn.js';
import { getPurchaseReturnList } from '../controllers/B2BInvoice/getPurchaseReturnList.js';
import getPurchaseByBill from '../controllers/B2BInvoice/getPurchaseByBill.js';

const storage = multer.memoryStorage();
const upload = multer({ storage });

const B2bRouter = express.Router()
B2bRouter.post("/getB2BUser", getB2bUser)
B2bRouter.post("/insetProduct/:id", insetProduct)

B2bRouter.get('/vendor/phone/:phone',protect, getVendorByPhone);
B2bRouter.post("/vendor/conformBill",protect,upload.single("pdf"),conformBill);
B2bRouter.post('/vendor/PurchaseReturn',protect, PurchaseReturnBill);
B2bRouter.get('/vendor/getautomaticrecordsPurchase/:start/:end',protect, getautomaticrecordsPurchase);
B2bRouter.get('/vendor/getmanualrecordsPurchase/:start/:end',protect, getmanualrecordsPurchase);
B2bRouter.get('/vendor/getautomaticrecordsPurchaseReturns/:start/:end',protect, getautomaticrecordsPurchaseReturns);
B2bRouter.post('/getPurchaseList', protect, getPurchaseList);
B2bRouter.get('/getPurchaseReturnList/:start/:end', protect, getPurchaseReturnList);
B2bRouter.post('/updatePurchaseStatus', protect, updatePurchaseStatus);
B2bRouter.post('/updatePurchaseReturnStatus', protect, updatePurchaseReturnStatus);
B2bRouter.get('/getPurchase', protect, getPurchaseByBill);

B2bRouter.delete("/deletePurchase", protect, deletePurchase);

B2bRouter.delete('/deletePurchaseReturn/:id', protect, deletePurchaseReturn);


B2bRouter.get("/vendor/getB2BPurchase/:startDate/:endDate", protect, getB2BPurchase);
B2bRouter.get('/vendor/getmanualrecordsPurchaseReturns',protect, getmanualrecordsPurchaseReturns);
B2bRouter.post('/purchasemanual', protect, purchasemanual);
B2bRouter.get('/getpurchasemanualrecords/:start/:end', protect, getpurchasemanualrecords);


export default B2bRouter