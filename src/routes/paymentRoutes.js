import express from "express"; 
import { createOrder, validateOrder } from "../controllers/paymentController/PaymentCtrl.js"; 

const router = express.Router(); 

router.post("/order", createOrder); 
router.post("/order/validate", validateOrder); 

export default router; 
