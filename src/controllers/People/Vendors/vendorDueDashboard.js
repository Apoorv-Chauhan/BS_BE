import Vendor from '../../../models/Vendor.js';

const vendorDueDashboard = async (req, res) => {
  try {
    const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: 'Unauthorized: User not found' });
        }
    const vendors = await Vendor.find();

    let vendorDue = 0;
    let dueToVendor = 0;

    vendors.forEach(vendor => {
      vendorDue += vendor.Outstanding_Payable || 0;
      dueToVendor += vendor.Outstanding_Receivable || 0;
    });

    const totalOutstanding = vendorDue + dueToVendor;

    const vendorDuePercentage = totalOutstanding ? ((vendorDue / totalOutstanding) * 100).toFixed(2) : 0;
    const dueToVendorPercentage = totalOutstanding ? ((dueToVendor/ totalOutstanding) * 100).toFixed(2) : 0;

    res.status(200).json({
      vendorDue,
      dueToVendor,
      totalOutstanding,
      percentages: {
        customerDue: `${vendorDuePercentage}%`,
        dueToCustomer: `${dueToVendorPercentage}%`
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Error fetching outstanding payments', error });
  }
};

export default vendorDueDashboard;
