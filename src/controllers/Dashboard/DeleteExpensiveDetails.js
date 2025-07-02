import expense from "../../models/Expense.js";

const deleteExpensiveDetail =async (req, res)=>{
    try{
        const id = req.params.id;
        if(!id ){
            return res.status(401).json({msg:"Id not available"});
        }

        const deleteExpenses =await expense.findByIdAndDelete(id);
            if(!deleteExpenses) {
                return res.status(400).json({msg:"Expenses not found "})
            }
            res.status(200).json({
                sucess:true,
                msg:"Expenses deleted successfully",
            });
        }catch(error){
            return res.status(500).json({msg:"Somthing went wrong "})
        }
    }
export default deleteExpensiveDetail;