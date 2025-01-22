import { Product } from './../../../models/Product.js';

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized access" });
    const deletedProduct = await Product.findOneAndDelete({
      _id: id,
      company_name: user.companyName,
    });

    if (!deletedProduct) return res.status(404).json({ error: "Product not found" });

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default deleteProduct;
