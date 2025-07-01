import Vendor from '../../../models/Vendor.js';

const getVendorById = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const vendor = await Vendor.findById(req.params.id);
        if (!vendor) {
            return res.status(200).json({ success: false, messagge: "Vendor not found" });
        }

        res.status(200).json({
            success: true,
            message: "Vendor retrieved successfully",
            vendor,
        });
    } catch (error) {
        console.error("Error retrieving vendor by ID:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default getVendorById;
