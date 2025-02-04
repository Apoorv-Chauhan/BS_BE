import { Category } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const updateCategory = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { current_category_code, new_category_name, new_category_code } = req.body;

    if (!current_category_code) {
      return res.status(400).json({ success: false, error: "Current category code is required to locate the category" });
    }

    const category = await Category.findOne({ category_code: current_category_code, createdBy: user._id });

    if (!category) {
      return res.status(404).json({ success: false, error: "Category not found" });
    }

    // Ensure the user is the one who created the category
    if (category.createdBy.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, error: "Not Authorized to update this category" });
    }

    // Update the category code if a new one is provided and it's different from the current one
    if (new_category_code && new_category_code !== current_category_code) {
      const existingCategory = await Category.findOne({ category_code: new_category_code, createdBy: user._id });
      if (existingCategory) {
        return res.status(400).json({ success: false, error: "New category code is already in use" });
      }
      category.category_code = new_category_code;
    }

    // Update the category name if a new one is provided
    if (new_category_name) category.category_name = new_category_name;

    // Update image if a new one is uploaded
    let categoryImageUrl = category.c_image; // Keep the current image URL if no new image is uploaded
    if (req.file) {
      const folderName = `categories/${user._id}`; // Organize images by user ID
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

    // Save the updated category with the new image URL if uploaded
    category.c_image = categoryImageUrl;
    await category.save();

    res.status(200).json({ success: true, message: "Category updated successfully", category });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default updateCategory;
