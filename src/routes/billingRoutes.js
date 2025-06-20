import express from "express";
import { conformBill , getCustomerByPhone, downloadInvoice,SalesReturnbill,getsalesreturns,razorpayWebhook} from "../controllers/billingController/billing.js";
import { createPaymentLink } from "../controllers/billingController/razorpayController.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";
import getAllBills from '../controllers/billingController/getAllBill.js';
import { createOrder, fetchPayment } from "../controllers/billingController/razor.js";

const storage = multer.memoryStorage();
const upload = multer({ storage });

const router = express.Router();


router.get('/customer/phone/:phoneNumber',protect, getCustomerByPhone);
router.post("/create-bill", protect,upload.single("pdf"), conformBill);
router.post("/SalesReturn", protect, SalesReturnbill);
router.get("/getsalesreturns/:start/:end", protect, getsalesreturns);


// router.get('/download-invoice/:billId', downloadInvoice);
router.get('/generateinvoicepdf/:billid',protect, downloadInvoice);
router.get('/bills', protect, getAllBills);
router.post("/payment-link", createPaymentLink)
router.post("/create-order", createOrder)
router.post("/fetch-payment", fetchPayment)
router.post("/razorpay/webhook", protect, razorpayWebhook);
router.get('/getBill/:billNo', protect, getAllBills);

export default router;
