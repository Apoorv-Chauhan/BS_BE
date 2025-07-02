import { Product } from "../../models/Product.js";
import User from "../../models/User.js";

export const selectProduct= async (req, res) => {
  try {
    const { uuid } = req.params; 
    const { productId } = req.body;

    
    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID is required" });
    }

    
    const product = await Product.findOne({ p_id: productId });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

   
    const user = await User.findOne({ uuid });
    if (!user) {
      return res.status(403).json({ success: false, message: "User not found" });
    }

  
    if (user.subscription && user.subscription.isSubscribed) {
   
    } else {
      // Limit selection to 5 products for unsubscribed users
      if (user.selectedProductsCount >= 5) {
        return res.status(400).json({
          success: false,
          message: "You can only select up to 5 products",
        });
      }
    }
    user.selectedProductsCount += 1;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Product successfully added to your selection",
      selectedProductsCount: user.selectedProductsCount,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "An error occurred",
      error: error.message,
    });
  }
};

