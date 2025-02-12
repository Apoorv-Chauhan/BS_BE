import { Brand } from "../../../models/Product.js";

const getUserBrands = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const brands = await Brand.find({ createdBy: user._id });

    if (brands.length === 0) {
      return res.status(404).json({ success: false, error: "No brands found for this user" });
    }

    res.status(200).json({
      success: true,
      message: "User's brands retrieved successfully",
      brands,
    });
  } catch (error) {
    console.error("Error retrieving user brands:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default getUserBrands;
