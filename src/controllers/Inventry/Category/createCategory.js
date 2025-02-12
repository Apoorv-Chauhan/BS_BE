import { Category } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const createCategory = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { category_name, category_code } = req.body;

    if (!category_name || !category_code) {
      return res.status(400).json({ success: false, error: "Category name and code are required" });
    }

    const existingCategory = await Category.findOne({ category_code, createdBy: user._id });
    if (existingCategory) {
      return res.status(400).json({ success: false, error: "Category code must be unique" });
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
      category_code,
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
