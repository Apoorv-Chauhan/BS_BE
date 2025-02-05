import { Product, Category, Brand } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = req.user;

    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Not Authorized, User Not Found" });
    }

    const {
      pname,
      brand_id,
      purchase_price,
      selling_price,
      gst_percent,
      stock,
      category_id,
    } = req.body;

    // Find the existing product
    const product = await Product.findOne({
      _id: productId,
      createdBy: user._id,
    });
    if (!product) {
      return res
        .status(404)
        .json({ success: false, error: "Product not found" });
    }

    // Update only the provided fields
    if (pname) product.pname = pname;
    if (purchase_price) product.purchase_price = purchase_price;
    if (selling_price) product.selling_price = selling_price;
    if (gst_percent) product.gst_percent = gst_percent;
    if (stock) product.stock = stock;

    // Validate and update brand if provided
    if (brand_id) {
      const brand = await Brand.findOne({ _id: brand_id, createdBy: user._id });
      if (!brand) {
        return res
          .status(404)
          .json({ success: false, error: "Brand not found" });
      }
      product.brand = { id: brand._id, name: brand.brand_name };
    }

    // Validate and update category if provided
    if (category_id) {
      const category = await Category.findOne({
        _id: category_id,
        createdBy: user._id,
      });
      if (!category) {
        return res
          .status(404)
          .json({ success: false, error: "Category not found" });
      }
      product.category = { id: category._id, name: category.category_name };
    }

    // Update product image if a new file is uploaded
    if (req.file) {
      const folderName = `products/${user._id}`;
      product.p_image = await new Promise((resolve, reject) => {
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

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default updateProduct;
