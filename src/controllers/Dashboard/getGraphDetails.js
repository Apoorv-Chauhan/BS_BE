// import Bill from "../../models/Bill.js";
// import Customer from "../../models/Customer.js";
// import Purchase from "../../models/Purchase.js";

// const getGraphDetails = async (req, res) => {
//   const { startDate } = req.params;
//   const { endDate } = req.params;

//   try {
//     const user = req.user;
//     if (!user) {
//       return res.status(401).json("User not found");
//     }

//     const getDayRange=(date)=>{
//         const start= new Date(date)
//         start.setHours(0,0,0,0)
//         const end=new Date(date)
//         end.setHours(23, 59, 59, 999);
//         return { start, end };
//     }
//  const {start:startstart,end:startend}=getDayRange(startDate)
//  const {start:endstart,end:endend}=getDayRange(endDate)

//     const totalAmountFromBill1 = await Bill.aggregate([
//       {
//         $match: {
         
//           createdAt: { $gte: startstart, $lte: startend },
//         },
//       },
//       {
//         $group: {
//           _id: null,
//           totalAmount: { $sum: "$totalAmount" },
//         },
//       },
//     ]);
//     console.log(totalAmountFromBill1[0]?.totalAmount || 0);
//     const totalAmountFromPurchases1 = await Purchase.aggregate([
//       {
//         $match: {
//           createdAt: { $gte: startstart, $lte: startend },
//         },
//       },
//       {
//         $group: {
//           _id: null,
//           totalAmount: { $sum: "$totalAmount" },
//         },
//       },
//     ]);
//     console.log(totalAmountFromPurchases1[0]?.totalAmount || 0);

//     const totalRevenue1 =
//       (totalAmountFromBill1[0]?.totalAmount || 0) +
//       (totalAmountFromPurchases1[0]?.totalAmount || 0); ;
//       console.log(totalRevenue1);


//     const totalAmountFromBill2 = await Bill.aggregate([
//       {
//         $match: {
//           createdAt: { $gte: endstart, $lte: endend },
//         },
//       },
//       {
//         $group: {
//           _id: null,
//           totalAmount: { $sum: "$totalAmount" },
//         },
//       },
//     ]);
//     console.log(totalAmountFromBill2[0]?.totalAmount || 0);
//     const totalAmountFromPurchases2 = await Purchase.aggregate([
//       {
//         $match: {
          
//           createdAt: { $gte: endstart, $lte: endend },
//         },
//       },
//       {
//         $group: {
//           _id: null,
//           totalAmount: { $sum: "$totalAmount" },
//         },
//       },
//     ]);
//     console.log(totalAmountFromPurchases2[0]?.totalAmount || 0);

//     const totalRevenue2 =
//       (totalAmountFromBill2[0]?.totalAmount || 0) +
//       (totalAmountFromPurchases2[0]?.totalAmount || 0); ;
//       console.log(totalRevenue2);

// let revenuePercentage;
// if (totalRevenue1 == 0) {
//   revenuePercentage = totalRevenue2*100;
//   console.log(revenuePercentage);
// } else {
//   revenuePercentage = ((totalRevenue2 - totalRevenue1) / totalRevenue1) * 100;
//   console.log(revenuePercentage);
// }


// const totalProfitFromBill1 = await Bill.aggregate([
//   {
//     $match: {
//       createdAt: { $gte: startstart, $lte: startend },
//     },
//   },
//   {
//     $group: {
//       _id: null,
//       totalProfit: { $sum: "$totalProfit" },
//     },
//   },
// ]);
// console.log(totalProfitFromBill1[0]?.totalProfit || 0);
// const totalProfitFromPurchases1 = await Purchase.aggregate([
//   {
//     $match: {
//       createdAt: { $gte: startstart, $lte: startend },
//     },
//   },
//   {
//     $group: {
//       _id: null,
//       totalProfit: { $sum: "$totalProfit" },
//     },
//   },
// ]);
// console.log(totalProfitFromPurchases1[0]?.totalProfit || 0);

// let totalProfit1 =
//   (totalProfitFromBill1[0]?.totalProfit || 0) +
//   (totalProfitFromPurchases1[0]?.totalProfit || 0);
// console.log(totalProfit1);

// const totalProfitFromBill2 = await Bill.aggregate([
//   {
//     $match: {
//       createdAt: { $gte: endstart, $lte: endend },
//     },
//   },
//   {
//     $group: {
//       _id: null,
//       totalProfit: { $sum: "$totalProfit" },
//     },
//   },
// ]);
// console.log(totalProfitFromBill2[0]?.totalProfit || 0);
// const totalProfitFromPurchases2 = await Purchase.aggregate([
//   {
//     $match: {
//       createdAt: { $gte: endstart, $lte: endend },
//     },
//   },
//   {
//     $group: {
//       _id: null,
//       totalProfit: { $sum: "$totalProfit" },
//     },
//   },
// ]);
// console.log(totalProfitFromPurchases2[0]?.totalProfit || 0);

