import express from 'express'
import deleteVendor from '../controllers/vendorController/deleteVendor.js';
import createVendor from '../controllers/vendorController/createVendor.js';
import getAllVendors from '../controllers/vendorController/getAllVendors.js';
import getVendorById from '../controllers/vendorController/getVendorById.js';
import updateVendor from '../controllers/vendorController/updateVendor.js';
import protect from "../utils/authMiddleware.js";

const vendorRoute = express.Router();

vendorRoute.post("/createVendor", protect,createVendor)
vendorRoute.get("/getVendors", protect,getAllVendors)
vendorRoute.put("/updateVendor/:id", protect,updateVendor)
vendorRoute.get("/getVendor/:id",protect, getVendorById)
vendorRoute.delete("/deleteVendor/:id",protect, deleteVendor)

export default vendorRoute