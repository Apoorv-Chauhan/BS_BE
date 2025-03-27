import express from 'express';
import createCustomer from '../controllers/customerController/createCustomer.js';
import getCustomers from '../controllers/customerController/getCustomer.js';
import deleteCustomer from '../controllers/customerController/deleteCustomer.js';
import updateCustomer from '../controllers/customerController/updateCustomer.js';
import getCustomerById from '../controllers/customerController/getCustomerById.js';
const router = express.Router();
import protect from "../utils/authMiddleware.js";


router.post('/createCustomer',protect, createCustomer);
router.get('/getCustomers',protect, getCustomers);
router.get('/getCustomerById/:id',protect, getCustomerById);
router.put('/updateCustomer/:id', protect,updateCustomer);
router.delete('/deleteCustomer/:id',protect, deleteCustomer);

export default router;