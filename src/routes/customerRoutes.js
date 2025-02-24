import express from 'express';
import { 
    createCustomer, 
    getCustomers, 
    getCustomerById, 
    updateCustomer, 
    deleteCustomer 
} from '../controllers/billingController/customer.js';

const router = express.Router();


router.post('/createCustomer', createCustomer);
router.get('/getCustomers', getCustomers);
router.get('/getCustomerById/:id', getCustomerById);
router.put('/updateCustomer/:id', updateCustomer);
router.delete('/deleteCustomer/:id', deleteCustomer);

export default router;