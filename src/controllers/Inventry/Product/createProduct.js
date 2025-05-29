import { Product, Category, Brand } from "../../../models/Product.js";
import QuantityManagement from "../../../models/Quantity.js";
import { Unit } from "../../../models/Product.js";
import cloudinary from "../../../config/cloudinaryConfig.js";

const createProduct = async (req, res) => {
  try {
    const user = req.user;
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
      unit_price,
      units_id
    } = req.body;

    // Check required fields
    if (!pname || !purchase_price || !selling_price || !gst_percent || !stock || !units_id) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: pname, purchase_price, selling_price, gst_percent, stock, unit.short_name",
      });
    }

   //Fetch the Brand
const brand = await Brand.findById(brand_id);
  if (!brand) {
  console.log("Received brand_id:", brand_id);

  return res.status(404).json({ success: false, message: "Brand not found or not associated with your user" });
}


    // Fetch category if provided
const category = await Category.findById(category_id);
      if (!category) {
        return res.status(404).json({ success: false, error: "Category not found or not associated with your user" });
      }
    

     // Fetch unit - mandatory
    const unit = await Unit.findById(units_id);
    if (!unit) {
      return res.status(404).json({ success: false, message: "Unit not found" });
    }

    // Check for duplicate product name for this user
    const existingProduct = await Product.findOne({ pname, createdBy: user._id });
    if (existingProduct) {
      return res.status(409).json({ success: false, message: `Product with name "${pname}" already exists.` });
    }

    // Upload image if provided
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

    // Create Product
    const product = new Product({
      user_uuid: user._id,
      pname,
      p_image: productImageUrl,
      brand: brand ? { id: brand._id, name: brand.brand_name } : null,
      barcode_symbology,
      product_code,
      purchase_price,
      selling_price,
      gst_percent,
      stock,
      category: category ? { id: category._id, name: category.category_name } : null,
      units: {
        id: units_id,
        short_name: unit.short_name,
      },
      unit_price,
      createdBy: user._id,
    });

    await product.save();

    // Create Quantity Management Record
    const Quantitytb = new QuantityManagement({
      name: pname,
      items: product_code,
      totalqty: stock,
      totalitem: 1,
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
