import { Product } from "../../models/Product.js";
import User from "../../models/User.js";
import QuantityManagement from "../../models/Quantity.js";

export const insertBulkProduct = async (req, res) => {
  try {
    const { bulkProducts,refname } = req.body;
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
    let pqty=0;
    let pitem=bulkProducts.length;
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
          const existingProduct = await Product.findOne({ pname: product.pname });

          if (existingProduct) {
            const updatedProduct = await Product.findOneAndUpdate(
              { _id: existingProduct._id },
              { $inc: { stock: product.stock } },
              { new: true }
            );
            pqty=pqty+product.stock;
            console.log(`✅ Product updated: ${updatedProduct.pname} with new quantity: ${updatedProduct.stock}`);
            validProducts.push(updatedProduct); // Add the updated product to validProducts
          }
        } catch (err) {
          console.error('❌ Error updating product:', product.pname, err.message);
          errors.push({ index: i, pname: product.pname, error: err.message });
          invalidProducts.push(product);
        }
        continue;
      }

      try {
        const productToInsert = { ...product };
        delete productToInsert._id;

        const newProduct = await Product.create(productToInsert); 
         
        const Quantitytb = new QuantityManagement({
          name:refname,
          items: JSON.stringify(productToInsert), 
          totalqty: pitem, 
          totalitem: 1, 
          type: 'bulk',
          createdBy: user._id,
        });
    
        await Quantitytb.save();

        console.log(`✅ New product inserted: ${product.pname}`);
        validProducts.push(newProduct);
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