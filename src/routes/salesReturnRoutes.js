import express from "express";
import { createSalesReturn, searchSalesReturn, getAllSalesReturns , getSalesReturnByProductId,} from "../controllers/SalesReturns/salesReturn.js";
import { authorize } from "../utils/generateStaffData.js";


import deletesalesreturn from "../controllers/SalesReturns/deletesalesreturn.js";
const router = express.Router();
import protect from "../utils/authMiddleware.js";


router.post("/create", createSalesReturn);
router.get("/search/:query", searchSalesReturn);
router.get("/get/:productId", getSalesReturnByProductId);
router.get("/getall", getAllSalesReturns);
router.delete("/deletesalesreturn/:id",protect,authorize("admin"),deletesalesreturn);


export default router;
