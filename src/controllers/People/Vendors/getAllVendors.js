import Vendor from '../../../models/Vendor.js';

const getAllVendors = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const vendors = await Vendor.find({ createdBy: user._id });
        if (!vendors.length) {
            return res.status(200).json({ success: false, message: "No vendors found for this user" });
        }

        res.status(200).json({
            success: true,
            message: "Vendors retrieved successfully",
            vendors,
        });
    } catch (error) {
        console.error("Error retrieving vendors:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default getAllVendors;
