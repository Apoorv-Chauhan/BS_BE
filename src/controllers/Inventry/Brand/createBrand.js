import { Brand } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const createBrand = async (req, res) => {
  try {
    // Ensure the authenticated user is available via the protect middleware
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Not Authorized, User Not Found" });
    }

    const { brand_name, brand_description } = req.body;

    // Validate the input
    if (!brand_name || !brand_description) {
      return res.status(400).json({ error: "Brand name and description are required" });
    }

    // Process image upload
    let brandImageUrl = null;
    if (req.file) {
      const folderName = `brands/${user.companyName}`; // Folder for brand images
      brandImageUrl = await new Promise((resolve, reject) => {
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
    }

    // Create the new brand linked to the user's company name
    const newBrand = await Brand.create({
      brand_name,
      b_image: brandImageUrl, // Set the uploaded image URL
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

export default createBrand;
