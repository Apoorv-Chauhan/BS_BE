import QuantityManagement from '../../models/Quantity.js';
import { Product } from '../../models/Product.js';

const getNewInventory = async (req, res) => {
  const inputDate = new Date(req.params.date); 
  inputDate.setHours(0, 0, 0, 0);

  const nextDate = new Date(inputDate);
  nextDate.setDate(inputDate.getDate() + 1);

  try {
    const latestBills = await QuantityManagement.find({
      createdAt: { $gte: inputDate, $lt: nextDate },
    })
      .sort({ createdAt: -1 })
      .limit(5);

    let maxSellingPrice = 0;

    for (const bill of latestBills) {
      if (bill.type === "bulk") {
        let parsedItems;
        try {
          parsedItems = JSON.parse(bill.items);
        } catch (err) {
          parsedItems = [];
        }

        const items = Array.isArray(parsedItems) ? parsedItems : [parsedItems];
        let totalSellingPrice = 0;

        for (const item of items) {
          totalSellingPrice += item.selling_price || 0;
        }

        if (totalSellingPrice > maxSellingPrice) {
          maxSellingPrice = totalSellingPrice;
        }
      } else if (bill.type === "single") {
        const product = await Product.findOne({ product_code: bill.items });

        if (product && product.selling_price > maxSellingPrice) {
          maxSellingPrice = product.selling_price;
        }
      }
    }

    const result = [];

    for (const bill of latestBills) {
      let stockAvailability = 0;
      let sellingPrice = 0;

      if (bill.type === "bulk") {
        let parsedItems;
        try {
          parsedItems = JSON.parse(bill.items);
        } catch (err) {
          parsedItems = [];
        }

        const items = Array.isArray(parsedItems) ? parsedItems : [parsedItems];

        for (const item of items) {
          stockAvailability += item.stock || 0;
          sellingPrice += item.selling_price || 0;
        }
      } else if (bill.type === "single") {
        const product = await Product.findOne({ product_code: bill.items });

        if (product) {
          stockAvailability = product.stock || 0;
          sellingPrice = product.selling_price || 0;
        }
      }

      const percentage =
        maxSellingPrice > 0
          ? ((sellingPrice / maxSellingPrice) * 100).toFixed(0) + "%"
          : "0%";

      result.push({
        storeName: bill.name,
        billId: bill._id,
        createdAt: bill.createdAt,
        stockAvailability,
        sellingPrice,
        percentage,
      });
    }

    res.status(200).json(result);
  } catch (err) {
    console.error("Error fetching inventory:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export default getNewInventory;
