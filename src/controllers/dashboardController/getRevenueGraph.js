import Bill from "../../models/Bill.js";
import Purchase from "../../models/Purchase.js";

const getRevenueGraph = async (req, res) => {
  const { startDate } = req.params;
  const { endDate } = req.params;

  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }

    const getDayRange=(date)=>{
        const start= new Date(date)
        start.setHours(0,0,0,0)
        const end=new Date(date)
        end.setHours(23, 59, 59, 999);
        return { start, end };
    }
 const {start:startstart,end:startend}=getDayRange(startDate)
 const {start:endstart,end:endend}=getDayRange(endDate)

    const totalAmountFromBill1 = await Bill.aggregate([
      {
        $match: {
         
          createdAt: { $gte: startstart, $lte: startend },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromBill1[0]?.totalAmount);
    const totalAmountFromPurchases1 = await Purchase.aggregate([
      {
        $match: {
          createdAt: { $gte: startstart, $lte: startend },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromPurchases1[0]?.totalAmount);

    const totalRevenue1 =
      (totalAmountFromBill1[0]?.totalAmount || 0) +
      (totalAmountFromPurchases1[0]?.totalAmount || 0); ;
      console.log(totalRevenue1);


    const totalAmountFromBill2 = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: endstart, $lte: endend },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromBill2[0]?.totalAmount);
    const totalAmountFromPurchases2 = await Purchase.aggregate([
      {
        $match: {
          
          createdAt: { $gte: endstart, $lte: endend },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(totalAmountFromPurchases2[0]?.totalAmount || 0);

    const totalRevenue2 =
      (totalAmountFromBill2[0]?.totalAmount || 0) +
      (totalAmountFromPurchases2[0]?.totalAmount || 0); ;
      console.log(totalRevenue2);


const percentage = ((totalRevenue2 - totalRevenue1) / totalRevenue1) * 100;
console.log(percentage);





      
    return res
      .status(200)
      .json({
        message: "Bills fetched successfully",
        totalRevenue1,
        totalRevenue2,
        percentage
      });
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error");
  }
};
export default getRevenueGraph;
