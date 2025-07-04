import PurchasesReturn from '../../models/PurchasesReturns.js';
import { Product } from '../../models/Product.js';

const deletePurchaseReturn = async (req, res) => {
  const billId = req.params.id;

  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
    }

    const bill = await PurchasesReturn.findById(billId);
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    // Loop through each item in the bill to update product stock
    for (const item of bill.items) {
      const product = await Product.findOne({ product_code: item.product_code });

      if (product) {
        product.stock -= item.qty; // Reduce stock since it's a return
        await product.save();
      }
    }

    // Delete the purchase return bill
    await PurchasesReturn.findByIdAndDelete(billId);

    res.status(200).json({ message: 'Purchase Return deleted successfully' });
  } catch (error) {
    console.error('Error deleting purchase return:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export default deletePurchaseReturn;
