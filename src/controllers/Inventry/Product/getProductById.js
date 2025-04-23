import { Product } from "../../../models/Product.js";

const getProductById = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId)
      .populate("brand") // Populate brand data
      .populate("category") // Populate category data
      .populate("units") // Populate unit data
      .exec();

    if (!product) {
      return res
        .status(200)
        .json({ success: false, message: "Product not found" });
    }

    res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      product,
    });
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

export default getProductById;
