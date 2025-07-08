import express from "express";
import createCategory from "../controllers/Inventory/Category/createCategory.js";
import getCategories from "../controllers/Inventory/Category/getCategory.js";
import updateCategory from "../controllers/Inventory/Category/updateCategory.js";
import deleteCategory from "../controllers/Inventory/Category/deleteCategory.js";
import protect from "../utils/authMiddleware.js";
import multer from "multer";
import { authorize } from "../utils/generateStaffData.js";

const router = express.Router();
const upload = multer();

router.post("/create", protect,authorize("stock keeper","admin"), upload.single("categoryImage"), createCategory);
router.get("/", protect, authorize("stock keeper", "admin"), getCategories);
router.put("/update/:category_id", protect,authorize("stock keeper","admin"), upload.single("categoryImage"), updateCategory);
router.delete("/delete/:category_id", protect,authorize("admin"), deleteCategory);

export default router;
