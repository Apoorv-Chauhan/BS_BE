import Purchase  from "../../../models/Purchase.js";



const deletePurchase =async (req, res) =>{
    try{
        const { id }= req.params;

        const deletePurchase =await Purchase.findByIdAndDelete({ id });

        if(!deletePurchase) {
            console.log(deletePurchase);
            return res.status(404).json({msg:"No purchase found with the given refernce"})
        }
        res.status(200).json({msg:"Purchase related sales and sales returns deleted sucessfully"});

        }catch(error){
            res.status(500).json({msg:"Something went wrong", error:error.message})
        }
}

export default deletePurchase;