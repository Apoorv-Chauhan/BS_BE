import express from "express";
import { conformBill , getCustomerByPhone, generateinvoicepdf} from "../controllers/billingController/billing.js";
import protect from "../utils/authMiddleware.js";
import { getVendorByPhone } from "../controllers/billingController/B2B/vendorBilling.js";

const router = express.Router();


router.get('/customer/phone/:phoneNumber',protect, getCustomerByPhone);
router.get('/vendor/phone/:phone',protect, getVendorByPhone);
router.post("/create-bill", protect, conformBill);
// router.get('/download-invoice/:billId', downloadInvoice);
router.get('/generateinvoicepdf/:billid',protect, generateinvoicepdf);


export default router;