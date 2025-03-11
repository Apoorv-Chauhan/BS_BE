import express from 'express'
import { createVendor, deleteVendor, getAllVendors, getVendorById, updateVendor } from '../controllers/vendorController/vendor.js';

const vendorRoute = express.Router();

vendorRoute.post("/createVendor", createVendor)
vendorRoute.get("/getVendors", getAllVendors)
vendorRoute.put("/updateVendor/:id", updateVendor)
vendorRoute.get("/getVendor/:id", getVendorById)
vendorRoute.delete("/deleteVendor/:id", deleteVendor)

export default vendorRoute