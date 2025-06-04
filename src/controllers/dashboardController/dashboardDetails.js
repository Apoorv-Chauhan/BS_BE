import Bill from "../../models/Bill.js";
import Purchase from "../../models/Purchase.js";
import Customer from "../../models/Customer.js";

 const getDashboardDetails = async (req, res) => {
 
  const { date } = req.body;
  
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }
    const startOfDay=new Date(date)
    startOfDay.setHours(0,0,0,0)
    const endOfDay=new Date(date)
    endOfDay.setHours(23,59,59,999)
    
    const totalAmountFromBill = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id:null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromBill[0]?.totalAmount);

    const totalAmountFromPurchases = await Purchase.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id:null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromPurchases[0]?.totalAmount);

    const totalRevenue =
    (totalAmountFromBill[0]?.totalAmount || 0) +
    (totalAmountFromPurchases[0]?.totalAmount || 0);

     const customers=await Customer.find()
     const totalCustomers=customers.length
     console.log(totalCustomers);

     const totalProfitFromBill = await Bill.aggregate([
           {
             $match: {
               createdAt: { $gte: startOfDay, $lte: endOfDay },
             },
           },
           {
             $group: {
               _id: null,
               totalProfit: { $sum: "$totalProfit" },
             },
           },
         ]);
         console.log(totalProfitFromBill[0]?.totalProfit || 0);
         const totalProfit = totalProfitFromBill[0]?.totalProfit || 0; 
        
    return res
      .status(200)
      .json({
        message: "Dashboard data fetched successfully",
        totalRevenue,
        totalCustomers,
        totalProfit
      });
  } catch (error) {
    console.error(error)
    return res.status(500).json("Internal Server Error");
  }
};
export default getDashboardDetails