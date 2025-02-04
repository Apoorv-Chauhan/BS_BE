import express from "express";

import { selectProduct } from "../controllers/productController/selectProduct.js"; // Correct import
import createProduct from "../controllers/Inventry/Product/createProduct.js";
import getAllProducts from "../controllers/Inventry/Product/getallProducts.js";
import getProductById from "../controllers/Inventry/Product/getProductById.js";
import updateProduct from "../controllers/Inventry/Product/updateProduct.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";
const router = express.Router();
const upload = multer();
router.post("/select/:uuid", selectProduct);
router.get("/", getAllProducts);
router.get("/:productId", getProductById);
router.post("/create", protect, upload.single("p_image"), createProduct);
router.put(
  "/product/:productId",
  protect,
  upload.single("p_image"),
  updateProduct
);
export default router;
