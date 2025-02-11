import { Brand } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const createBrand = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Not Authorized, User Not Found" });
    }
    console.log("Request Body:", req.body); // Debugging
    console.log("Uploaded File:", req.file); // Debugging
    const { brand_name, brand_description } = req.body;

    if (!brand_name || !brand_description) {
      return res
        .status(400)
        .json({
          success: false,
          error: "Brand name and description are required",
        });
    }
    const existingBrand = await Brand.findOne({
      brand_name,
      createdBy: user._id,
    });
    if (existingBrand) {
      return res
        .status(400)
        .json({ success: false, error: "Brand already exists" });
    }

    let brandImageUrl = null;
    if (req.file) {
      const folderName = `brands/${user._id}`;
      brandImageUrl = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              resource_type: "image",
              public_id: `${Date.now()}-${req.file.originalname}`,
              folder: folderName,
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result.secure_url);
            }
          )
          .end(req.file.buffer);
      });
    }
    // Create the new brand linked to the user's ID
    const newBrand = await Brand.create({
      brand_name,
      brandImage: brandImageUrl,
      brand_description,
      createdBy: user._id,
    });

    res.status(201).json({
      success: true,
      message: "Brand created successfully",
      brand: newBrand,
    });
  } catch (error) {
    console.error("Error creating brand:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default createBrand;
