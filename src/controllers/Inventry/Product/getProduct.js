import { Product } from "../../../models/Product.js";

const getAllProducts = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: "Unauthorized access" });
    }

    const products = await Product.find();

    res.status(200).json({ products });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};



export  {getAllProducts};
