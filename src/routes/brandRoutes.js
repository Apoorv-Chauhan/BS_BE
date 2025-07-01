import express from "express";
import createBrand from "../controllers/Inventory/Brand/createBrand.js";
import protect from "../utils/authMiddleware.js";
import getAllBrands from "../controllers/Inventory/Brand/getBrand.js";
import deleteBrand from "./../controllers/Inventory/Brand/deleteBrand.js";
import multer from "multer";
import updateBrand from './../controllers/Inventory/Brand/updateBrand.js';
const router = express.Router();

const upload = multer(); // No storage, just handle file in memory

router.post("/create", protect, upload.single("brandImage"), createBrand);

router.get("/", protect, getAllBrands);

router.put("/update/:brand_id", protect, upload.single("brandImage"), updateBrand);


// Route for deleting a brand
router.delete("/delete/:brand_id", protect, deleteBrand);

export default router;
