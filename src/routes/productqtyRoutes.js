import express from "express";
import getAllProductQty from "../controllers/Products/quantitymanagementController/getAllproductqty.js";
import protect from "../utils/authMiddleware.js";
import { authorize } from "../utils/generateStaffData.js";


const productqtyRoute = express.Router();

productqtyRoute.get("/ProductQty", protect,authorize("stock keeper","admin"), getAllProductQty)

export default productqtyRoute;