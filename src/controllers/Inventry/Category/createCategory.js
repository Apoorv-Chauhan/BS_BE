import User from "../../../models/User.js";
import { Category } from "../../../models/Product.js";

const createCategory = async (req, res) => {
  try {
    const { company_name, category_name, category_code } = req.body;

    // Validate input
    if (!company_name || !category_name || !category_code) {
      return res.status(400).json({
        error: "Company name, category name, and category code are required.",
      });
    }

    // Check if the company exists in the User collection
    const companyExists = await User.findOne({ companyName: company_name });
    if (!companyExists) {
      return res.status(404).json({ error: "Company not found." });
    }

    // Create a new category with company_name instead of company ID
    const category = new Category({
      category_name,
      category_code,
      company_name, // Save the name directly
    });

    await category.save();

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default createCategory;
