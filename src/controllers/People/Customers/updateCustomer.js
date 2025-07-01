import Customer from '../../../models/Customer.js';

// Update customer
const updateCustomer = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const updatedCustomer = await Customer.findOneAndUpdate(
            { _id: req.params.id, createdBy: user._id }, // Ensure user can update only their customers
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedCustomer) {
            return res.status(200).json({ success: false, error: "Customer not found or unauthorized" });
        }

        res.status(200).json({
            success: true,
            message: "Customer updated successfully",
            customer: updatedCustomer,
        });
    } catch (error) {
        console.error("Error updating customer:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default updateCustomer;