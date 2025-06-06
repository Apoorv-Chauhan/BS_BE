import mongoose from "mongoose";
import { Product } from "../../models/Product.js";
import { SalesReturn } from "../../models/SalesReturn.js";

//create salesreturn
export const createSalesReturn = async (req, res) => {
  try {
    const {
      billno,
      bill_date,
      customer_name,
      product_name,
      product_code,
      quantity,
      reason,
    } = req.body;

    const normalizedProductName = product_name.trim().replace(/\s+/g, " "); // Normalize spaces in product name
    const normalizedProductCode = product_code.trim();

    const product = await Product.findOne({
      product_code: { $regex: new RegExp(`^${normalizedProductCode}$`, "i") }, // Case-insensitive match for product code
      pname: { $regex: new RegExp(`^${normalizedProductName}$`, "i") }, // Case-insensitive match for product name
    });

    if (!product) {
      return res.status(404).json({
        message:
          "Product not found! Ensure both the product code and product name are correct.",
      });
    }

    const salesReturn = new SalesReturn({
      billno,
      bill_date: bill_date || null,
      customer_name,
      product: {
        id: product._id,
        name: product.pname,
        code: product.product_code,
      },
      quantity,
      reason,
    });
    await salesReturn.save();

    const responseData = {
      billno: salesReturn.bill_no,
      bill_date: salesReturn.bill_date,
      customer_name: salesReturn.customer_name,
      product_name: salesReturn.product.name,
      product_code: salesReturn.product.code,
      quantity: salesReturn.quantity,
      reason: salesReturn.reason,
    };

    res.status(201).json({
      message: "Sales return created successfully!",
      data: responseData,
    });
  } catch (error) {
    console.error("Error in createSalesReturn:", error);
    res.status(500).json({ message: "An error occurred!", error });
  }
};

//Search function
export const searchSalesReturn = async (req, res) => {
  try {
    const { query } = req.params;

    const normalizedQuery = query.trim().replace(/\s+/g, " ");
    const product = await Product.findOne({
      $or: [
        { product_code: { $regex: new RegExp(`^${normalizedQuery}$`, "i") } },
        { pname: { $regex: new RegExp(`^${normalizedQuery}$`, "i") } },
      ],
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found!" });
    }

    const salesReturns = await SalesReturn.find({
      $or: [
        { "product.name": { $regex: normalizedQuery, $options: "i" } },
        { "product.code": { $regex: normalizedQuery, $options: "i" } },
      ],
    }).populate("product.id", "pname product_code"); // Populate product details

    if (!salesReturns || salesReturns.length === 0) {
      return res.status(200).json({ message: "No sales returns found!" });
    }

    const optimizedData = salesReturns.map((salesReturn) => {
      const { billno, bill_date, customer_name, quantity, reason, product } =
        salesReturn.toObject();
      return {
        billno,
        bill_date,
        customer_name,
        product_name: product.id.pname, // Product name from populated data
        product_code: product.id.product_code,
        quantity,
        reason,
      };
    });

    res.status(200).json({
      message: "Sales returns found!",
      data: optimizedData,
    });
  } catch (error) {
    console.error("Error in searchSalesReturn:", error);
    res.status(500).json({ message: "An error occurred!", error });
  }
};

//getproduct
export const getSalesReturnByProductId = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res
        .status(200)
        .json({ success: false, message: "Invalid Product ID format!" });
    }

    const salesReturns = await SalesReturn.find({
      "product.id": productId,
    }).populate("product.id", "pname product_code");

    if (!salesReturns || salesReturns.length === 0) {
      return res
        .status(200)
        .json({
          success: false,
          message: "No sales returns found for the given product!",
        });
    }

    // Transform the response to include only the required fields
    const optimizedData = salesReturns.map((salesReturn) => {
      const { billno, bill_date, customer_name, quantity, reason, product } =
        salesReturn.toObject();
      return {
        billno,
        bill_date,
        customer_name,
        product_name: product.id.pname,
        product_code: product.id.product_code,
        quantity,
        reason,
      };
    });

    res.status(200).json({
      success: true,
      message: "Sales returns retrieved successfully!",
      data: optimizedData,
    });
  } catch (error) {
    console.error("Error in getSalesReturnByProductId:", error);
    res.status(500).json({ message: "An error occurred!", error });
  }
};

// //getall product
// export const getAllSalesReturns = async (req, res) => {
//   try {
//     const salesReturns = await SalesReturn.find().populate(
//       "product.id",
//       "pname product_code" // Only include pname and product_code
//     );

//     if (!salesReturns || salesReturns.length === 0) {
//       return res
//         .status(200)
//         .json({ success: false, message: "No sales returns found!" });
//     }

//     // Transform the response to include only the required fields
//     const optimizedData = salesReturns.map((salesReturn) => {
//       const { billno, bill_date, customer_name, quantity, reason, product } =
//         salesReturn.toObject();
//       return {
//         billno,
//         bill_date,
//         customer_name,
//         product_name: product.id.pname,
//         product_code: product.id.product_code,
//         quantity,
//         reason,
//       };
//     });

//     res.status(200).json({
//       success: true,
//       message: "Sales returns retrieved successfully!",
//       data: optimizedData,
//     });
//   } catch (error) {
//     console.error("Error in getAllSalesReturns:", error);
//     res.status(500).json({ message: "An error occurred!", error });
//   }
// };

export const getAllSalesReturns = async (req, res) => {
  try {
    const salesReturns = await SalesReturn.find()

    if (!salesReturns || salesReturns.length === 0) {
      return res
        .status(200)
        .json({ success: false, message: "No sales returns found!" });
    }

    res.status(200).json({
      success: true,
      message: "Sales returns retrieved successfully!",
      data: salesReturns,
    });
  } catch (error) {
    console.error("Error in getAllSalesReturns:", error);
    res.status(500).json({ message: "An error occurred!", error });
  }
};
