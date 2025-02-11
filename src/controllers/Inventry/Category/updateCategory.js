import { Category } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const updateCategory = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const { category_id } = req.params; // Extract category ID from params
    const { new_category_name, new_category_code } = req.body;

    if (!category_id) {
      return res.status(400).json({ success: false, error: "Category ID is required to update the category" });
    }

    // Find the category by ID and verify ownership
    const category = await Category.findById(category_id);

    if (!category) {
      return res.status(404).json({ success: false, error: "Category not found" });
    }

    if (category.createdBy.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, error: "Not Authorized to update this category" });
    }

    // Update the category code if a new one is provided and is different
    if (new_category_code && new_category_code !== category.category_code) {
      const existingCategory = await Category.findOne({ category_code: new_category_code, createdBy: user._id });
      if (existingCategory) {
        return res.status(400).json({ success: false, error: "New category code is already in use" });
      }
      category.category_code = new_category_code;
    }

    // Update category name if provided
    if (new_category_name) {
      category.category_name = new_category_name;
    }

    // Handle image update in Cloudinary
    if (req.file) {
      // Delete old image from Cloudinary if exists
      if (category.c_image) {
        const publicId = category.c_image.split("/").pop().split(".")[0]; // Extract public_id
        await cloudinary.uploader.destroy(`categories/${user._id}/${publicId}`);
      }

      // Upload new image
      const folderName = `categories/${user._id}`; // Organizing by user
      const newCategoryImageUrl = await new Promise((resolve, reject) => {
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

      category.c_image = newCategoryImageUrl;
    }

    // Save the updated category
    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default updateCategory;
