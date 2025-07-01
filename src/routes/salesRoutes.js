import express from 'express';
import getsalesrecord from '../controllers/Sales/getsales.js';
import deleteSalse from '../controllers/Sales/deletesales.js';
import salesGraph from '../controllers/Sales/salesGraph.js';

const router = express.Router();
import protect from "../utils/authMiddleware.js";
import { createSalesReturn } from '../controllers/SalesReturns/salesReturn.js';


//router.get('/getsales',protect, sale);
router.get('/getsalesrecord/:start/:end', protect,getsalesrecord);
router.delete('/deletesales/:id',protect,deleteSalse);
router.post("/getSalesReturnByBill",protect, createSalesReturn)
router.get('/salesGraph/:type', protect,salesGraph);


export default router;