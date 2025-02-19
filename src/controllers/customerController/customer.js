
import Customer from './../../models/Customer.js';


export const createCustomer = async (req, res) => {
    try {
      const { name, phoneNumber, email, city, gstNo, address } = req.body;

      // Check if gstNo is null or undefined and set it to 'Not Available' or an appropriate value
      const validGstNo = gstNo ? gstNo : 'Not Available';

      const existingCustomer = await Customer.findOne({ phoneNumber });
      if (existingCustomer) return res.status(400).json({ message: 'Customer with this phone number already exists' });

      const customer = new Customer({
        name,
        phoneNumber,
        email,
        city,
        gstNo: validGstNo, 
        address,
      });

      await customer.save();

      res.status(201).json({ message: 'Customer created successfully', customer });
    } catch (error) {
      res.status(500).json({ message: 'Server Error', error: error.message });
    }
  };


// Get all customers
export const getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find();
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Get customer by ID
export const getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ message: 'Customer not found' });

        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Update customer
export const updateCustomer = async (req, res) => {
    try {
        const updatedCustomer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedCustomer) return res.status(404).json({ message: 'Customer not found' });

        res.status(200).json({ message: 'Customer updated successfully', updatedCustomer });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Delete customer
export const deleteCustomer = async (req, res) => {
    try {
        const deletedCustomer = await Customer.findByIdAndDelete(req.params.id);
        if (!deletedCustomer) return res.status(404).json({ message: 'Customer not found' });

        res.status(200).json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};