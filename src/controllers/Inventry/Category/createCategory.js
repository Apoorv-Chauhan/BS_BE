import { Category } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const createCategory = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { category_name } = req.body;

    if (!category_name) {
      return res.status(200).json({ success: false, message: "Enter Category name" });
    }

    const existingcategory_name = await Category.findOne({ createdBy: user._id , category_name:category_name });
    if (existingcategory_name) {
      return res.status(200).json({ success: false, message: "No category exists." });
    }

    // Process image upload
    let categoryImageUrl = null;
    if (req.file) {
      const folderName = `categories/${user._id}`;
      categoryImageUrl = await new Promise((resolve, reject) => {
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

    const category = new Category({
      category_name,      
      categoryImage: categoryImageUrl,
      createdBy: user._id,
    });

    await category.save();

    res.status(201).json({ success: true, message: "Category created successfully", category });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default createCategory;
