import express from "express"; // Import express
import { createOrder, validateOrder } from "../controllers/paymentController/PaymentCtrl.js"; // Import your controller functions

const router = express.Router(); // Initialize router

// Define the routes
router.post("/order", createOrder); // Route for creating an order
router.post("/order/validate", validateOrder); // Route for validating an order

export default router; // Export the router
