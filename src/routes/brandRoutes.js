import express from "express";
import createBrand from "../controllers/Inventry/Brand/createBrand.js";
import updateBrandById from "../controllers/Inventry/Brand/updateBrand.js";
import protect from "../utils/authMiddleware.js";
import getAllBrands from "../controllers/Inventry/Brand/getBrand.js";
import deleteBrand from "./../controllers/Inventry/Brand/deleteBrand.js";
import multer from "multer";
const router = express.Router();

const upload = multer(); // No storage, just handle file in memory

router.post("/create", protect, upload.single("brandImage"), createBrand);

router.get("/", protect, getAllBrands);

router.put("/update", protect, upload.single("b_image"), updateBrandById);

// Route for deleting a brand
router.delete("/delete", protect, deleteBrand);

export default router;
