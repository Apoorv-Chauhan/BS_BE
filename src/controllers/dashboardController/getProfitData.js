import Bill from "../../models/Bill.js";

const getProfitData = async (req, res) => {
  try {
    const paidCount = await Bill.countDocuments({ paymentStatus: "Paid", createdAt: { $type: "date" } });
    console.log("Count of Paid bills with valid date:", paidCount);
    const period = req.body.period || "monthly";
    console.log("Period requested:", period);

    // Ensure only 'Paid' bills with valid date are included
    const matchStage = {
      paymentStatus: "Paid",
      createdAt: { $type: "date" }
    };

    // Determine how to group by date
    let groupByDate;
    if (period === "daily") {
      groupByDate = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
    } else if (period === "weekly") {
      groupByDate = {
        $dateToString: {
          format: "%G-W%V", // ISO week format (e.g., "2025-W23")
          date: "$createdAt"
        }
      };
    } else {
      groupByDate = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
    }

    const profitData = await Bill.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: groupByDate,
          totalSales: { $sum: "$totalAmount" },
          totalCost: { $sum: "$costPrice" }
        }
      },
      {
        $project: {
          date: "$_id",
          totalSales: 1,
          totalCost: 1,
          profit: { $subtract: ["$totalSales", "$totalCost"] },
          _id: 0
        }
      },
      { $sort: { date: 1 } }
    ]);

    console.log("Profit Data Output:", profitData);

    res.status(200).json({ success: true, data: profitData });
  } catch (error) {
    console.error("Aggregation error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export default getProfitData;
