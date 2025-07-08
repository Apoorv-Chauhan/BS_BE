import express from "express";
import { createEmployee} from "../controllers/People/Employees/createEmployee.js";
import { deleteEmployee } from "../controllers/People/Employees/deleteEmployee.js";
import  getEmployee from '../controllers/People/Employees/getEmployee.js';
import  updateEmployee from "../controllers/People/Employees/updateEmployee.js";
import protect from "../utils/authMiddleware.js";
import { authorize } from "../utils/generateStaffData.js";

const router = express.Router();
router.post("/createEmployee", protect,authorize("admin"), createEmployee);
router.delete("/deleteEmployee",protect,authorize("admin"),deleteEmployee);
router.get("/getEmployee",protect,authorize("admin"),getEmployee);
router.put("/updateEmployee/:id",protect,authorize("admin"),updateEmployee);
export default router;
