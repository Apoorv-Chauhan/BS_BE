import Bill from '../../models/Bill.js';
// import mongoose from 'mongoose';

const salesGraph = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const { type } = req.params;
        let record;
        const company_id = user._id;

        if (type === 'daily') {
           const today = new Date();
const dayIndex = today.getDay(); // 0 = Sunday
const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const partialWeek = [];

for (let i = 0; i <= dayIndex; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - dayIndex + i);
    date.setHours(0, 0, 0, 0);

    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 1);

    const count = await Bill.countDocuments({
        createdAt: {
            $gte: date,
            $lt: nextDate
        },
        company_id: company_id
    });

    partialWeek.push({
        day: date.toISOString().split('T')[0], // e.g. "2025-06-09"
        dayName: dayNames[date.getDay()],      // e.g. "Monday"
        count
    });
}

record = partialWeek;

        } else if (type === 'monthly') {
            const now = new Date();
            const year = now.getFullYear();
            const startOfYear = new Date(year, 0, 1);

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
            ]);

            const monthNames = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
            ];

            const resultMap = new Map();
            result.forEach(r => {
                resultMap.set(r._id.month, r.count);
            });

            record = [];
            for (let i = 1; i <= 12; i++) {
                record.push({
                    month: `${monthNames[i - 1]}`,
                    count: resultMap.get(i) || 0
                });
            }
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