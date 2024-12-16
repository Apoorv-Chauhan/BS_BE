import { Category } from "../../../models/Product.js";
import User from "../../../models/User.js";

const updateCategory = async (req, res) => {
  try {
    const { category_name, category_code, company_name } = req.body;
    const { category_id } = req.params;

    if (!company_name && !category_name && !category_code) {
      return res.status(400).json({
        error:
          "At least one of the following is required: company name, category name, or category code.",
      });
    }

    const category = await Category.findById(category_id);
    if (!category) {
      return res.status(404).json({ error: "Category not found." });
    }

    if (company_name) {
      const company = await User.findOne({ companyName: company_name });
      if (!company) {
        return res.status(404).json({ error: "Company not found." });
      }
      category.company = company._id;
    }

    if (category_name) {
      category.category_name = category_name;
    }

    if (category_code) {
      category.category_code = category_code;
    }

    await category.save();

    res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default updateCategory;
