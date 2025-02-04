import { Brand } from "../../../models/Product.js";

const deleteBrand = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { brand_name } = req.body;

    // Validate input: `brand_name` is required to locate the brand
    if (!brand_name) {
      return res.status(400).json({ success: false, error: "Brand name is required to locate the brand" });
    }

    // Find the brand by `brand_name` and check if the `createdBy` matches the user's ID
    const brand = await Brand.findOne({ brand_name });

    if (!brand) {
      return res.status(404).json({ success: false, error: "Brand not found" });
    }

    // Check if the user is the one who created the brand
    if (brand.createdBy.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, error: "Not Authorized to delete this brand" });
    }

    // Delete the brand
    await brand.deleteOne();

    res.status(200).json({
      success: true,
      message: "Brand deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting brand:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default deleteBrand;
