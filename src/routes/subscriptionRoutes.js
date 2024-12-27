import express from "express";
import { createSubscription } from "../controllers/subscriptionController/createSubscription.js";
import { verifyPayment } from "../controllers/subscriptionController/verifyPayment.js";

const router = express.Router();

router.post("/create", createSubscription);
router.post("/verify-payment", verifyPayment);

export default router;
