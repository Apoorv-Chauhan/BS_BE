import express from "express";
import createBrand from "../controllers/Inventry/Brand/createBrand.js";
import updateBrandById from "../controllers/Inventry/Brand/updateBrand.js";
import protect from "../utils/authMiddleware.js";
import getAllBrands from "../controllers/Inventry/Brand/getBrand.js";
// import uploadBrandImage from "../controllers/Inventry/Brand/brandImage.js";
import deleteBrand from './../controllers/Inventry/Brand/deleteBrand.js';

const router = express.Router();

router.post("/create", protect, createBrand);

router.get("/", protect,getAllBrands);

router.put("/update",protect, updateBrandById);

// Route for deleting a brand
router.delete("/delete", protect,deleteBrand);

export default router;
