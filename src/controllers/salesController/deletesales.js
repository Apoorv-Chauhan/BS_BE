import Bill from "../../models/Bill.js";
import { Product } from "../../models/Product.js";
import mongoose from "mongoose";

const deleteSales = async (req, res) => {
  const billId =req.params.id;
  console.log("billId:" ,billId);
  
  if (!mongoose.Types.ObjectId.isValid(billId)) {
    //console.log(billId);
    return res.status(400).json({ message: "Invalid bill ID" });
  }
  
  try {
    const bill = await Bill.findById(billId);
    console.log("bill found:", bill);

    if (!bill) {
      console.log(bill);
      return res.status(404).json({ message: "Bill not found" });
    }

    for (const item of bill.items) {
      const product = await Product.findOne({
        product_code: item.product_code,
      });
      console.log(item.product_code);

      if (product) {
        product.stock += item.qty;
        await product.save();
      }
    }

    await Bill.findByIdAndDelete(billId);

    res
      .status(200)
      .json({ message: "Bill deleted and products returned to stock" });
  } catch (error) {
    console.error("Error deleting bill:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export default deleteSales;
