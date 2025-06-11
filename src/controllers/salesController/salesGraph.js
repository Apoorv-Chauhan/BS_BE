import Bill from '../../models/Bill.js';
//import mongoose from 'mongoose';

// Get all customers
const salesGraph = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }
            const { type } = req.params; let record; let company_id = user._id;
            if(type=='daily'){
       
                        const today = new Date();
                        const dayIndex = today.getDay(); 
                        const partialWeek = [];
                        for (let i = 0; i <= dayIndex; i++) {
                            const date = new Date(today);
                            date.setDate(today.getDate() - dayIndex + i);

                            const formatted = date.toISOString().split('T')[0];
                            const targetDate = new Date(formatted);
                            const nextDate = new Date(targetDate);
                            nextDate.setDate(targetDate.getDate() + 1);
                        const count = await Bill.countDocuments({
                        createdAt: {
                            $gte: targetDate,
                            $lt: nextDate  
                        },
                        company_id: company_id
                        });
                                                    partialWeek.push(count);
                        record=partialWeek;
                        }

                    }else if(type=='monthly'){
                    const now = new Date();
                    const startOfYear = new Date(now.getFullYear(), 0, 1); // Jan 1st of current year

                    const result = await Bill.aggregate([
                    {
                        $match: {
                        company_id: company_id,
                        createdAt: { $gte: startOfYear }
                        }
                    },
                    {
                        $group: {
                        _id: {
                            year: { $year: "$createdAt" },
                            month: { $month: "$createdAt" }
                        },
                        count: { $sum: 1 }
                        }
                    },
                    {
                        $sort: {
                        "_id.year": 1,
                        "_id.month": 1
                        }
                    }
                    ]);const monthNames = [
                    "January", "February", "March", "April", "May", "June",
                    "July", "August", "September", "October", "November", "December"
                    ];

                    record = result.map(r => ({
                    month: `${monthNames[r._id.month - 1]} ${r._id.year}`,
                    count: r.count
                    }));

                        }
                            res.status(200).json({
                success: true,
                message: "Records retrieved successfully",
                record,
            });
        

      
    } catch (error) {
        console.error("Error retrieving Bill:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export default salesGraph;