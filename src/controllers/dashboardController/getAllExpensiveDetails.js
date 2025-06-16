import expense from "../../models/Expense.js";


const getAllExpenses =async(req, res)=>{
    try{
       
    const ExpensiveDetails = await expense.find();
        
    if(!ExpensiveDetails.length) {
            return res.status(400).json({msg:"No Expenses found"});
        }

        return res.status(200).json({msg:"ExpensiveDetails Retrived successfully",
            date:ExpensiveDetails,
        });
    }catch(error){
        console.log(error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
    }

};

export default getAllExpenses;