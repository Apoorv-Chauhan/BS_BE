import express from "express";
import { createSubscription } from "../controllers/subscriptionController/createSubscription.js";
import { verifyPayment } from "../controllers/subscriptionController/verifyPayment.js";
import { updateSubscriptionStatus } from "../controllers/subscriptionController/updateSubscriptionStatus.js";

const router = express.Router();

router.post("/create", createSubscription);
router.post("/verify-payment", verifyPayment);
router.patch("/update-status", updateSubscriptionStatus);

export default router;
