import { Brand } from "../../../models/Product.js";

const deleteBrand = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Not Authorized, User Not Found" });
    }

    const { brand_name } = req.body;

    // Validate input: `brand_name` is required to locate the brand
    if (!brand_name) {
      return res.status(400).json({ error: "Brand name is required to locate the brand" });
    }

    // Find the brand by `brand_name`
    const brand = await Brand.findOne({ brand_name });

    if (!brand) {
      return res.status(404).json({ error: "Brand not found" });
    }

    // Ensure the brand belongs to the user's company
    if (brand.company_name !== user.companyName) {
      return res.status(403).json({ error: "Not Authorized to delete this brand" });
    }

    // Delete the brand
    await brand.deleteOne();

    res.status(200).json({
      message: "Brand deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting brand:", error);
    res.status(500).json({ error: "Server Error" });
  }
};

export default deleteBrand;
