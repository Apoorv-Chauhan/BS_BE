import express from "express";
import { conformBill , getCustomerByPhone, generateinvoicepdf} from "../controllers/billingController/billing.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();


router.get('/customer/phone/:phoneNumber',protect, getCustomerByPhone);
router.post("/create-bill", protect, conformBill);
// router.get('/download-invoice/:billId', downloadInvoice);
router.get('/generateinvoicepdf/:billid',protect, generateinvoicepdf);


export default router;