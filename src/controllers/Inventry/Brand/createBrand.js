import { Brand } from "../../../models/Product.js";
import User from "../../../models/User.js";

const createBrand = async (req, res) => {
  try {
    const { company_name, brand_name, brand_description } = req.body;

    if (!company_name || !brand_name) {
      return res.status(400).json({
        error: "Company name and brand name are required.",
      });
    }

    const companyExists = await User.findOne({ companyName: company_name });
    if (!companyExists) {
      return res.status(404).json({ error: "Company not found." });
    }

    const brand = new Brand({
      brand_name,
      b_image: req.body.b_image,
      brand_description,
      company_name,
    });

    await brand.save();

    res.status(201).json({
      message: "Brand created successfully",
      brand,
    });
  } catch (error) {
    console.error("Error creating brand:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default createBrand;
