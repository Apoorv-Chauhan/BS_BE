import express from "express";
import { getProducts, selectProducts } from "../controllers/productController/selectProduct.js";
import { updateSubscriptionStatus } from "../controllers/subscriptionController/updateSubscriptionStatus.js";
const router = express.Router();

// Routes for products
router.post("/select/:userId", selectProducts); // Select products for a user

export default router;