// const totalProfit2 =
//   (totalProfitFromBill2[0]?.totalProfit || 0) +
//   (totalProfitFromPurchases2[0]?.totalProfit || 0);
// console.log(totalProfit2);
// let profitPercentage;
// if(totalProfit1==0){
//    profitPercentage=totalProfit2*100
//   console.log(profitPercentage);
// }else{
//    profitPercentage = ((totalProfit2 - totalProfit1) / totalProfit1) * 100;
//   console.log(profitPercentage);
// }

// const customers1 = await Customer.find({
//   createdAt: { $gte: startstart, $lte: startend }
// });
// const totalCustomers1=customers1.length
// console.log(totalCustomers1);

// const customers2 = await Customer.find({
//   createdAt: { $gte: endstart, $lte: endend }
// });
// const totalCustomers2=customers2.length
// console.log(totalCustomers2);
// let customerPercentage;
// if(totalCustomers1==0){
// customerPercentage=totalCustomers2*100
// console.log(customerPercentage);
// }else{
//   customerPercentage=((totalCustomers2-totalCustomers1)/totalCustomers1)*100
//  console.log(customerPercentage);

// }






      
//     return res
//       .status(200)
//       .json({
//         message: "Graph Data fetched successfully",
//         totalRevenue1,
//         totalRevenue2,
//         revenuePercentage,
//         totalProfit1,
//         totalProfit2,
//         profitPercentage,
//         totalCustomers1,
//         totalCustomers2,
//         customerPercentage
//       });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json("Internal Server Error");
//   }
// };
// export default getGraphDetails;


import Bill from "../../models/Bill.js";
import Customer from "../../models/Customer.js";
import Purchase from "../../models/Purchase.js";

const getGraphDetails = async (req, res) => {
  const { startDate, endDate } = req.params;

  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }

    // Parse date strings in local time
    const parseLocalDate = (dateStr) => {
      const [year, month, day] = dateStr.split("-").map(Number);
      const date = new Date(year, month - 1, day);
      date.setHours(0, 0, 0, 0);
      return date;
    };

    const formatDate = (date) => {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(date.getDate()).padStart(2, "0")}`;
    };

    const start = parseLocalDate(startDate);
    const end = parseLocalDate(endDate);
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    const graphData = [];

    const currentDate = new Date(start);
    currentDate.setHours(0, 0, 0, 0);

    const endDateObj = new Date(end);
    endDateObj.setHours(0, 0, 0, 0);

    const isWeekly = daysDiff > 31;

    while (currentDate <= endDateObj) {
      const rangeStart = new Date(currentDate);
      const rangeEnd = new Date(currentDate);

      if (isWeekly) {
        rangeEnd.setDate(rangeEnd.getDate() + 6);
        if (rangeEnd > endDateObj) rangeEnd.setTime(endDateObj.getTime());
      }

      rangeStart.setHours(0, 0, 0, 0);
      rangeEnd.setHours(23, 59, 59, 999);

      const [billRevenue] = await Bill.aggregate([
        { $match: { createdAt: { $gte: rangeStart, $lte: rangeEnd } } },
        { $group: { _id: null, totalAmount: { $sum: "$totalAmount" } } },
      ]);

      const [purchaseRevenue] = await Purchase.aggregate([
        { $match: { createdAt: { $gte: rangeStart, $lte: rangeEnd } } },
        { $group: { _id: null, totalAmount: { $sum: "$totalAmount" } } },
      ]);

      const totalRevenue =
        (billRevenue?.totalAmount || 0) + (purchaseRevenue?.totalAmount || 0);

      const [billProfit] = await Bill.aggregate([
        { $match: { createdAt: { $gte: rangeStart, $lte: rangeEnd } } },
        { $group: { _id: null, totalProfit: { $sum: "$totalProfit" } } },
      ]);

      const [purchaseProfit] = await Purchase.aggregate([
        { $match: { createdAt: { $gte: rangeStart, $lte: rangeEnd } } },
        { $group: { _id: null, totalProfit: { $sum: "$totalProfit" } } },
      ]);

      const totalProfit =
        (billProfit?.totalProfit || 0) + (purchaseProfit?.totalProfit || 0);

      const customerCount = await Customer.countDocuments({
        createdAt: { $gte: rangeStart, $lte: rangeEnd },
      });

      const label = isWeekly
        ? `${formatDate(rangeStart)} to ${formatDate(rangeEnd)}`
        : formatDate(rangeStart);

      graphData.push({
        date: label,
        revenue: totalRevenue,
        profit: totalProfit,
        customers: customerCount,
      });

      // Advance current date
      currentDate.setDate(currentDate.getDate() + (isWeekly ? 7 : 1));
    }

    return res.status(200).json({
      message: "Graph data fetched successfully",
      data: graphData,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error");
  }
};

export default getGraphDetails;
