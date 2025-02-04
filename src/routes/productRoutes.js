import express from "express";

import multer from "multer";
import createProduct from "../controllers/Inventry/Product/createProduct.js";
import deleteProduct from "../controllers/Inventry/Product/deleteProduct.js";
import getAllProducts from "../controllers/Inventry/Product/getallProducts.js";
import updateProduct from "../controllers/Inventry/Product/updateProduct.js";
import { generateBarcode } from "../controllers/productController/barcodeGenerate.js";
import { selectProduct } from "../controllers/productController/selectProduct.js"; // Correct import
import protect from "../utils/authMiddleware.js";
const router = express.Router();
const upload = multer();

router.post("/select/:uuid", selectProduct);
router.post("/create", protect, upload.single("productImage"), createProduct);
router.get("/", protect, getAllProducts);
router.put("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);
router.post("/generate/:identifier", generateBarcode);

export default router;
