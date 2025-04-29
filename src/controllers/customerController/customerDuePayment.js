import DuePayment from '../../models/DuePayment.js';

const customerDuePayment = async (req, res) => {
  try {
    const { customerId, totalDue, paidDue, pendingDue, paymentMethod, status } = req.body;

  
    if (!customerId || !totalDue || !paidDue || !pendingDue || !paymentMethod) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newPayment = new DuePayment({
      customerId,
      totalDue,
      paidDue,
      pendingDue,
      paymentMethod,
      status: status || 'unpaid'
    });

    const savedPayment = await newPayment.save();

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: savedPayment
    });

  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({ success: false, message: 'Error in Customer Due Payment' });
  }
};

export default customerDuePayment;
