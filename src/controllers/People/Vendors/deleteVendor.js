import Vendor from '../../../models/Vendor.js';

const deleteVendor = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const deletedVendor = await Vendor.findByIdAndDelete(req.params.id);
        if (!deletedVendor) {
            return res.status(200).json({ success: false, error: "Vendor not found" });
        }

        res.status(200).json({
            success: true,
            message: "Vendor deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting vendor:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default deleteVendor;
