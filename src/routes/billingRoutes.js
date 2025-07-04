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
router.post("/create-bill", protect,authorize("cashier","admin"),upload.single("pdf"), conformBill);
router.post("/SalesReturn", protect,authorize("cashier","admin"), SalesReturnbill);
router.get("/getsalesreturns/:start/:end", protect,authorize("cashier","admin"), getsalesreturns);


// router.get('/download-invoice/:billId', downloadInvoice);
router.get('/generateinvoicepdf/:billid',protect,authorize("cashier","admin"), downloadInvoice);
router.get("/bills", protect, authorize("cashier", "admin"), getAllBills);
router.post("/payment-link", createPaymentLink)
router.post("/create-order", createOrder)
router.post("/fetch-payment", fetchPayment)
router.post("/razorpay/webhook", protect, razorpayWebhook);
router.get('/getBill/:billNo', protect,authorize("cashier","admin"), getAllBills);
router.post('/createPaymentLink',protect,authorize("cashier","admin"),createRazorpayPaymentLink)
router.get('/fetchPaymentLink',protect,authorize("cashier","admin"),fetchRazorpayPaymentLink)
router.post('/fetchPaymentLinkById',protect,authorize("cashier","admin"),fetchRazorpayPaymentLinkById)
router.post('/resendRazorpayPaymentLink',protect,authorize("cashier","admin"),resendRazorpayPaymentLink)
router.post('/cancelRazorpayPaymentLink',protect,authorize("cashier","admin"),cancelRazorpayPaymentLink)
router.post('/createDynamicQRCode',protect,authorize("cashier","admin"),createDynamicQRCode)
router.post('/createStaticQRCode',protect,authorize("cashier","admin"),createStaticQRCode)
router.get('/fetchAllQRCode',protect,authorize("cashier","admin"),fetchAllQRCode)

export default router;
