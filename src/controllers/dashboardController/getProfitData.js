import Bill from "../../models/Bill.js";

const getProfitData = async (req, res) => {
  try {
    const { period } = req.params;

    const now = new Date();
    let startDate;

    if (period === "weekly") {
      const currentDay = now.getDay(); 
      const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
      startDate = new Date(now);
      startDate.setDate(now.getDate() + distanceToMonday);
      startDate.setHours(0, 0, 0, 0);
    } else if (period === "monthly") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const endDate = new Date(); 
    console.log("Start Date:", startDate);
console.log("End Date:", endDate);



const result = await Bill.aggregate([
  {
    $match: {
     // paymentStatus: "Paid",
      createdAt: { $gte: startDate, $lte: endDate }
    }
  },
  {
    $group: {
      _id: null,
      totalProfit: { $sum: "$totalProfit" }
    }
  },
  {
    $project: {
      _id: 0,
      totalProfit: 1
    }
  }
]);

    console.log("Aggregation result:", result);


    res.status(200).json({
      success: true,
      period,
      totalProfit: result[0]?.totalProfit 
    });
  } catch (error) {
    console.error("Error in getProfitData:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export default getProfitData;