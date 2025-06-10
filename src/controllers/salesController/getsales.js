import Bill from '../../models/Bill.js';
//import mongoose from 'mongoose';

// Get all customers
const getsalesrecord = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        let company_id = user._id;console.log(company_id);
        const { start,end } = req.params; 
        const fromDate = new Date(start);
        const toDate = new Date(end);
        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(23, 59, 59, 999); 
        const records = await Bill.find({
           createdAt: { $gte: fromDate, $lte: toDate } ,company_id: company_id
        });
        if (!records.length) {
            return res.status(200).json({
                success: true,
                message: "No bills found for the selected date range.",
                records: [],
            });
        }else{
            res.status(200).json({
                success: true,
                message: "Bill retrieved successfully",
                records,
            });
        }

        

      
    } catch (error) {
        console.error("Error retrieving Bill:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default getsalesrecord;