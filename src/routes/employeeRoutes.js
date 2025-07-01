import express from "express";
import { createEmployee} from "../controllers/People/Employees/createEmployee.js";
import { deleteEmployee } from "../controllers/People/Employees/deleteEmployee.js";
import  getEmployee from '../controllers/People/Employees/getEmployee.js';
import  updateEmployee from "../controllers/People/Employees/updateEmployee.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();
router.post("/createEmployee", protect, createEmployee);
router.delete("/deleteEmployee",protect,deleteEmployee);
router.get("/getEmployee",protect,getEmployee);
router.put("/updateEmployee/:id",protect,updateEmployee);
export default router;
