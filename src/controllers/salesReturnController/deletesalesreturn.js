

import { SalesReturn } from "../../models/SalesReturn.js";
import { Product } from "../../models/Product.js";
const deleteSalesreturn= async (req, res) => {
  const billId = req.params.id;
console.log(billId);
  try {
    const bill = await SalesReturn.findById(billId);
    

    if (!bill) {
      return res.status(404).json({ message: 'SalesReturn  not found' });
    }

    
    for (const item of bill.items) {
      
      const product = await Product.findOne({product_code:item.product_code});
      console.log(item.product_code);

      if (product) {
        product.stock -= item.qty;
        await product.save();
      }
    }

    
    await SalesReturn.findByIdAndDelete(billId);

    res.status(200).json({ message: 'SalesReturn deleted' });
  } catch (error) {
    console.error('Error deleting bill:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


 export default deleteSalesreturn;
