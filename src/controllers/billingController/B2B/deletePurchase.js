import Purchase  from "../../../models/Purchase.js";
import { SalesReturn } from "../../../models/SalesReturn.js";


const deletePurchase =async (req, res) =>{
    try{
        const { referenceCode }= req.params;

        const deletePurchase =await Purchase.findOneAndDelete({ refferenceCode });

        if(!deletePurchase) {
            return res.status(404).json({msg:"No purchase found with the given refernce"})
        }
        await sales.deleteMany({ referenceCode });
        await SalesReturn.deleteMany({ referenceCode });

        res.status(200).json({msg:"Purchase related sales and sales returns deleted sucessfully"});

        }catch(error){
            res.status(500).json({msg:"Something went wrong", error:error.message})
        }
}

export default deletePurchase;