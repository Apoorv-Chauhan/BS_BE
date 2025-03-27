import Vendor from '../../models/Vendor.js';

const updateVendor = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const { name, phone, gstno, email, billNo, totalSpend, status } = req.body;
        if (!name || !phone || !gstno || !email || !billNo || !totalSpend || !status) {
            return res.status(400).json({ success: false, error: "Please fill all required fields" });
        }

        const id = req.params.id;
        const updatedVendor = await Vendor.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

        if (!updatedVendor) {
            return res.status(404).json({ success: false, error: "Vendor not found" });
        }

        res.status(200).json({
            success: true,
            message: "Vendor updated successfully",
            vendor: updatedVendor,
        });
    } catch (error) {
        console.error("Error updating vendor:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default updateVendor;
