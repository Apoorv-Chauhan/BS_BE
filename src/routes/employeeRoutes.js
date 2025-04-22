import express from "express";
import { createEmployee} from "../controllers/EmployeeController/createEmployee.js";
import { deleteEmployee } from "../controllers/EmployeeController/deleteEmployee.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();
router.post("/createEmployee", protect, createEmployee);
router.post("/deleteEmployee",protect,deleteEmployee);

export default router;
