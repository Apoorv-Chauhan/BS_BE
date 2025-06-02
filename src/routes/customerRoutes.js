import express from 'express';
import createCustomer from '../controllers/customerController/createCustomer.js';
import getCustomers from '../controllers/customerController/getCustomer.js';
import deleteCustomer from '../controllers/customerController/deleteCustomer.js';
import updateCustomer from '../controllers/customerController/updateCustomer.js';
import getCustomerById from '../controllers/customerController/getCustomerById.js';
import getsaleslist from '../controllers/customerController/getSalesList.js';
import getSalesReturnList from '../controllers/customerController/getSalesReturnList.js';
import customerDuePayment from '../controllers/customerController/customerDuePayment.js';
import getCustomerDue from '../controllers/customerController/getCustomerDue.js';

const router = express.Router();
import protect from "../utils/authMiddleware.js";
import customerDueDashboard from '../controllers/customerController/customerDueDashboard.js';


router.post('/createCustomer',protect, createCustomer);
router.get('/getCustomers',protect, getCustomers);
router.get('/getCustomerById/:id',protect, getCustomerById);
router.put('/updateCustomer/:id', protect,updateCustomer);
router.delete('/deleteCustomer/:id',protect, deleteCustomer);
router.post("/getsaleslist",protect,getsaleslist);
router.post("/getSalesReturnList",protect,getSalesReturnList);
router.post("/customerDuePayment/:customerId", protect, customerDuePayment);
router.get('/getCustomerDue',protect, getCustomerDue);
router.get('/customerDueDashboard',protect, customerDueDashboard);



export default router;