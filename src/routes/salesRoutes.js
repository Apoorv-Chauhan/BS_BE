import express from 'express';
import getsalesrecord from '../controllers/salesController/getsales.js';
import deleteSalse from '../controllers/salesController/deletesales.js';
const router = express.Router();
import protect from "../utils/authMiddleware.js";
import { createSalesReturn } from '../controllers/salesReturnController/salesReturn.js';


//router.get('/getsales',protect, sale);
router.get('/getsalesrecord/:start/:end', protect,getsalesrecord);
router.delete('/deletesales/:id',protect,deleteSalse);
router.post("/getSalesReturnByBill",protect, createSalesReturn)

export default router;