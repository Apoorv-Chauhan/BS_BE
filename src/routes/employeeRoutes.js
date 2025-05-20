import express from "express";
import { createEmployee} from "../controllers/EmployeeController/createEmployee.js";
import { deleteEmployee } from "../controllers/EmployeeController/deleteEmployee.js";
import  getEmployee from '../controllers/EmployeeController/getEmployee.js';
import  updateEmployee from "../controllers/EmployeeController/updateEmployee.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();
router.post("/createEmployee", protect, createEmployee);
router.delete("/deleteEmployee",protect,deleteEmployee);
router.get("/getEmployee",protect,getEmployee);
router.put("/updateEmployee/:id",protect,updateEmployee);
export default router;
