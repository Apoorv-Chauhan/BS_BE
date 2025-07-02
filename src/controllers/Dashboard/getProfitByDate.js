import Bill from "../../models/Bill.js";
// import Purchase from "../../models/Purchase.js";

const getProfitByDate = async (req, res) => {
  const { startDate } = req.body;
  const { endDate } = req.body;

  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const totalProfitFromBill = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: null,
          totalProfit: { $sum: "$totalProfit" },
        },
      },
    ]);
    console.log(totalProfitFromBill[0]?.totalProfit);
    // const totalAmountFromPurchases = await Purchase.aggregate([
    //   {
    //     $match: {
    //       createdAt: { $gte: start, $lte: end },
    //     },
    //   },
    //   {
    //     $group: {
    //       _id: null,
    //       totalAmount: { $sum: "$totalAmount" },
    //     },
    //   },
    // ]);
    // console.log(totalAmountFromPurchases[0]?.totalAmount);

    const totalProfit =
      (totalProfitFromBill[0]?.totalProfit || 0) 
    //   (totalAmountFromPurchases[0]?.totalAmount || 0);
    // console.log(totalRevenue);

    return res
      .status(200)
      .json({ message: "Gross Profit fetched successfully", totalProfit });
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error ");
  }
};
export default getProfitByDate;
