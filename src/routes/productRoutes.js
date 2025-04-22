import express from "express";

import multer from "multer";
import createProduct from "../controllers/Inventry/Product/createProduct.js";
import deleteProduct from "../controllers/Inventry/Product/deleteProduct.js";
import getAllProducts from "../controllers/Inventry/Product/getallProducts.js";
import updateProduct from "../controllers/Inventry/Product/updateProduct.js";
import { generateBarcode } from "../controllers/productController/barcodeGenerate.js";
import { selectProduct } from "../controllers/productController/selectProduct.js"; // Correct import
import { insertBulkProduct } from "../controllers/productController/insertBulkProduct.js";
import protect from "../utils/authMiddleware.js";
import getProductById from "../controllers/Inventry/Product/getProductById.js";
import { insertBulkProduct } from "../controllers/productController/insertBulkProduct.js";

const router = express.Router();
const upload = multer();

router.post("/select/:uuid", selectProduct);

router.get("/:productId", getProductById);
router.post("/create", protect, upload.single("p_image"), createProduct);
router.put(
  "/product/:productId",
  protect,
  upload.single("p_image"),
  updateProduct
);

router.get("/", protect, getAllProducts);

router.delete("/:id", protect, deleteProduct);
router.post("/generate/:identifier", generateBarcode);
router.post("/insertBulkProduct", protect, insertBulkProduct);

export default router;
