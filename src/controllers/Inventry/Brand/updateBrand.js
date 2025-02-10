import { Brand } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const updateBrand = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { brand_id } = req.params; 
    const { new_brand_name, brand_description } = req.body;

    if (!brand_id) {
      return res.status(400).json({ success: false, error: "Brand ID is required to update the brand" });
    }
    const brand = await Brand.findById(brand_id);

    if (!brand) {
      return res.status(404).json({ success: false, error: "Brand not found" });
    }

    if (brand.createdBy.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, error: "Not Authorized to update this brand" });
    }

    // Check if `new_brand_name` is already taken by another brand
    if (new_brand_name && new_brand_name !== brand.brand_name) {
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
      // Delete old image from Cloudinary if it exists
      if (brand.brandImage) {
        const publicId = brand.brandImage.split("/").pop().split(".")[0]; // Extract public_id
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

      brand.brandImage = newBrandImageUrl;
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
