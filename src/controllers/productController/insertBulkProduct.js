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
      return res.status(200).json({ success: false, error: "No products to upload." });
    }

    // ✅ Validator function
    function validateProduct(product) {
      const requiredFields = [
        "pname",
        "purchase_price",
        "selling_price",
        "gst_percent",
        "stock",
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

    // Fetch existing products by pname
    const existingpnames = await Product.find({
      pname: { $in: bulkProducts.map((p) => p.pname) },
    }).distinct("pname");

    const validProducts = [];
    const invalidProducts = [];
    const errors = [];

    // ✅ Loop through bulk products and validate
    for (let i = 0; i < bulkProducts.length; i++) {
      const product = bulkProducts[i];

      const error = validateProduct(product);
      if (error) {
        console.error("❌ Skipping product:", product.pname || "N/A", error);
        errors.push({ index: i, pname: product.pname || null, error });
        invalidProducts.push(product);
        continue;
      }

      // Check if the product already exists
      if (existingpnames.includes(product.pname)) {
        try {
          // Find the existing product by pname
          const existingProduct = await Product.findOne({ pname: product.pname });

          if (existingProduct) {
            // If the product exists, update the quantity
            const updatedProduct = await Product.findOneAndUpdate(
              { _id: existingProduct._id }, // Match by _id to ensure the correct product is updated
              { $inc: { stock: product.stock } }, // Increment the quantity by the value in product.quantity
              { new: true } // Return the updated document
            );

            console.log(`✅ Product updated: ${updatedProduct.pname} with new quantity: ${updatedProduct.stock}`);
            validProducts.push(updatedProduct); // Add the updated product to validProducts
          }
        } catch (err) {
          console.error('❌ Error updating product:', product.pname, err.message);
          errors.push({ index: i, pname: product.pname, error: err.message });
          invalidProducts.push(product);
        }
        continue; // Skip further logic for the existing product
      }

      // ✅ Insert new products that don't exist
      try {
        // Ensure that the product doesn't already have an _id, which could conflict with the database
        const productToInsert = { ...product };
        delete productToInsert._id; // Prevent any conflict with _id

        const newProduct = await Product.create(productToInsert); // Direct insert for new products

        console.log(`✅ New product inserted: ${product.pname}`);
        validProducts.push(newProduct); // Add the new product if it was inserted
      } catch (err) {
        console.error('❌ Error inserting product:', product.pname, err.message);
        errors.push({ index: i, pname: product.pname, error: err.message });
        invalidProducts.push(product);
      }
    }

    // ✅ Return a response
    if (validProducts.length > 0) {
      return res.status(200).json({
        message: `✅ Inserted ${validProducts.length} product(s) successfully.` +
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