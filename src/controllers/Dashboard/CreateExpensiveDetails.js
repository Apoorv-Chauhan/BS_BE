import expense from "../../models/Expense.js";


const CreateExpensiveDetails= async (req, res)=>{
    try{
         const user1 = req.user;
         const companyid= user1._id ;
        const { expensiveName,amount,date }=req.body;

        if(!expensiveName || !amount || !date) {
            return res.status(400).json({msg:"All fields are required "});
        }

    
        const newExpense =new expense ({ 

            expensiveName:expensiveName,
            date:date, 
            amount:amount,
            createdBy:companyid
            
        });
        await newExpense.save();
        return res.status(200).json({msg:"Expensive details created succesfully" ,newExpense});
    }catch(error){
        console.log(error);
        return res.status(500).json({msg:"Server error"});
    }
}

export default  CreateExpensiveDetails;