import mongoose from 'mongoose';
import DuePayment from '../../../models/DuePayment.js'; 

const getCustomerDue = async (req, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, message: 'Unauthorized: User not found' });
  }
  let { customerId } = req.params;
  customerId = new mongoose.Types.ObjectId(customerId)

  if (!customerId) {
    return res.status(400).json({ error: 'customerId is required' });
  }

  try {
    const payments = await DuePayment.find({customerId:customerId });
    if (payments.length === 0) {
      return res.status(404).json({ message: 'No due payments found for this customer' });
    }
    res.status(200).json(payments);
  } catch (error) {
    console.error('Error fetching due payments:', error);
    res.status(500).json({ error: 'Failed to fetch due payments' });
  }
};
export default getCustomerDue;

