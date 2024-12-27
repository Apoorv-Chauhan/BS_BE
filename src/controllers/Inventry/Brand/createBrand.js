import { Brand } from "../../../models/Product.js";


 const createBrand = async (req, res) => {
  try {
    // Ensure the authenticated user is available via the protect middleware
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Not Authorized, User Not Found" });
    }

    const { brand_name, b_image, brand_description } = req.body;

    // Validate the input
    if (!brand_name || !brand_description) {
      return res.status(400).json({ error: "Brand name and description are required" });
    }

    // Create the new brand linked to the user's company name
    const newBrand = await Brand.create({
      brand_name,
      b_image,
      brand_description,
      company_name: user.companyName, // Link the brand to the user's company name
    });

    res.status(201).json({
      message: "Brand created successfully",
      brand: newBrand,
    });
  } catch (error) {
    console.error("Error creating brand:", error);
    res.status(500).json({ error: "Server Error" });
  }
};
export default createBrand