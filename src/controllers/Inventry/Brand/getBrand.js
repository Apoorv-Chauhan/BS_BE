import { Brand } from "../../../models/Product.js";

const getAllBrands = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const brands = await Brand.find();

    if (brands.length === 0) {
      return res.status(404).json({ success: false, error: "No brands found" });
    }

    res.status(200).json({
      success: true,
      message: "Brands retrieved successfully",
      brands,
    });
  } catch (error) {
    console.error("Error retrieving brands:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default getAllBrands;
