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
  startDate.setHours(0, 0, 0, 0)
  const endDate = new Date(end);
  endDate.setHours(23, 59, 59, 999)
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
  try {
    const { id } = req.params;

    const deleted = await QuantityManagement.findByIdAndDelete(id) || await Product.findByIdAndDelete(id);
    console.log("Deleted inventory:", id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }

    res.status(200).json({ success: true, message: 'Inventory deleted successfully' });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};


// PUT /api/inventory/:billId
export const editInventory = async (req, res) => {
  try {
    const { billId } = req.params;
    const { storeName, stockAvailability, sellingPrice } = req.body;

    const bill = await QuantityManagement.findById(billId);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }

    bill.name = storeName;

    if (bill.type === 'bulk') {
      let items = [];
      try {
        items = JSON.parse(bill.items);
        items = Array.isArray(items) ? items : [items];
      } catch (err) {
        return res.status(400).json({ success: false, message: 'Invalid items format' });
      }

      for (let item of items) {
        item.stock = stockAvailability;
        item.selling_price = sellingPrice;
      }

      bill.items = JSON.stringify(items);

    } else if (bill.type === 'single') {
      const product = await Product.findOne({ product_code: bill.items });
      if (!product) {
        return res.status(404).json({ success: false, message: 'Related product not found in Product model' });
      }

      product.stock = stockAvailability;
      product.selling_price = sellingPrice;
      await product.save();
    }

    const updatedBill = await bill.save();

    res.status(200).json({
      success: true,
      message: 'Inventory updated successfully',
      data: updatedBill
    });

  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

