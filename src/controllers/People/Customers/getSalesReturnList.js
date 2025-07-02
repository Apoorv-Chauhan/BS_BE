import { SalesReturn } from "../../../models/SalesReturn.js";

// Get all customers
const getSalesReturnList = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        let company_id = user._id;
        let {customer_id} = req.body;
        const { start,end } = req.body; 
        const fromDate = new Date(start);
        const toDate = new Date(end);
        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(23, 59, 59, 999); 
        const records = await SalesReturn.find({
           createdAt: { $gte: fromDate, $lte: toDate } ,company_id: company_id,customer_id:customer_id
        });
        if (!records.length) {
            return res.status(200).json({ success: false, error: "No Sales Returns found for this user"});
        }else{
            res.status(200).json({
                success: true,
                message: "Sales Returns Record retrieved successfully for Selected Customer",
                records,
            });
        }

        

      
    } catch (error) {
        console.error("Error retrieving Sales:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default getSalesReturnList;