import express from "express";
import { createBill , downloadInvoice , getCustomerByPhone} from "../controllers/billingController/billing.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();


router.get('/customer/phone/:phoneNumber', getCustomerByPhone);
router.post("/create-bill", protect, createBill);
router.get('/download-invoice/:billId', downloadInvoice);


export default router;