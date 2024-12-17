import express from "express";
import createBrand from "../controllers/Inventry/Brand/createBrand.js";
import {
  getAllBrands,
  getBrandById,
} from "../controllers/Inventry/Brand/getBrand.js";
import updateBrandById from "../controllers/Inventry/Brand/updateBrand.js";
import deleteBrandById from "../controllers/Inventry/Brand/deleteBrand.js";
import uploadBrandImage from "../controllers/Inventry/Brand/brandImage.js";

const router = express.Router();

router.post("/create", uploadBrandImage, createBrand);

router.get("/", getAllBrands);

router.get("/:id", getBrandById);

router.put("/:id", updateBrandById);

// Route for deleting a brand
router.delete("/:id", deleteBrandById);

export default router;
