import { Product, Category, Brand, Unit } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const createProduct = async (req, res) => {
  try {
    const user = req.user; // Populated by the middleware

    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Unauthorized access" });
    }

    const {
      pname,
      brand_id,
      barcode_symbology,
      product_code,
      purchase_price,
      selling_price,
      gst_percent,
      stock,
      category_id,
      units_id,
      unit_price,
    } = req.body;

    if (
      !pname ||
      !brand_id ||
      !purchase_price ||
      !selling_price ||
      !gst_percent ||
      !stock ||
      !category_id
    ) {
      return res.status(400).json({
        error:
          "Missing required fields: pname, brand_id, purchase_price, selling_price, gst_percent, stock, category_id",
      });
    }

    const brand = await Brand.findOne({ _id: brand_id, createdBy: user._id });
    if (!brand) {
      return res
        .status(404)
        .json({ error: "Brand not found or not associated with your user" });
    }

    const category = await Category.findOne({
      _id: category_id,
      createdBy: user._id,
    });
    if (!category) {
      return res
        .status(404)
        .json({ error: "Category not found or not associated with your user" });
    }

    let unit = null;
    if (units_id) {
      unit = await Unit.findById(units_id);
      if (!unit) {
        return res.status(404).json({ error: "Unit not found" });
      }
    }
    let productImageUrl = null;
    if (req.file) {
      const folderName = `products/${user._id}`;

      productImageUrl = await new Promise((resolve, reject) => {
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

    const product = new Product({
      user_uuid: userUuid,
      pname,
      p_image: productImageUrl, // Save the Cloudinary image URL
      brand: {
        id: brand._id,
        name: brand.brand_name,
      },
      barcode_symbology,
      product_code,
      purchase_price,
      selling_price,
      gst_percent,
      stock,
      category: {
        id: category._id,
        name: category.category_name,
      },
      units: unit
        ? {
            id: unit._id,
            name: unit.unit_name,
          }
        : null,
      unit_price,
      createdBy: user._id,
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default createProduct;
