import express from "express";
import createCategory from "../controllers/Inventry/Category/createCategory.js";
import getCategories from "../controllers/Inventry/Category/getCategory.js";
import updateCategory from "../controllers/Inventry/Category/updateCategory.js";
import deleteCategory from "../controllers/Inventry/Category/deleteCategory.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";

const router = express.Router();
const upload = multer();

router.post("/create", protect, upload.single("categoryImage"), createCategory);
router.get("/", protect, getCategories);
router.put("/update/:category_id", protect, upload.single("categoryImage"), updateCategory);
router.delete("/delete/:category_id", protect, deleteCategory);

export default router;
