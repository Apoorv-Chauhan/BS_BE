import { Product } from "../../../models/Product.js";
import Purchase  from "../../../models/Purchase.js";



const deletePurchase =async (req, res) =>{
    try{
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: 'Unauthorized: User not found' });
        }
        const { id }= req.body;
        console.log(id);
        const purchase =await Purchase.findById(id);

        if(!purchase) {
           console.log(purchase);
            return res.status(404).json({msg:"No purchase Found with the given Reference"});
        }
        for(const item of purchase.items){
            const product = await Product.findOne({product_code:item.product_code});
            if(product){
                product.stock =(product.stock ||0)+(item.qty ||0);
                await product.save();
            }
        }
        await Purchase.findByIdAndDelete(id);
        res.status(200).json({msg:"Purchase  deleted sucessfully"});

        }catch(error){
            res.status(500).json({msg:"Something went wrong", error:error.message})
        }
}

export default deletePurchase;