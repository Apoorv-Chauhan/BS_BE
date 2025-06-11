import express from "express";
import protect from "../utils/authMiddleware.js";
import getTotalRevenue from "../controllers/dashboardController/getTotalRevenue.js";
import getRevenueByPeriod from "../controllers/dashboardController/getRevenueByPeriod.js";
import getTotalCustomer from "../controllers/dashboardController/getTotalCustomer.js";
import getCustomerByDate from "../controllers/dashboardController/getCustomerByDate.js";
import getProfitByDate from "../controllers/dashboardController/getProfitByDate.js";
import getProfitData from "../controllers/dashboardController/getProfitData.js";
import getDashboardDetails from "../controllers/dashboardController/dashboardDetails.js";
import getTopSellingProducts from "../controllers/dashboardController/getTopSellingProducts.js";
const router = express.Router();

router.get("/getDashboardDetails", protect, getDashboardDetails);
router.get("/getTotalRevenue", protect, getTotalRevenue);
router.get("/getRevenueByPeriod", protect, getRevenueByPeriod);
router.get("/getTotalCustomer", protect, getTotalCustomer);
router.get("/getCustomerByDate", protect, getCustomerByDate);
router.get("/getProfitByDate", protect, getProfitByDate);
router.get("/getProfit", protect, getProfitData);

router.get("/getTopSellingProducts", protect, getTopSellingProducts);

export default router;
