import vendorDue from '../../../models/vendorDue.js';

const getVendorDue = async (req, res) => {
  try {
    const user = req.user;
     if (!user) {
        return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
      }
    const { vendorId } = req.params;

    if (!vendorId) {
      return res.status(400).json({ message: 'Vendor ID is required in the request body.' });
    }

    const dues = await vendorDue.find({ vendorId: vendorId });

    if (!dues || dues.length === 0) {
      return res.status(404).json({ message: 'No dues found for this vendor.' });
    }

    return res.status(200).json(dues);
  } catch (error) {
    console.error('Error fetching vendor dues:', error);
    return res.status(500).json({ message: 'Server error while fetching vendor dues.' });
  }
};
export default getVendorDue;
