import Bill from '../../models/Bill.js';

// Get all customers
const getSales = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const billdata = await Bill.find({ company_id: user._id });

        if (!billdata.length) {
            return res.status(404).json({ success: false, error: "No Bill found for this user" });
        }

        res.status(200).json({
            success: true,
            message: "Bill retrieved successfully",
            billdata,
        });
    } catch (error) {
        console.error("Error retrieving Bill:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default getSales;