import Purchase from '../../models/Purchase.js';
import PurchasesReturn from '../../models/PurchasesReturns.js';
import Bill from '../../models/Bill.js';
import {SalesReturn} from '../../models/SalesReturn.js';

const getRecentActivity = async (req, res) => {
  try {
      const { start } = req.params;
      const { end } = req.params;

        if (!start || !end) {
          return res.status(400).json({ message: 'Date parameter is required in URL' });
        }

        const startDate = new Date(start);
        startDate.setHours(0,0,0,0)
        const endDate = new Date(end);
        endDate.setHours(23,59,59,999)
        // endDate.setDate(endDate.getDate() + 1); // to include all entries of that date

        const [latestPurchases, latestPurchaseReturns, latestBills, latestSalesReturns] = await Promise.all([
          Purchase.find({ createdAt: { $gte: startDate, $lt: endDate } }).sort({ createdAt: -1 }).limit(2).select('bill_no Vendor_name createdAt totalAmount'),
          PurchasesReturn.find({ createdAt: { $gte: startDate, $lt: endDate } }).sort({ createdAt: -1 }).limit(2).select('bill_no Vendor_name createdAt totalAmount'),
          Bill.find({ createdAt: { $gte: startDate, $lt: endDate } }).sort({ createdAt: -1 }).limit(2).select('bill_no customer_name createdAt totalAmount'),
          SalesReturn.find({ createdAt: { $gte: startDate, $lt: endDate } }).sort({ createdAt: -1 }).limit(2).select('bill_no customer_name createdAt totalAmount'),
        ]);


    const formatData = (entries, type) =>
      entries.map((entry) => ({
        type: type,
        invoice: entry.bill_no, 
        name: entry.Vendor_name || entry.customer_name || '-',
        date: entry.createdAt,
        price: entry.totalAmount,
      }));

    const result = [
  ...formatData(latestPurchases, 'Purchase'),
  ...formatData(latestPurchaseReturns, 'Purchase Return'),
  ...formatData(latestBills, 'Sales'),
  ...formatData(latestSalesReturns, 'Sales Return'),
  ];


    res.status(200).json(result);
  } catch (err) {
    console.error('Error fetching latest bills:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export default getRecentActivity;
