import User from "../../../models/User.js";
import { Category } from "../../../models/Product.js";
const getCategories = async (req, res) => {
  try {
    const { companyName } = req.body;

    if (!companyName) {
      return res.status(400).json({ error: "Company name is required." });
    }

    const company = await User.findOne({ companyName });
    if (!company) {
      return res.status(404).json({ error: "Company not found." });
    }

    const categories = await Category.find({
      company_name: company.companyName,
    });

    if (categories.length === 0) {
      return res
        .status(404)
        .json({ error: "No categories found for the company." });
    }

    res.status(200).json(categories);
  } catch (error) {
    console.error("Error retrieving categories:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default getCategories;
