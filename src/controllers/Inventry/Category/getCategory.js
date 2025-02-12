import { Category } from "../../../models/Product.js";

const getUserCategories = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    // Fetch only categories created by the authenticated user
    const categories = await Category.find({ createdBy: user._id });

    if (!categories || categories.length === 0) {
      return res.status(404).json({ success: false, message: "No categories found for this user" });
    }

    res.status(200).json({
      success: true,
      message: "User's categories retrieved successfully",
      categories,
    });
  } catch (error) {
    console.error("Error fetching user categories:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default getUserCategories;
