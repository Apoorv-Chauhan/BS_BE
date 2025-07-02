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