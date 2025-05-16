import User from '../../models/User.js';
import Vendor from '../../models/Vendor.js';

const createVendor = async (req, res) => {
    try {
        const { name, phone, gstno, email, city, address } = req.body;
        if (!phone) {
            return res.send(400).json({ sucess: false, msg: "Phone number is required" })
        }

        const user = await User.findOne({ phone })
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User with this phone number not found" });
        }


        // Check if a vendor with the same phone number already exists
        const existingVendor = await Vendor.findOne({ phone });
        if (existingVendor) {
            return res.status(200).json({ success: false, message: "Vendor with this phone number already exists" });
        }

        // Create a new vendor
        const vendor = new Vendor({
            name,
            phone,
            gstno,
            email,
            city,
            address,
            userDetails: {
                _id: user._id,
                name: user.name,
                phone: user.phone,
                email: user.email
            },
            createdBy: user._id, // Ensure vendor is linked to the user
        });

        await vendor.save();

        res.status(201).json({
            success: true,
            message: "Vendor created successfully",
            vendor,
        });
    } catch (error) {
        console.error("Error creating vendor:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default createVendor;
