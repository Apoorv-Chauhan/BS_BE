import { Category } from "../../../models/Product.js";

const deleteCategory = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { category_code } = req.body;

    if (!category_code) {
      return res.status(400).json({ success: false, error: "Category code is required to delete the category" });
    }

    const category = await Category.findOne({ category_code });

    if (!category) {
      return res.status(404).json({ success: false, error: "Category not found" });
    }

    // Ensure the category was created by the logged-in user
    if (category.createdBy.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, error: "Not Authorized to delete this category" });
    }

    await Category.deleteOne({ category_code });

    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default deleteCategory;
