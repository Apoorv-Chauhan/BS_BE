import Bill from "../../models/Bill.js";
import Customer from "../../models/Customer.js";
import Purchase from "../../models/Purchase.js";

const getGraphDetails = async (req, res) => {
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
    console.log(totalAmountFromBill1[0]?.totalAmount || 0);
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
    console.log(totalAmountFromPurchases1[0]?.totalAmount || 0);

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
    console.log(totalAmountFromBill2[0]?.totalAmount || 0);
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

let revenuePercentage;
if (totalRevenue1 == 0) {
  revenuePercentage = totalRevenue2*100;
  console.log(revenuePercentage);
} else {
  revenuePercentage = ((totalRevenue2 - totalRevenue1) / totalRevenue1) * 100;
  console.log(revenuePercentage);
}


const totalProfitFromBill1 = await Bill.aggregate([
  {
    $match: {
      createdAt: { $gte: startstart, $lte: startend },
    },
  },
  {
    $group: {
      _id: null,
      totalProfit: { $sum: "$totalProfit" },
    },
  },
]);
console.log(totalProfitFromBill1[0]?.totalProfit || 0);
const totalProfitFromPurchases1 = await Purchase.aggregate([
  {
    $match: {
      createdAt: { $gte: startstart, $lte: startend },
    },
  },
  {
    $group: {
      _id: null,
      totalProfit: { $sum: "$totalProfit" },
    },
  },
]);
console.log(totalProfitFromPurchases1[0]?.totalProfit || 0);

let totalProfit1 =
  (totalProfitFromBill1[0]?.totalProfit || 0) +
  (totalProfitFromPurchases1[0]?.totalProfit || 0);
console.log(totalProfit1);

const totalProfitFromBill2 = await Bill.aggregate([
  {
    $match: {
      createdAt: { $gte: endstart, $lte: endend },
    },
  },
  {
    $group: {
      _id: null,
      totalProfit: { $sum: "$totalProfit" },
    },
  },
]);
console.log(totalProfitFromBill2[0]?.totalProfit || 0);
const totalProfitFromPurchases2 = await Purchase.aggregate([
  {
    $match: {
      createdAt: { $gte: endstart, $lte: endend },
    },
  },
  {
    $group: {
      _id: null,
      totalProfit: { $sum: "$totalProfit" },
    },
  },
]);
console.log(totalProfitFromPurchases2[0]?.totalProfit || 0);

const totalProfit2 =
  (totalProfitFromBill2[0]?.totalProfit || 0) +
  (totalProfitFromPurchases2[0]?.totalProfit || 0);
console.log(totalProfit2);
let profitPercentage;
if(totalProfit1==0){
   profitPercentage=totalProfit2*100
  console.log(profitPercentage);
}else{
   profitPercentage = ((totalProfit2 - totalProfit1) / totalProfit1) * 100;
  console.log(profitPercentage);
}

const customers1 = await Customer.find({
  createdAt: { $gte: startstart, $lte: startend }
});
const totalCustomers1=customers1.length
console.log(totalCustomers1);

const customers2 = await Customer.find({
  createdAt: { $gte: endstart, $lte: endend }
});
const totalCustomers2=customers2.length
console.log(totalCustomers2);
let customerPercentage;
if(totalCustomers1==0){
customerPercentage=totalCustomers2*100
console.log(customerPercentage);
}else{
  customerPercentage=((totalCustomers2-totalCustomers1)/totalCustomers1)*100
 console.log(customerPercentage);

}






      
    return res
      .status(200)
      .json({
        message: "Graph Data fetched successfully",
        totalRevenue1,
        totalRevenue2,
        revenuePercentage,
        totalProfit1,
        totalProfit2,
        profitPercentage,
        totalCustomers1,
        totalCustomers2,
        customerPercentage
      });
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error");
  }
};
export default getGraphDetails;
