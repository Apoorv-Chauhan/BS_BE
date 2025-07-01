import {Product} from "../../../models/Product.js";
import QuantityManagement from "../../../models/Quantity.js";

const getAllProductQty = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const quantities = await QuantityManagement.find(
            { createdBy: user._id },
            '_id name items totalqty totalitem createdBy type createdAt updatedAt'
        );

        if (!quantities.length) {
            return res.status(200).json({ success: false, message: "No quantity records found for this user" });
        }

        res.status(200).json({
            success: true,
            message: "Quantity records retrieved successfully",
            quantities,
        });
    } catch (error) {
        console.error("Error retrieving quantity records:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default getAllProductQty;
