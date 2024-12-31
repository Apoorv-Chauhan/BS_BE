import express from "express";
import createCategory from "../controllers/Inventry/Category/createCategory.js";
import getCategories from "../controllers/Inventry/Category/getCategory.js";
import updateCategory from "../controllers/Inventry/Category/updateCategory.js";
import deleteCategory from "../controllers/Inventry/Category/deleteCategory.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();

router.post("/create",protect, createCategory);
router.get("/", getCategories);
router.put("/update",protect, updateCategory);
router.delete("/remove",protect, deleteCategory);

export default router;
