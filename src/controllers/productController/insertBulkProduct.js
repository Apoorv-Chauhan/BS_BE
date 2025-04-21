import { Product } from "../../models/Product.js";
import User from "../../models/User.js";

export const insertBulkProduct = async (req, res) => {
  try {
    const { bulkProducts } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized: User not found",
      });
    }

    if (!Array.isArray(bulkProducts) || bulkProducts.length === 0) {
      return res.status(400).json({ success: false, error: "No products to upload." });
    }

    // ✅ Validator function
    function validateProduct(product) {
      const requiredFields = [
        "pname",
        "purchase_price",
        "selling_price",
        "gst_percent",
        "stock",
        "product_code",
        "createdBy",
      ];

      const missingFields = requiredFields.filter((field) => !product[field]);

      if (!product.units || !product.units.id || !product.units.short_name) {
        missingFields.push("units.id", "units.short_name");
      }

      return missingFields.length
        ? `Missing fields: ${missingFields.join(", ")}`
        : null;
    }

    // ✅ Fetch existing product codes once
    const existingCodes = await Product.find({
      product_code: { $in: bulkProducts.map((p) => p.product_code) },
    }).distinct("product_code");

    const validProducts = [];
    const invalidProducts = [];
    const errors = [];

    // ✅ Loop and validate
    for (let i = 0; i < bulkProducts.length; i++) {
      const product = bulkProducts[i];

      const error = validateProduct(product);
      if (error) {
        console.error("❌ Skipping product:", product.product_code || "N/A", error);
        errors.push({ index: i, product_code: product.product_code || null, error });
        invalidProducts.push(product);
        continue;
      }

      if (existingCodes.includes(product.product_code)) {
        errors.push({
          index: i,
          product_code: product.product_code,
          error: "Product already exists with this product_code",
        });
        continue;
      }

      validProducts.push(product);
    }

    // ✅ Insert valid products
    if (validProducts.length > 0) {
      const inserted = await Product.insertMany(validProducts);

      return res.status(200).json({
        message: `✅ Inserted ${inserted.length} product(s) successfully.` +
          (invalidProducts.length > 0 ? ` ❌ Skipped ${invalidProducts.length} invalid product(s).` : ""),
        errors: errors,
      });
    } else {
      return res.status(400).json({
        message: `⚠️ No valid products to insert.`,
        errors: errors,
      });
    }

  } catch (error) {
    console.error("💥 Error inserting products:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred during bulk upload.",
      error: error.message,
    });
  }
};