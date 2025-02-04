import express from "express";

import { selectProduct } from "../controllers/productController/selectProduct.js"; // Correct import
import createProduct from "../controllers/Inventry/Product/createProduct.js";
import { generateBarcode } from "../controllers/productController/barcodeGenerate.js";
import protect from "../utils/authMiddleware.js";
import { getAllProducts } from "../controllers/Inventry/Product/getProduct.js";
import updateProduct from "../controllers/Inventry/Product/updateProduct.js";
import deleteProduct from "../controllers/Inventry/Product/deleteProduct.js";
const router = express.Router();
import multer from "multer";
const upload = multer();

router.post("/select/:uuid", selectProduct);
router.post("/create", protect, upload.single("productImage"), createProduct);
router.get("/", protect, getAllProducts);
router.put("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);
router.post("/generate/:identifier", generateBarcode);

export default router;
