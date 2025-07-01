
import Customer from '../../../models/Customer.js';

// Get customer by ID
const getCustomerById = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }

        // Ensure the customer belongs to the authenticated user
        const customer = await Customer.findOne({ _id: req.params.id, createdBy: user._id });

        if (!customer) {
            return res.status(202).json({ success: false, message: "Customer not found or unauthorized" });
        }

        res.status(200).json({
            success: true,
            message: "Customer retrieved successfully",
            customer,
        });
    } catch (error) {
        console.error("Error retrieving customer:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default getCustomerById;