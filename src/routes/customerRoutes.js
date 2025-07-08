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
import { authorize } from '../utils/generateStaffData.js';

const router = express.Router();
import protect from "../utils/authMiddleware.js";
import customerDueDashboard from '../controllers/People/Customers/customerDueDashboard.js';


router.post('/createCustomer',protect,authorize("cashier","admin"), createCustomer);
router.get('/getCustomers',protect,authorize("cashier","admin"), getCustomers);
router.get('/getCustomerById/:id',protect,authorize("cashier","admin"), getCustomerById);
router.put('/updateCustomer/:id', protect,authorize("cashier","admin"),updateCustomer);
router.delete('/deleteCustomer/:id',protect,authorize("admin"), deleteCustomer);
router.post("/getsaleslist",protect,authorize("cashier","admin"),getsaleslist);
router.post("/getSalesReturnList",protect,authorize("cashier","admin"),getSalesReturnList);
router.post("/customerDuePayment", protect,authorize("cashier","admin"), customerDuePayment);
router.get('/getCustomerDue/:customerId',protect,authorize("cashier","admin"), getCustomerDue);
router.get('/customerDueDashboard',protect,authorize("admin"), customerDueDashboard);


export default router;