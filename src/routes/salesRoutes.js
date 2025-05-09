import express from 'express';
import getsalesrecord from '../controllers/salesController/getsales.js';
import deleteSalse from '../controllers/salesController/deletesales.js';
const router = express.Router();
import protect from "../utils/authMiddleware.js";


//router.get('/getsales',protect, sale);
router.post('/getsalesrecord', protect,getsalesrecord);
router.delete('/deletesales/:id',protect,deleteSalse);

export default router;