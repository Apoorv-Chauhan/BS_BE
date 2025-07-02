import Bill from "../../models/Bill.js";
import { Product } from "../../models/Product.js";

const getTopSellingProducts = async (req, res) => {
  try {
    const startDate =new Date(req.params.startDate);
    const endDate =new Date(req.params.endDate);

    if (!startDate||!endDate) {
      return res.status(400).json({ msg: "Date is required in query" });
    }
        // console.log("Requested Date:", dateParams);
        // const today = new Date(dateParams);
    
    const start =new Date(startDate.setHours(0, 0, 0, 0));
    const end =new Date(endDate.setHours(23, 59, 59, 999));
    
   // thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const salesAggregation = await Bill.aggregate([
      {
        $match: {
         createdAt: {
            $gte: start,
            $lte: end,
        }
      },
    },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product_code",
          totalSold: { $sum: "$items.qty" },
        },
      },
    ]);

    const salesMap = {};
    salesAggregation.forEach((sale) => {
      if (sale.id !== null) {
        salesMap[sale._id] = sale.totalSold;
      }
    });

    const productCodes = Object.keys(salesMap);
     if (productCodes.length === 0) {
      return res.status(200).json({
        success: true,
        message: `No product sales found on ${dateParams}`,
        data: [],
      });
    }
    const products = await Product.find({
      product_code: { $in: productCodes },
    });

    const result = products
      .map((product) => {
        const sold = salesMap[product.product_code] || 0;
        const totalHandled = sold + product.stock;
        if (totalHandled <= 0) return null;

        const soldPercentage = (sold / totalHandled) * 100;
        console.log(soldPercentage, "sold", sold, "totalHandled", totalHandled);
        return {
          _id: product._id,
          pname: product.pname,
          product_code: product.product_code,
          brand: product.brand?.name || null,
          category: product.category?.name || null,
          totalSold: sold,
          stock: product.stock,
          soldPercentage: soldPercentage.toFixed(2),
          selling_price: product.selling_price,
          stock_last_update: product.stock_last_update,
        };
      })
      .filter((item) => item !== null)
      .sort((a, b) => b.soldPercentage - a.soldPercentage);

    res.status(200).json({
      success: true,
      message: `Top selling products between ${startDate} and ${endDate} (by percentage sold)`,
      data: result,
    });
  } catch (error) {
    console.error("Error getting top selling products:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching top selling products",
    });
  }
};

export default getTopSellingProducts;
