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
import getGraphDetails from "../controllers/dashboardController/getGraphDetails.js";
import getNewInventory from "../controllers/dashboardController/getnewInventory.js";
import getDailyExpenseGraph from "../controllers/dashboardController/profitgraphExpensive.js";
import CreateExpensiveDetails from "../controllers/dashboardController/CreateExpensiveDetails.js";
import UpdateExpensiveDetails from "../controllers/dashboardController/UpdateExpensiveDetails.js";
import getAllExpenses from "../controllers/dashboardController/getAllExpensiveDetails.js";
import deleteExpensiveDetail from "../controllers/dashboardController/DeleteExpensiveDetails.js";
import getRecentActivity from "../controllers/dashboardController/getRecentActivity.js";


const router=express.Router()


router.post("/getDashboardDetails/:startDate/:endDate", protect, getDashboardDetails);
router.get("/getTotalRevenue", protect, getTotalRevenue);
router.get("/getRevenueByPeriod", protect, getRevenueByPeriod);
router.get("/getGraphDetails/:startDate/:endDate", protect, getGraphDetails);
router.get("/getTotalCustomer", protect, getTotalCustomer);
router.get("/getCustomerByDate", protect, getCustomerByDate);
router.get("/getProfitByDate", protect, getProfitByDate);
router.get("/getProfit/:period", protect, getProfitData);
router.get("/getNewInventory/:start/:end", protect, getNewInventory);
router.get("/getRecentActivity/:start/:end", protect, getRecentActivity);
router.get("/expenses/daily/:startDate/:endDate", protect, getDailyExpenseGraph);
router.post("/create", protect, CreateExpensiveDetails);
router.put("/updateexpensive/:id", protect, UpdateExpensiveDetails);
router.delete("/deleteExpenses/:id", protect, deleteExpensiveDetail);
router.get("/getall/:start/:end", protect, getAllExpenses);
router.get("/getTopSellingProducts/:startDate/:endDate", protect, getTopSellingProducts);
router.get("/getRecentActivity", protect, getRecentActivity);

export default router;
