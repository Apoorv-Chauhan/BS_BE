import { Category } from "../../../models/Product.js";

const updateCategory = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Not Authorized, User Not Found" });
    }

    const { current_category_code, new_category_name, new_category_code } = req.body;

    if (!current_category_code) {
      return res.status(400).json({ error: "Current category code is required to locate the category" });
    }

    const category = await Category.findOne({ category_code: current_category_code });

    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    if (category.company_name !== user.companyName) {
      return res.status(403).json({ error: "Not Authorized to update this category" });
    }

    if (new_category_code && new_category_code !== current_category_code) {
      const existingCategory = await Category.findOne({ category_code: new_category_code });
      if (existingCategory) {
        return res.status(400).json({ error: "New category code is already in use" });
      }
      category.category_code = new_category_code;
    }

    if (new_category_name) category.category_name = new_category_name;

    await category.save();

    res.status(200).json({ message: "Category updated successfully", category });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ error: "Server Error" });
  }
};

export default updateCategory
