import { Product, Category, Brand, Unit } from "../../../models/Product.js";
import QuantityManagement from "../../../models/Quantity.js";

import cloudinary from "../../../config/cloudinaryConfig.js";

const createProduct = async (req, res) => { 
  try {
    const user = req.user; // Populated by middleware

    if (!user) {
      return res.status(401).json({ success: false, error: "Unauthorized access" });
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

    // Check required fields (excluding brand_id and category_id)
    if (!pname || !purchase_price || !selling_price || !gst_percent || !stock) {
      return res.status(400).json({success: false,
        messaage: "Missing required fields: pname, purchase_price, selling_price, gst_percent, stock",
      });
    }
// Check for duplicate pname for the same user
    // const existingProduct = await Product.findOne({ pname, createdBy: user._id });
    // if (existingProduct) {
    //   return res.status(409).json({
    //     success: false,
    //     message: "You already have a product with this name.",
    //   });
    // }

    // Fetch brand if provided
    let brand = null;
    if (brand_id) {
      brand = await Brand.findOne({ _id: brand_id, createdBy: user._id });
      if (!brand) {
        return res.status(404).json({ success: false,message: "Brand not found or not associated with your user" });
      }
    }

    // Fetch category if provided
    let category = null;
    if (category_id) {
      category = await Category.findOne({
        _id: category_id,
        createdBy: user._id,
      });
      if (!category) {
        return res
          .status(404)
          .json({ error: "Category not found or not associated with your user" });
      }
    }

    // Fetch unit if provided
    let unit = null;
    if (units_id) {
      unit = await Unit.findById(units_id);
      if (!unit) {
        return res.status(200).json({ success: false,message: "Unit not found" });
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
      user_uuid: user._id, // Fixed user_uuid issue
      pname,
      p_image: productImageUrl, // Save the Cloudinary image URL
      brand: brand
        ? {
            id: brand._id,
            name: brand.brand_name,
          }
        : null,
      barcode_symbology,
      product_code,
      purchase_price,
      selling_price,
      gst_percent,
      stock,
      category: category
        ? {
            id: category._id,
            name: category.category_name,
          }
        : null,
      units: unit
        ? {
            id: unit._id,
            short_name: unit.short_name, 
          }
        : null,
      unit_price,
      createdBy: user._id,
    });

    await product.save();
    const Quantitytb = new QuantityManagement({
      name:pname,
      items: product_code, // Save the Cloudinary image URL
      totalqty: stock, // Save the Cloudinary image URL
      totalitem: 1, // Save the Cloudinary image URL
      type: 'single',
      createdBy: user._id,
    });

    await Quantitytb.save();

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
