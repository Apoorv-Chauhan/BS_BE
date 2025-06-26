import expense from "../../models/Expense.js";


const getAllExpenses =async(req, res)=>{
    try{
         const user1 = req.user;
       const { start } = req.params;
      const { end } = req.params;

        if (!start || !end) {
          return res.status(400).json({ message: 'Date parameter is required in URL' });
        }

        const startDate = new Date(start);
        startDate.setHours(0,0,0,0)
        const endDate = new Date(end);
        endDate.setHours(23,59,59,999)
        
        

    const ExpensiveDetails = await expense.find({ $and: [{ createdAt: { $gte: startDate, $lt: endDate } }, { createdBy: user1._id }] });
        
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