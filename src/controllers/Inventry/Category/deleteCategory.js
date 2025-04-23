import { Category } from "../../../models/Product.js";

const deleteCategory = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { category_id } = req.params; // Extract category ID from params

    if (!category_id) {
      return res.status(200).json({ success: false, message: "Category ID is required to delete the category" });
    }

    const category = await Category.findById(category_id);

    if (!category) {
      return res.status(200).json({ success: false, message: "Category not found" });
    }

    // Ensure the category was created by the logged-in user
    if (category.createdBy.toString() !== user._id.toString()) {
      return res.status(200).json({ success: false, message: "Not Authorized to delete this category" });
    }

    await Category.findByIdAndDelete(category_id);

    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default deleteCategory;
