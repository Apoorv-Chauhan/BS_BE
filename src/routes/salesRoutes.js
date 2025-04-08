import express from 'express';
import getsalesrecord from '../controllers/salesController/getsales.js';
const router = express.Router();
import protect from "../utils/authMiddleware.js";


//router.get('/getsales',protect, sale);
router.post('/getsalesrecord', protect,getsalesrecord);

export default router;