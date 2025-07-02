import Bill from "../../models/Bill.js";
import Purchase from "../../models/Purchase.js";
import Customer from "../../models/Customer.js";
import {Product} from "../../models/Product.js"

 const getDashboardDetails = async (req, res) => {
 
  const range  = req.body.range !== undefined ? req.body.range : 10;
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }
    const startOfDay= new Date(req.params.startDate)
    startOfDay.setHours(0,0,0,0)
    const endOfDay = new Date(req.params.endDate);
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

     const customers = await Customer.find({
       createdAt: { $gte: startOfDay, $lte: endOfDay },
     });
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
        //  const totalProfit = totalProfitFromBill[0]?.totalProfit || 0; 

     const totalProfitFromPurchase = await Purchase.aggregate([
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
         console.log(totalProfitFromPurchase[0]?.totalProfit || 0);
         const totalProfit =
           totalProfitFromBill[0]?.totalProfit ||
           0 + totalProfitFromPurchase[0]?.totalProfit ||
           0; 

         const limitedAvailabilityProducts=await Product.aggregate([
          {
            $match: {
              stock: {  $lte: range },
            },
          },
         ])
         const limitedAvailabilityTotal = limitedAvailabilityProducts.length
        
    return res.status(200).json({
      message: "Dashboard data fetched successfully",
      totalRevenue,
      totalCustomers,
      totalProfit,
      limitedAvailabilityTotal,
      limitedAvailabilityProducts
    });
  } catch (error) {
    console.error(error)
    return res.status(500).json("Internal Server Error");
  }
};
export default getDashboardDetails