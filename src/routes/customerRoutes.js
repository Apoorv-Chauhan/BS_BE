import express from 'express';
import createCustomer from '../controllers/People/Customers/createCustomer.js';
import getCustomers from '../controllers/People/Customers/getCustomer.js';
import deleteCustomer from '../controllers/People/Customers/deleteCustomer.js';
import updateCustomer from '../controllers/People/Customers/updateCustomer.js';
import getCustomerById from '../controllers/People/Customers/getCustomerById.js';
import getsaleslist from '../controllers/People/Customers/getSalesList.js';
import getSalesReturnList from '../controllers/People/Customers/getSalesReturnList.js';
import customerDuePayment from '../controllers/People/Customers/customerDuePayment.js';
import getCustomerDue from '../controllers/People/Customers/getCustomerDue.js';

const router = express.Router();
import protect from "../utils/authMiddleware.js";
import customerDueDashboard from '../controllers/People/Customers/customerDueDashboard.js';


router.post('/createCustomer',protect, createCustomer);
router.get('/getCustomers',protect, getCustomers);
router.get('/getCustomerById/:id',protect, getCustomerById);
router.put('/updateCustomer/:id', protect,updateCustomer);
router.delete('/deleteCustomer/:id',protect, deleteCustomer);
router.post("/getsaleslist",protect,getsaleslist);
router.post("/getSalesReturnList",protect,getSalesReturnList);
router.post("/customerDuePayment", protect, customerDuePayment);
router.get('/getCustomerDue/:customerId',protect, getCustomerDue);
router.get('/customerDueDashboard',protect, customerDueDashboard);


export default router;