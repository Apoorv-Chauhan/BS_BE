import DuePayment from '../../../models/DuePayment.js';
import Customer from '../../../models/Customer.js';
import Bill from '../../../models/Bill.js';

const customerDuePayment = async (req, res) => {
  try {
    const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }
    const { billNo, paidDue, paymentMethod, pendingDue = 0, date, } = req.body;
    const{customerId}=req.body    

    if (!paidDue || paidDue <= 0 || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount and payment method are required',
      });
    }

    let customer = null;
   // let bill = null;
   const paymentDate = date? new Date(date) : new Date();

    if (billNo) {
    const  bill = await Bill.findOne({bill_no: billNo });
      if (!bill || bill.todayPaymentDue <= 0) {
        return res.status(404).json({
          success: false,
          message: 'Bill not found or has no due amount',
        });
      }
     
      const customer = await Customer.findOne({_id:bill.customer_id});
      console.log(customer);
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      if (paidDue > bill.todayPaymentDue || paidDue > customer.Outstanding_Payable) {
        return res.status(400).json({
          success: false,
          message: 'Paid amount exceeds bill or customer due',
        });
      }
      bill.todayPaymentDue -= paidDue;
      bill.paidAmount += paidDue;
      await bill.save();
      console.log('bill');
      // console.log('Bill updated:', bill.todayPaymentDue);
      // console.log('Paid amount:', bill.paidAmount);

      customer.Outstanding_Payable -= paidDue;
      customer.Outstanding_Receivable += paidDue;
      await customer.save();

      const newPayment = new DuePayment({
        customerId: customer._id,
        billNo,
        paidDue,
        paymentMethod,
        pendingDue,
        date: paymentDate,
      });
      await newPayment.save();

      return res.status(200).json({
        success: true,
        message: 'Payment recorded for specific bill',
        updatedCustomer: customer,
        updatedBill: bill,
      });
    }

    if (customerId) {
      customer = await Customer.findById(customerId);
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }

      if (paidDue > customer.Outstanding_Payable) {
        return res.status(400).json({
          success: false,
          message: 'Paid amount exceeds customer due',
        });
      }

      let remaining = paidDue;
      const unpaidBills = await Bill.find({customer_id: customerId,todayPaymentDue: { $gt: 0 },}).sort({ createdAt: 1 });

      for (const billItem of unpaidBills) {
        if (remaining <= 0) break;

        const deductAmount = Math.min(remaining, billItem.todayPaymentDue);
        billItem.todayPaymentDue -= deductAmount;
        billItem.paidAmount += deductAmount;
        remaining -= deductAmount;
        await billItem.save();
      }

      customer.Outstanding_Payable -= paidDue;
      customer.Outstanding_Receivable += paidDue;
      await customer.save();

      const newPayment = new DuePayment({
        customerId,
        paidDue,
        paymentMethod,
        pendingDue,
        date: paymentDate,
      });
      await newPayment.save();

      return res.status(200).json({
        success: true,
        message: 'Payment recorded and applied to oldest bills',
        updatedCustomer: customer,
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Either billNo or customerId is required',
    });

  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
    });
  }
};

export default customerDuePayment;
