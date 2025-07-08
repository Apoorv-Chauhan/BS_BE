import express from 'express';
import getsalesrecord from '../controllers/Sales/getsales.js';
import deleteSalse from '../controllers/Sales/deletesales.js';
import salesGraph from '../controllers/Sales/salesGraph.js';
import { authorize } from '../utils/generateStaffData.js';

const router = express.Router();
import protect from "../utils/authMiddleware.js";
import { createSalesReturn } from '../controllers/SalesReturns/salesReturn.js';


//router.get('/getsales',protect, sale);
router.get('/getsalesrecord/:start/:end', protect,authorize("cashier","admin"),getsalesrecord);
router.delete('/deletesales/:id',protect,authorize("admin"),deleteSalse);
router.post("/getSalesReturnByBill",protect,authorize("cashier","admin"), createSalesReturn)
router.get('/salesGraph/:type', protect,authorize("cashier","admin"),salesGraph);


export default router;