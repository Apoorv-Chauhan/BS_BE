
import { Product } from './../../../models/Product.js';

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('brand')    // Populate brand data
      .populate('category') // Populate category data
      .populate('units')    // Populate unit data
      .exec();

    if (!products || products.length === 0) {
      return res.status(404).json({ success: false, message: "No products found" });
    }

    res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      products,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default getAllProducts;
