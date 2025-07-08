
import Purchase  from "../../models/Purchase.js";
export const getPurchaseList = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }

        let company_id = user._id;console.log(company_id);
        const { start,end } = req.body; 
        const fromDate = new Date(start);
        const toDate = new Date(end);
        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(23, 59, 59, 999); 
        const records = await Purchase.find({
           createdAt: { $gte: fromDate, $lte: toDate } ,company_id: company_id
        });
        console.log("Records Found:", records);

        if (!records.length) {
            return res.status(200).json({
                success: true,
                message: "No Purchase List found for the selected date range.",
                records: [],
            });
        }else{
            res.status(200).json({
                success: true,
                message: "Purchase List retrieved successfully",
                records,
            });
        }

        

      
    } catch (error) {
        console.error("Error retrieving Bill:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};