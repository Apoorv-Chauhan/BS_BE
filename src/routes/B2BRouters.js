import express from 'express'
import { getB2bUser } from '../controllers/B2BInvoice/getUser.js'
import { insetProduct } from '../controllers/B2BInvoice/inserProduct.js'
import { getVendorByPhone,conformBill,PurchaseReturnBill,getautomaticrecordsPurchase,getautomaticrecordsPurchaseReturns,updatePurchaseStatus,getmanualrecordsPurchase, getmanualrecordsPurchaseReturns, getB2BPurchase, updatePurchaseReturnStatus,purchasemanual,getpurchasemanualrecords } from "../controllers/B2BInvoice/vendorBilling.js";
import deletePurchase from "../controllers/B2BInvoice/deletePurchase.js";
import { getPurchaseList } from "../controllers/B2BInvoice/getPurchaseList.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";
import { authorize } from '../utils/generateStaffData.js';

import deletePurchaseReturn from '../controllers/B2BInvoice/deletePurchaseReturn.js';
import { getPurchaseReturnList } from '../controllers/B2BInvoice/getPurchaseReturnList.js';
import getPurchaseByBill from '../controllers/B2BInvoice/getPurchaseByBill.js';
import { deleteB2BSales } from "../controllers/B2BInvoice/deleteSales.js";
const storage = multer.memoryStorage();
const upload = multer({ storage });

const B2bRouter = express.Router()
B2bRouter.post("/getB2BUser", getB2bUser)
B2bRouter.post("/insetProduct/:id", insetProduct)

B2bRouter.get('/vendor/phone/:phone',protect,authorize("stock keeper","admin"), getVendorByPhone);
B2bRouter.post("/vendor/conformBill",protect,authorize("stock keeper","admin"),upload.single("pdf"),conformBill);
B2bRouter.post('/vendor/PurchaseReturn',protect,authorize("stock keeper","admin"), PurchaseReturnBill);
B2bRouter.get('/vendor/getautomaticrecordsPurchase/:start/:end',protect,authorize("stock keeper","admin"), getautomaticrecordsPurchase);
B2bRouter.get('/vendor/getmanualrecordsPurchase/:start/:end',protect,authorize("stock keeper","admin"), getmanualrecordsPurchase);
B2bRouter.get('/vendor/getautomaticrecordsPurchaseReturns/:start/:end',protect,authorize("stock keeper","admin"), getautomaticrecordsPurchaseReturns);
B2bRouter.post('/getPurchaseList/:start/:end', protect,authorize("stock keeper","admin"), getPurchaseList);
B2bRouter.get('/getPurchaseReturnList/:start/:end', protect,authorize("stock keeper","admin"), getPurchaseReturnList);
B2bRouter.post('/updatePurchaseStatus', protect,authorize("stock keeper","admin"), updatePurchaseStatus);
B2bRouter.post('/updatePurchaseReturnStatus', protect,authorize("stock keeper","admin"), updatePurchaseReturnStatus);
B2bRouter.get('/getPurchase', protect,authorize("stock keeper","admin"), getPurchaseByBill);

B2bRouter.delete("/deletePurchase", protect,authorize("admin"), deletePurchase);

B2bRouter.delete('/deletePurchaseReturn/:id', protect,authorize("admin"), deletePurchaseReturn);

B2bRouter.get("/vendor/getB2BPurchase/:startDate/:endDate", protect,authorize("stock keeper","admin"), getB2BPurchase);
B2bRouter.get('/vendor/getmanualrecordsPurchaseReturns/:startDate/:endDate',protect,authorize("stock keeper","admin"), getmanualrecordsPurchaseReturns);
B2bRouter.post('/purchasemanual', protect,authorize("stock keeper","admin"), purchasemanual);
B2bRouter.get('/getpurchasemanualrecords/:start/:end', protect,authorize("stock keeper","admin"), getpurchasemanualrecords);
B2bRouter.delete("/b2bsales/:type/:id", protect, deleteB2BSales);


export default B2bRouter