import { Category } from "../../../models/Product.js";

const getAllCategories = async (req, res) => {
  try {
    // Fetch all categories from the database
    const categories = await Category.find();

    if (!categories || categories.length === 0) {
      return res.status(404).json({ success: false, message: "No categories found" });
    }

    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default getAllCategories;
