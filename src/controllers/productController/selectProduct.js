import { Product } from "../../models/Product.js";
import User from "../../models/User.js";

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const selectProducts = async (req, res) => {
    try {
    const { userId } = req.params;
      const {productId } = req.body;
  
      // Validate if productId (p_id) is provided and valid
      if (!productId) {
        return res.status(400).json({ success: false, message: "Product ID is required" });
      }
  
      // Find product by p_id (productId)
      const product = await Product.findOne({ p_id: productId });
  
      // Check if product exists
      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }
  
      // Add product to user's selectedProducts
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
  
      // Check if the user is subscribed (if applicable)
      if (user.subscription.isSubscribed) {
        // For subscribed users, no limit on product selection
        user.selectedProducts.push(product.p_id);
      } else {
        // For unsubscribed users, limit selection to 5 products
        if (user.selectedProducts.length >= 5) {
          return res.status(400).json({ success: false, message: "You can only select up to 5 products" });
        }
        user.selectedProducts.push(product.p_id);
      }
  
      // Save the updated user
      await user.save();
  
      return res.status(200).json({
        success: true,
        message: "Product successfully added to your selection",
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: "An error occurred", error: error.message });
    }
  };
  
  //export default selectProducts;
