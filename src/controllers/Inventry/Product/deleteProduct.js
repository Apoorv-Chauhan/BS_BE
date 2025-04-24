import { Product } from './../../../models/Product.js';

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;  
    console.log(req.params)
    const user = req.user; 

    if (!user) return res.status(401).json({ success: false, error: "Unauthorized access" });

    const deletedProduct = await Product.findOneAndDelete({
      _id: id,
      createdBy: user._id,
    });

    if (!deletedProduct) return res.status(200).json({ success: false, message: "Product not found or not authorized to delete" });

    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};

export default deleteProduct;
