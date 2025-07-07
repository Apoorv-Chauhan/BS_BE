import express from "express";
import protect from "../utils/authMiddleware.js";
import getTotalRevenue from "../controllers/Dashboard/getTotalRevenue.js";
import getRevenueByPeriod from "../controllers/Dashboard/getRevenueByPeriod.js";
import getTotalCustomer from "../controllers/Dashboard/getTotalCustomer.js";
import getCustomerByDate from "../controllers/Dashboard/getCustomerByDate.js";
import getProfitByDate from "../controllers/Dashboard/getProfitByDate.js";
import getProfitData from "../controllers/Dashboard/getProfitData.js";
import getDashboardDetails from "../controllers/Dashboard/dashboardDetails.js";
import getTopSellingProducts from "../controllers/Dashboard/getTopSellingProducts.js";
import getGraphDetails from "../controllers/Dashboard/getGraphDetails.js";
import { getNewInventory, deleteInventory, editInventory }from "../controllers/Dashboard/getNewInventory.js";
import getDailyExpenseGraph from "../controllers/Dashboard/profitgraphExpensive.js";
import CreateExpensiveDetails from "../controllers/Dashboard/CreateExpensiveDetails.js";
import UpdateExpensiveDetails from "../controllers/Dashboard/UpdateExpensiveDetails.js";
import getAllExpenses from "../controllers/Dashboard/getAllExpensiveDetails.js";
import deleteExpensiveDetail from "../controllers/Dashboard/DeleteExpensiveDetails.js";
import getRecentActivity from "../controllers/Dashboard/getRecentActivity.js";
import { authorize } from "../utils/generateStaffData.js";


const router=express.Router()


router.post("/getDashboardDetails/:startDate/:endDate", protect,authorize("admin"), getDashboardDetails);
router.get("/getTotalRevenue", protect, getTotalRevenue);
router.get("/getRevenueByPeriod", protect, getRevenueByPeriod);
router.get("/getGraphDetails/:startDate/:endDate", protect,authorize("admin"), getGraphDetails);
router.get("/getTotalCustomer", protect, getTotalCustomer);
router.get("/getCustomerByDate", protect, getCustomerByDate);
router.get("/getProfitByDate", protect, getProfitByDate);
router.get("/getProfit/:period", protect, getProfitData);
router.get("/getNewInventory/:start/:end", protect,authorize("admin"), getNewInventory);
router.delete("/deleteInventory/:id", protect,authorize("admin"), deleteInventory);
router.put("/editInventory/:billId", protect,authorize("admin"), editInventory);
router.get("/getRecentActivity/:start/:end", protect,authorize("admin"), getRecentActivity);
router.get("/expenses/daily/:startDate/:endDate", protect,authorize("admin"), getDailyExpenseGraph);
router.post("/create", protect,authorize("admin"), CreateExpensiveDetails);
router.put("/updateexpensive/:id", protect,authorize("admin"), UpdateExpensiveDetails);
router.delete("/deleteExpenses/:id", protect,authorize("admin"), deleteExpensiveDetail);
router.get("/getall/:start/:end", protect,authorize("admin"), getAllExpenses);
router.get("/getTopSellingProducts/:startDate/:endDate", protect,authorize("admin"), getTopSellingProducts);
router.get("/getRecentActivity", protect,authorize("admin"), getRecentActivity);

export default router;
