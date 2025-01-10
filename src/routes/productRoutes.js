import express from "express";

import { selectProduct }  from "../controllers/productController/selectProduct.js"; // Correct import
import createProduct from "../controllers/Inventry/Product/createProduct.js";
import { generateBarcode } from "../controllers/productController/barcodeGenerate.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();

router.post("/select/:uuid", selectProduct); 
router.post("/create", protect, createProduct);
router.post("/generate/:identifier", generateBarcode);

export default router;
