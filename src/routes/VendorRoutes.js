import express from 'express'
import deleteVendor from '../controllers/vendorController/deleteVendor.js';
import createVendor from '../controllers/vendorController/createVendor.js';
import getAllVendors from '../controllers/vendorController/getAllVendors.js';
import getVendorById from '../controllers/vendorController/getVendorById.js';
import updateVendor from '../controllers/vendorController/updateVendor.js';
import protect from "../utils/authMiddleware.js";
import purchaseList from '../controllers/vendorController/purchaseList.js';
import purchaseReturnList from '../controllers/vendorController/purchaseReturnList.js';
import vendorDuePayment from '../controllers/vendorController/vendorDuePayment.js';
import getVendorDue from '../controllers/vendorController/getVendorDue.js';
import vendorDueDashboard from '../controllers/vendorController/vendorDueDashboard.js';

const vendorRoute = express.Router();

vendorRoute.post("/createVendor", protect,createVendor)
vendorRoute.get("/getVendors", protect,getAllVendors)
vendorRoute.put("/updateVendor/:id", protect,updateVendor)
vendorRoute.get("/getVendor/:id",protect, getVendorById)
vendorRoute.delete("/deleteVendor/:id",protect, deleteVendor)
vendorRoute.get("/purchaseList",protect, purchaseList)
vendorRoute.get("/purchaseReturnList",protect, purchaseReturnList)
vendorRoute.post("/vendorDue", protect, vendorDuePayment)
vendorRoute.get("/getVendorDue/:vendorId", protect,getVendorDue);
vendorRoute.get("/vendorDueDashboard", protect, vendorDueDashboard);

export default vendorRoute