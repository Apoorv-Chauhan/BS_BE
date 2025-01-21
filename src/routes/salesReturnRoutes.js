import express from "express";
import { createSalesReturn, searchSalesReturn, getAllSalesReturns , getSalesReturnByProductId} from "../controllers/salesReturnController/salesReturn.js";

const router = express.Router();


router.post("/create", createSalesReturn);
router.get("/search/:query", searchSalesReturn);
router.get("/get/:productId", getSalesReturnByProductId);
router.get("/getall", getAllSalesReturns);

export default router;
