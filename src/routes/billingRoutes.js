import express from "express";
import { conformBill , getCustomerByPhone, downloadInvoice,SalesReturnbill,getsalesreturns,razorpayWebhook} from "../controllers/BillGenerator/billing.js";
import { createPaymentLink } from "../controllers/BillGenerator/razorpayController.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";
import getAllBills from '../controllers/BillGenerator/getAllBill.js';
import { cancelRazorpayPaymentLink, createOrder, createRazorpayPaymentLink, fetchPayment, fetchRazorpayPaymentLink, fetchRazorpayPaymentLinkById, resendRazorpayPaymentLink,createDynamicQRCode,createStaticQRCode,fetchAllQRCode } from "../controllers/BillGenerator/razor.js";
import { authorize } from "../utils/generateStaffData.js";
const storage = multer.memoryStorage();
const upload = multer({ storage });

const router = express.Router();


router.get('/customer/phone/:phoneNumber',protect,authorize("cashier","admin"), getCustomerByPhone);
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
router.post('/createPaymentLink',protect,createRazorpayPaymentLink)
router.get('/fetchPaymentLink',protect,fetchRazorpayPaymentLink)
router.post('/fetchPaymentLinkById',protect,fetchRazorpayPaymentLinkById)
router.post('/resendRazorpayPaymentLink',protect,resendRazorpayPaymentLink)
router.post('/cancelRazorpayPaymentLink',protect,cancelRazorpayPaymentLink)
router.post('/createDynamicQRCode',protect,createDynamicQRCode)
router.post('/createStaticQRCode',protect,createStaticQRCode)
router.get('/fetchAllQRCode',protect,fetchAllQRCode)

export default router;
