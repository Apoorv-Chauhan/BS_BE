import { Product, Category, Brand, Unit } from "../../../models/Product.js";

const createProduct = async (req, res) => {
  try {
    const {
      pname,
      p_image,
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

    // Authenticate user
    const user = req.user; // Populated by the middleware
    if (!user) {
      return res.status(401).json({ error: "Unauthorized access" });
    }

    // Ensure the user has a companyName associated
    if (!user.companyName) {
      return res.status(400).json({ error: "No company associated with this user" });
    }

    // Validate required fields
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

    // Fetch brand details
    const brand = await Brand.findOne({ _id: brand_id, company_name: user.companyName });
    if (!brand) {
      return res.status(404).json({ error: "Brand not found or not associated with your company" });
    }

    // Fetch category details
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

    const userUuid = user.uuid;

    const product = new Product({
      user_uuid: userUuid,
      pname,
      p_image,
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
      company_name: user.companyName, // Associate product with user's company
    });

    // Save product to the database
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
