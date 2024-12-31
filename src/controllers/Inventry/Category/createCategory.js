import { Category } from "../../../models/Product.js";
const createCategory = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Not Authorized, User Not Found" });
    }

    const { category_name, category_code } = req.body;

    if (!category_name || !category_code) {
      return res.status(400).json({ error: "Category name and code are required" });
    }

    const existingCategory = await Category.findOne({ category_code });
    if (existingCategory) {
      return res.status(400).json({ error: "Category code must be unique" });
    }

    const category = new Category({
      category_name,
      category_code,
      company_name: user.companyName, 
    });

    await category.save();

    res.status(201).json({ message: "Category created successfully", category });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ error: "Server Error" });
  }
};

export default createCategory