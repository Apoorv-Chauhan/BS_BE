import express from "express";
import createBrand from "../controllers/Inventry/Brand/createBrand.js";
import protect from "../utils/authMiddleware.js";
import getAllBrands from "../controllers/Inventry/Brand/getBrand.js";
import deleteBrand from "./../controllers/Inventry/Brand/deleteBrand.js";
import multer from "multer";
import updateBrand from './../controllers/Inventry/Brand/updateBrand.js';
const router = express.Router();

const upload = multer(); // No storage, just handle file in memory

router.post("/create", protect, upload.single("brandImage"), createBrand);

router.get("/", protect, getAllBrands);

router.put("/update/:brand_id", protect, upload.single("brandImage"), updateBrand);


// Route for deleting a brand
router.delete("/delete/:brand_id", protect, deleteBrand);

export default router;
