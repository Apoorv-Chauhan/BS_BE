import express from "express";

import multer from "multer";
import createProduct from "../controllers/Inventory/Product/createProduct.js";
import deleteProduct from "../controllers/Inventory/Product/deleteProduct.js";
import getAllProducts from "../controllers/Inventory/Product/getallProducts.js";
import updateProduct from "../controllers/Inventory/Product/updateProduct.js";
import { generateBarcode } from "../controllers/Products/barcodeGenerate.js";
import { selectProduct } from "../controllers/Products/selectProduct.js"; // Correct import
import { insertBulkProduct } from "../controllers/Products/insertBulkProduct.js";
import protect from "../utils/authMiddleware.js";
import getProductById from "../controllers/Inventory/Product/getProductById.js";

const router = express.Router();
const upload = multer();

router.post("/select/:uuid", selectProduct);

router.get("/:productId", getProductById);
router.post("/create", protect, upload.single("p_image"), createProduct);
router.put("/product/:productId",protect,upload.single("p_image"),updateProduct);

router.get("/", protect, getAllProducts);

router.delete("/:id", protect, deleteProduct);
router.post("/generate/:identifier", generateBarcode);
router.post("/insertBulkProduct", protect, insertBulkProduct);

export default router;
