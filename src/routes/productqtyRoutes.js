import express from "express";
import getAllProductQty from "../controllers/Products/quantitymanagementController/getAllproductqty.js";
import protect from "../utils/authMiddleware.js";


const productqtyRoute = express.Router();

productqtyRoute.get("/ProductQty", protect, getAllProductQty)

export default productqtyRoute;