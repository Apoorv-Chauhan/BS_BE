import { Brand } from "../../../models/Product.js";

const updateBrand = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Not Authorized, User Not Found" });
    }

    const { current_brand_name, new_brand_name, b_image, brand_description } = req.body;

    // Validate input: `current_brand_name` is required to locate the brand
    if (!current_brand_name) {
      return res.status(400).json({ error: "Current brand name is required to locate the brand" });
    }

    // Find the brand by `current_brand_name`
    const brand = await Brand.findOne({ brand_name: current_brand_name });

    if (!brand) {
      return res.status(404).json({ error: "Brand not found" });
    }

    // Ensure the brand belongs to the user's company
    if (brand.company_name !== user.companyName) {
      return res.status(403).json({ error: "Not Authorized to update this brand" });
    }

    // Check if `new_brand_name` is already in use
    if (new_brand_name && new_brand_name !== current_brand_name) {
      const existingBrand = await Brand.findOne({ brand_name: new_brand_name });
      if (existingBrand) {
        return res.status(400).json({ error: "New brand name is already in use" });
      }
      brand.brand_name = new_brand_name; // Update the brand name
    }

    // Update other fields conditionally
    if (b_image) brand.b_image = b_image;
    if (brand_description) brand.brand_description = brand_description;

    await brand.save();

    res.status(200).json({
      message: "Brand updated successfully",
      brand,
    });
  } catch (error) {
    console.error("Error updating brand:", error);
    res.status(500).json({ error: "Server Error" });
  }
};

export default updateBrand;
