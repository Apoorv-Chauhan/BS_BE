
import Customer from '../../../models/Customer.js';


const createCustomer = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }

        const { name, phoneNumber, email, city, address } = req.body;

        // Check if a customer with the same phone number already exists
        const existingCustomer = await Customer.findOne({ phoneNumber });
        if (existingCustomer) {
            return res.status(200).json({ success: false, message: "Customer with this phone number already exists" });
        }

        // Create a new customer
        const customer = new Customer({
            name,
            phoneNumber,
            email,
            city,
            address,
            createdBy: user._id, // Ensure customer is linked to the user
        });

        await customer.save();

        res.status(201).json({
            success: true,
            message: "Customer created successfully",
            customer,
        });
    } catch (error) {
        console.error("Error creating customer:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default createCustomer;






