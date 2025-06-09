import express from "express";
import { createSalesReturn, searchSalesReturn, getAllSalesReturns , getSalesReturnByProductId,} from "../controllers/salesReturnController/salesReturn.js";


import deletesalesreturn from "../controllers/salesReturnController/deletesalesreturn.js";
const router = express.Router();
import protect from "../utils/authMiddleware.js";


router.post("/create", createSalesReturn);
router.get("/search/:query", searchSalesReturn);
router.get("/get/:productId", getSalesReturnByProductId);
router.get("/getall", getAllSalesReturns);
router.delete("/deletesalesreturn/:id",protect,deletesalesreturn);


export default router;
