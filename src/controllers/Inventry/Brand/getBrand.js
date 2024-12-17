import User from "../../../models/User.js";
import { Brand } from "../../../models/Product.js";

const getAllBrands = async (req, res) => {
  try {
    const { companyName } = req.body;

    if (!companyName) {
      return res.status(400).json({ error: "Company name is required." });
    }

    const company = await User.findOne({ companyName });
    if (!company) {
      return res.status(404).json({ error: "Company not found." });
    }

    const brands = await Brand.find();
    if (!brands || brands.length === 0) {
      return res
        .status(404)
        .json({ error: "No brands found for the company." });
    }

    res.status(200).json(brands);
  } catch (error) {
    console.error("Error fetching brands:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Invalid input data." });
    } else if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid ID format." });
    }

    res.status(500).json({ error: "Internal Server Error" });
  }
};
const getBrandById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "Brand ID is required." });
    }

    const brand = await Brand.findById(id);
    if (!brand) {
      return res.status(404).json({ error: "Brand not found." });
    }

    res.status(200).json(brand);
  } catch (error) {
    console.error("Error fetching brand by ID:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Invalid input data." });
    } else if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid ID format." });
    }

    res.status(500).json({ error: "Internal Server Error" });
  }
};

export { getAllBrands, getBrandById };
