import Bill from "../../models/Bill.js";
import { Product } from "../../models/Product.js";

const getTopSellingProducts = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const salesAggregation = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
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
      message: "Top selling products in the last 30 days (by percentage sold)",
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
