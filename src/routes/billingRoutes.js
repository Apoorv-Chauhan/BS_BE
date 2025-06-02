import express from "express";
import { conformBill , getCustomerByPhone, downloadInvoice,SalesReturnbill,getsalesreturns} from "../controllers/billingController/billing.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";
import getAllBills from '../controllers/billingController/getAllBill.js';

const storage = multer.memoryStorage();
const upload = multer({ storage });

const router = express.Router();


router.get('/customer/phone/:phoneNumber',protect, getCustomerByPhone);
router.post("/create-bill", protect,upload.single("pdf"), conformBill);
router.post("/SalesReturn", protect, SalesReturnbill);
router.post("/getsalesreturns", protect, getsalesreturns);


// router.get('/download-invoice/:billId', downloadInvoice);
router.get('/generateinvoicepdf/:billid',protect, downloadInvoice);
router.get('/getBill', protect, getAllBills);


export default router;