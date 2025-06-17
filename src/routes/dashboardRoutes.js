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
import getRevenueGraph from "../controllers/dashboardController/getRevenueGraph.js";
import getNewInventory from "../controllers/dashboardController/getnewInventory.js";
import getRecentActivity from "../controllers/dashboardController/getRecentActivity.js";

const router=express.Router()


router.post("/getDashboardDetails/:date", protect, getDashboardDetails);
router.get("/getTotalRevenue", protect, getTotalRevenue);
router.get("/getRevenueByPeriod", protect, getRevenueByPeriod);
router.get("/getRevenueGraph/:startDate/:endDate", protect, getRevenueGraph);
router.get("/getTotalCustomer", protect, getTotalCustomer);
router.get("/getCustomerByDate", protect, getCustomerByDate);
router.get("/getProfitByDate", protect, getProfitByDate);
router.get("/getProfit", protect, getProfitData);
router.get("/getNewInventory", protect, getNewInventory);
router.get("/getRecentActivity/:date", protect, getRecentActivity);


router.get("/getTopSellingProducts", protect, getTopSellingProducts);

export default router;
