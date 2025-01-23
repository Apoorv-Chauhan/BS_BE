import { Product, Category, Brand, Unit } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const createProduct = async (req, res) => {
  try {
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

    const user = req.user; // Populated by middleware
    if (!user) {
      return res.status(401).json({ error: "Unauthorized access" });
    }

    if (!user.companyName) {
      return res.status(400).json({ error: "No company associated with this user" });
    }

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
        error: "Missing required fields: pname, brand_id, purchase_price, selling_price, gst_percent, stock, category_id",
      });
    }

    const brand = await Brand.findOne({ _id: brand_id, company_name: user.companyName });
    if (!brand) {
      return res.status(404).json({ error: "Brand not found or not associated with your company" });
    }

    const category = await Category.findOne({ _id: category_id, company_name: user.companyName });
    if (!category) {
      return res.status(404).json({ error: "Category not found or not associated with your company" });
    }

    let unit = null;
    if (units_id) {
      unit = await Unit.findById(units_id);
      if (!unit) {
        return res.status(404).json({ error: "Unit not found" });
      }
    }

    // Process image upload
    let productImageUrl = null;
    if (req.file) {
      const folderName = `products/${user.companyName}`;
      productImageUrl = await new Promise((resolve, reject) => {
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

    const userUuid = user.uuid;

    const product = new Product({
      user_uuid: userUuid,
      pname,
      p_image: productImageUrl,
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
      company_name: user.companyName,
    });

    await product.save();

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default createProduct;
