import Bill from "../../models/Bill.js";
import Purchase from "../../models/Purchase.js";

const getRevenueByPeriod = async (req, res) => {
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

    const totalAmountFromBill = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end},
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromBill[0]?.totalAmount);
    const totalAmountFromPurchases = await Purchase.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromPurchases[0]?.totalAmount);

    const totalRevenue =
      (totalAmountFromBill[0]?.totalAmount || 0) +
      (totalAmountFromPurchases[0]?.totalAmount || 0); ;
      console.log(totalRevenue);
      
    return res
      .status(200)
      .json({ message: "Bills fetched successfully", totalRevenue });
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error");
  }
};
export default getRevenueByPeriod;
