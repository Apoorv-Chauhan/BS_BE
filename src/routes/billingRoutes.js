import express from "express";
import { conformBill , getCustomerByPhone, downloadInvoice,SalesReturnbill,getsalesreturns} from "../controllers/billingController/billing.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();


router.get('/customer/phone/:phoneNumber',protect, getCustomerByPhone);
router.post("/create-bill", protect, conformBill);
router.post("/SalesReturn", protect, SalesReturnbill);
router.post("/getsalesreturns", protect, getsalesreturns);


// router.get('/download-invoice/:billId', downloadInvoice);
router.get('/generateinvoicepdf/:billid',protect, downloadInvoice);


export default router;