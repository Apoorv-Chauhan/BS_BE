
import { Product } from './../../../models/Product.js';
export const updateProduct = async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Unauthorized access" });
  
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: id, company_name: user.companyName },
        req.body,
        { new: true }
      );
  
      if (!updatedProduct) return res.status(404).json({ error: "Product not found" });
  
      res.status(200).json({ message: "Product updated successfully", product: updatedProduct });
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  };
  export default updateProduct