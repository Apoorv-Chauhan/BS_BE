import express from "express";
import { conformBill , getCustomerByPhone} from "../controllers/billingController/billing.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();


router.get('/customer/phone/:phoneNumber/:userid', getCustomerByPhone);
router.post("/create-bill", protect, conformBill);
// router.get('/download-invoice/:billId', downloadInvoice);


export default router;