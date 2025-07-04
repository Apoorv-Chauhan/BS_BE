import QuantityManagement from '../../models/Quantity.js';
import { Product } from '../../models/Product.js';

export const getNewInventory = async (req, res) => {
   const user1 = req.user;
       const { start } = req.params;
      const { end } = req.params;

        if (!start || !end) {
          return res.status(400).json({ message: 'Date parameter is required in URL' });
        }

        const startDate = new Date(start);
        startDate.setHours(0,0,0,0)
        const endDate = new Date(end);
        endDate.setHours(23,59,59,999)
  try {
    const latestBills = await QuantityManagement.find({ $and: [{ createdAt: { $gte: startDate, $lt: endDate } }, { createdBy: user1._id }] })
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

// DELETE /api/inventory/:billId


export const deleteInventory = async (req, res) => {
  const { billId } = req.params;
  const user = req.user;

  try {
    const result = await QuantityManagement.findOneAndDelete({
      _id: billId,
      //createdBy: user._id
    });

    if (!result) {
      return res.status(404).json({ message: "Bill not found" });
    }

    res.status(200).json({ message: "Inventory entry deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
