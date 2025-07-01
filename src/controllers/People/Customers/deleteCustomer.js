import Customer from '../../../models/Customer.js';


// Delete customer
const deleteCustomer = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }

        const deletedCustomer = await Customer.findOneAndDelete({
            _id: req.params.id,
            createdBy: user._id, // Ensure user can delete only their customers
        });

        if (!deletedCustomer) {
            return res.status(200).json({ success: false, message: "Customer not found or unauthorized" });
        }

        res.status(200).json({
            success: true,
            message: "Customer deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting customer:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default deleteCustomer;