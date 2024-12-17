import User from "../../../models/User.js";
import { Brand } from "../../../models/Product.js";

const deleteBrandById = async (req, res) => {
  try {
    const { id } = req.params;
    const { companyName } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Brand ID is required." });
    }

    if (!companyName) {
      return res.status(400).json({ error: "Company name is required." });
    }

    const companyExists = await User.findOne({ companyName: companyName });
    if (!companyExists) {
      return res.status(404).json({ error: "Company not found." });
    }

    const brand = await Brand.findById(id);
    if (!brand) {
      return res.status(404).json({ error: "Brand not found." });
    }

    if (brand.company_name !== companyName) {
      return res.status(400).json({
        error: "Brand does not belong to the specified company.",
      });
    }

    await Brand.deleteOne({ _id: id });

    res.status(200).json({
      message: "Brand deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting brand:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Invalid input data." });
    } else if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid ID format." });
    }

    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default deleteBrandById;
