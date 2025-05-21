import PurchasesReturn from '../../../models/PurchasesReturns.js';
import {Product} from '../../../models/Product.js';
const deletePurchaseReturn= async (req, res) => {
  const billId = req.params.id;
console.log("id",billId);
  try {
    const bill = await PurchasesReturn.findById(billId);
    

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    
    for (const item of bill.items) {
      
      const product = await Product.findOne({product_code:item.product_code});
      console.log(item.product_code);

      if (product) {
        product.stock -= item.qty;
        await product.save();
      }
    }

    
    await PurchasesReturn.findByIdAndDelete(billId);

    res.status(200).json({ message: 'SalesReturn deleted' });
  } catch (error) {
    console.error('Error deleting bill:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


 export default deletePurchaseReturn;
