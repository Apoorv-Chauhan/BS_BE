import express from "express";
import { createSubscription, verifyPayment } from "../controllers/userController/SubscriptionController.js";
//import checkSubscription from "../utils/checkSubscription.js"; // Import middleware from utils

const router = express.Router();

router.post("/create-subscription", createSubscription);

router.post("/verify-payment", verifyPayment);

export default router;
