import { Product } from "../../../models/Product.js";

const getUserProducts = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    // Fetch only products created by the authenticated user
    const products = await Product.find({ createdBy: user._id })
      .populate("brand")    // Populate brand data
      .populate("category") // Populate category data
      .populate("units")    // Populate unit data
      .exec();

    if (!products || products.length === 0) {
      return res.status(200).json({ success: false, message: "No products found for this user" });
    }

    res.status(200).json({
      success: true,
      message: "User's products retrieved successfully",
      products,
    });
  } catch (error) {
    console.error("Error fetching user products:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default getUserProducts;
