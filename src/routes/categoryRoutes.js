import express from "express";
import createCategory from "../controllers/Inventry/Category/createCategory.js";
import getCategories from "../controllers/Inventry/Category/getCategory.js";
import updateCategory from "../controllers/Inventry/Category/updateCategory.js";
import deleteCategory from "../controllers/Inventry/Category/deleteCategory.js";

const router = express.Router();

router.post("/create", createCategory);
router.get("/getall", getCategories);
router.put("/categories/:category_id", updateCategory);
router.delete("/categories/:category_id", deleteCategory);

export default router;
