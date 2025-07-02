import expense from "../../models/Expense.js";


const UpdateExpensiveDetails = async (req,res)=>{
    try{
        const id =req.params.id;

        const { expensiveName, amount, date }= req.body;

        if( !expensiveName || !amount || !date) {
            return res.status(400).json({msg:"All fields are required "});
     }
        const UpdateExpense =await expense. findByIdAndUpdate(
            id, 
            {expensiveName, amount, date }, 
            {new:true} 
              );
    if(!UpdateExpense) {
        console.log("Update failed. Expense not found for ID:", id);
        return res.status(404).json({msg:"Expense Not Found "});
    }
        return res.status(200).json({
        success:true,
        msg:"expensive details updated successfully",
        expense:UpdateExpense,
    });


    }catch(error){
        return res.status(500).json({msg:"Something went wrong "});
    }
};

export default UpdateExpensiveDetails;