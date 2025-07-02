import User from '../../../models/User.js';
import Vendor from '../../../models/Vendor.js';

const createVendor = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const { name, phone, gstno, email, city, address } = req.body;
        if (!phone) {
            return res.send(400).json({ sucess: false, msg: "Phone number is required" })
        }

        const vendorCheck = await User.findOne({ phoneNumber: phone });
        //If user is avaliable in db only the userId will present in Vendor Id
        let vendoruserId ="-";
        if(vendorCheck) {
            vendoruserId =vendorCheck._id;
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
          vendorUserID: vendoruserId,
            createdBy: user._id, 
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
