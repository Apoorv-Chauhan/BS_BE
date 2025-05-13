
import Bill from "../../models/Bill.js";
import {Product} from "../../models/Product.js";
const deleteSales= async (req, res) => {
  const id  = req.params.id;
  console.log(typeof(id) );

  try {
    
    const bill = await Bill.findById(id );
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    const {p_name, qty } = bill;
    

    
    const product = await Product.findOneAndUpdate(
      {p_name },
      { $inc: { qty:+ qty } },
      { new: true }
    );
    console.log(p_name);
    console.log(qty);

    if (!product) {
      return res.status(404).json({ message: 'Product not found in inventory' });
    }

   
    await Bill.findByIdAndDelete(id );

    res.json({
      message: 'Bill deleted and product qty restored',
      restoredProduct: product
    });

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error });
  }
};

export default deleteSales;

