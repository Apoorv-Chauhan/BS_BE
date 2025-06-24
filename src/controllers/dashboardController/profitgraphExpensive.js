import expense from "../../models/Expense.js"

const getDailyExpenseGraph = async (req, res)=>{
    try{

        const startDate =new Date(req.params.startDate);
        const endDate =new Date(req.params.endDate);

        if(!startDate || !endDate) {
            return res.status(400).json({msg:"Date is required in query"});
        }

        // const today =new Date(date);
        const start = new Date(startDate.setHours(0, 0, 0, 0));
        const end =new Date(endDate.setHours(23, 59, 59, 999));

        const data = await expense.aggregate([
            {
               $match:{
                date: { $gte: start, $lte: end }
               } 
            },
            {
                $group:{
                    _id:"$expensiveName",
                    totalAmount: { $sum: "$amount" }
                }
            },
            {
                $project: {
                    _id:0,
                    name:"$_id",
                    totalAmount:1
                }
            }
        ]);
        const total = data.reduce((acc, curr)=> acc + curr.totalAmount, 0);

        return res.status(200).json({
            startDate,
            endDate,
            totalExpenses: total,
            data
        });

    }catch(error){
        console.log(error);
        
        return res.status(500).json({msg:"Internal Server Error"});
    }
};

    export default getDailyExpenseGraph;







