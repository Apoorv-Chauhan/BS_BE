import { Brand } from "../../../models/Product.js";

const deleteBrand = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { brand_id } = req.params; 

    if (!brand_id) {
      return res.status(200).json({ success: false, message: "Brand ID is required to delete the brand" });
    }

    const brand = await Brand.findById(brand_id);

    if (!brand) {
      return res.status(200).json({ success: false, message: "Brand not found" });
    }

    // Ensure the brand was created by the logged-in user
    if (brand.createdBy.toString() !== user._id.toString()) {
      return res.status(200).json({ success: false, message: "Not Authorized to delete this brand" });
    }

    await Brand.findByIdAndDelete(brand_id);

    res.status(200).json({ success: true, message: "Brand deleted successfully" });
  } catch (error) {
    console.error("Error deleting brand:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default deleteBrand;
