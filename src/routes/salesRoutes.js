import express from 'express';
import sale from '../controllers/salesController/getsales.js';
const router = express.Router();
import protect from "../utils/authMiddleware.js";


router.get('/getsales',protect, sale);

export default router;