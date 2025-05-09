import DuePayment from '../../models/DuePayment.js';
import Customer from '../../models/Customer.js';
import Bill from '../../models/Bill.js';

const customerDuePayment = async (req, res) => {
  try {
    const { customerId, paidDue, pendingDue, paymentMethod, billNo } = req.body;

    if (paidDue < 0 || !paymentMethod) {
      return res.status(400).json({ message: 'Paid amount and payment method are required' });
    }

    let customer = null;
    let bill = null;

    if (billNo) {
      bill = await Bill.find({ billNo, todayPaymentDue: { $gt: 0 } }).sort({ createdAt: 1 });
      if (!bill) {
        return res.status(404).json({ success: false, message: 'Bill not found or has no due' });
      }
    }

    // Fetch customer (from param or via bill)
    if (customerId) {
      customer = await Customer.findById(customerId);
    } else if (bill && bill.customerId) {
      customer = await Customer.findById(bill.customerId);
    }

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // --- VALIDATE TOTAL DUE ---
    const billDue = bill ? bill.todayPaymentDue : 0;
    const customerDue = customer.Outstanding_Payable;

    if (paidDue > billDue && bill) {
      return res.status(400).json({ success: false, message: 'Paid amount exceeds bill due' });
    }

    if (paidDue > customerDue) {
      return res.status(400).json({ success: false, message: 'Paid amount exceeds customer due' });
    }

    // --- DEDUCT AMOUNTS ---
      bill.todayPaymentDue -= paidDue;
      bill.paidAmount += paidDue;
      await bill.save();

    customer.Outstanding_Payable -= paidDue;
    customer.Outstanding_Receivable += paidDue;
    await customer.save();

    // --- RECORD PAYMENT ---
    const newPayment = new DuePayment({
      customerId: customer._id,
      billNo,
      paidDue,
      paymentMethod,
      pendingDue
    });

    await newPayment.save();

    return res.status(200).json({
      success: true,
      message: 'Payment recorded and both records updated',
      updatedCustomer: customer,
      updatedBill: bill || null
    });

  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

export default customerDuePayment;
