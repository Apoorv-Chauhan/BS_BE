import Bill from "../../models/Bill.js";
import Purchase from "../../models/Purchase.js";

const getTotalRevenue = async (req, res) => {

  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }

    const totalAmountFromBill = await Bill.aggregate([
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
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromPurchases[0]?.totalAmount);

    const totalRevenue =
     ( totalAmountFromBill[0]?.totalAmount ||
      0) + (totalAmountFromPurchases[0]?.totalAmount ||
      0);
    return res
      .status(200)
      .json({ message: "Bills fetched successfully", totalRevenue });
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error");
  }
};
export default getTotalRevenue;
