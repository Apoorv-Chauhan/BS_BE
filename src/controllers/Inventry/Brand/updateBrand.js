import { Brand } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const updateBrand = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { current_brand_name, new_brand_name, brand_description } = req.body;

    if (!current_brand_name) {
      return res.status(400).json({ success: false, error: "Current brand name is required to locate the brand" });
    }

    // Find the existing brand
    const brand = await Brand.findOne({ brand_name: current_brand_name, createdBy: user._id });

    if (!brand) {
      return res.status(404).json({ success: false, error: "Brand not found" });
    }

    // Check if `new_brand_name` is already taken
    if (new_brand_name && new_brand_name !== current_brand_name) {
      const existingBrand = await Brand.findOne({ brand_name: new_brand_name, createdBy: user._id });
      if (existingBrand) {
        return res.status(400).json({ success: false, error: "New brand name is already in use" });
      }
      brand.brand_name = new_brand_name;
    }

    // Update brand description
    if (brand_description) {
      brand.brand_description = brand_description;
    }

    // Handle Image Update in Cloudinary
    if (req.file) {
      // Delete old image from Cloudinary
      if (brand.b_image) {
        const publicId = brand.b_image.split("/").pop().split(".")[0]; // Extract public_id
        await cloudinary.uploader.destroy(`brands/${user._id}/${publicId}`);
      }

      // Upload new image
      const folderName = `brands/${user._id}`; // Organizing by user
      const newBrandImageUrl = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: "image",
            public_id: `${Date.now()}-${req.file.originalname}`,
            folder: folderName,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result.secure_url);
          }
        ).end(req.file.buffer);
      });

      brand.b_image = newBrandImageUrl;
    }

    // Save updated brand
    await brand.save();

    res.status(200).json({
      success: true,
      message: "Brand updated successfully",
      brand,
    });
  } catch (error) {
    console.error("Error updating brand:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default updateBrand;
