import { Category } from "../../../models/Product.js";
import User from "../../../models/User.js";

const deleteCategory = async (req, res) => {
  try {
    const { category_id } = req.params;
    const { company_name } = req.body;

    if (!company_name) {
      return res.status(400).json({ error: "Company name is required." });
    }

    const company = await User.findOne({ companyName: company_name });

    if (!company) {
      return res.status(404).json({ error: "Company not found." });
    }

    const category = await Category.findOne({
      _id: category_id,
      company: company._id,
    });

    await Category.deleteOne({ _id: category_id });

    res.status(200).json({ message: "Category deleted successfully." });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default deleteCategory;
