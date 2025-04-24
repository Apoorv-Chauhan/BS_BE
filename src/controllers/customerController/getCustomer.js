import Customer from '../../models/Customer.js';

// Get all customers
const getCustomers = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }

        const customers = await Customer.find({ createdBy: user._id });

        if (!customers.length) {
            return res.status(200).json({ success: false, message: "No customers found for this user" });
        }

        res.status(200).json({
            success: true,
            message: "Customers retrieved successfully",
            customers,
        });
    } catch (error) {
        console.error("Error retrieving customers:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default getCustomers;