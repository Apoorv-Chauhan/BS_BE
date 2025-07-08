import express from 'express'
import deleteVendor from '../controllers/People/Vendors/deleteVendor.js';
import createVendor from '../controllers/People/Vendors/createVendor.js';
import getAllVendors from '../controllers/People/Vendors/getAllVendors.js';
import getVendorById from '../controllers/People/Vendors/getVendorById.js';
import updateVendor from '../controllers/People/Vendors/updateVendor.js';
import protect from "../utils/authMiddleware.js";
import purchaseList from '../controllers/People/Vendors/purchaseList.js';
import purchaseReturnList from '../controllers/People/Vendors/purchaseReturnList.js';
import vendorDuePayment from '../controllers/People/Vendors/vendorDuePayment.js';
import getVendorDue from '../controllers/People/Vendors/getVendorDue.js';
import vendorDueDashboard from '../controllers/People/Vendors/vendorDueDashboard.js';
import { authorize } from '../utils/generateStaffData.js';

const vendorRoute = express.Router();

vendorRoute.post("/createVendor", protect,authorize("stock keeper","admin"),createVendor)
vendorRoute.get("/getVendors", protect,authorize("stock keeper","admin"),getAllVendors)
vendorRoute.put("/updateVendor/:id", protect,authorize("stock keeper","admin"),updateVendor)
vendorRoute.get("/getVendor/:id",protect,authorize("stock keeper","admin"), getVendorById)
vendorRoute.delete("/deleteVendor/:id",protect,authorize("admin"), deleteVendor)
vendorRoute.get("/purchaseList",protect,authorize("stock keeper","admin"), purchaseList)
vendorRoute.get("/purchaseReturnList",protect,authorize("stock keeper","admin"), purchaseReturnList)
vendorRoute.post("/vendorDue", protect,authorize("stock keeper","admin"), vendorDuePayment)
vendorRoute.get("/getVendorDue/:vendorId", protect,authorize("stock keeper","admin"),getVendorDue);
vendorRoute.get("/vendorDueDashboard", protect,authorize("stock keeper","admin"), vendorDueDashboard);

export default vendorRoute