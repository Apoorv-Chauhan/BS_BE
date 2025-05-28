import vendorDue from '../../models/vendorDue.js';
import Vendor from '../../models/Vendor.js';
import Bill from '../../models/Bill.js';

const vendorDuePayment = async (req, res) => {
  try {
    const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }
    const { billNo, vendorId, paidDue, paymentMethod, pendingDue = 0, date } = req.body;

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
     
      const vendor = await Vendor.findOne({vendorUserID:bill.customer_id});
      console.log(vendor);
      if (!vendor) {
        return res.status(404).json({ success: false, message: 'Vendor not found' });
      }
      if (paidDue > bill.todayPaymentDue || paidDue > vendor.Outstanding_Payable) {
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

      vendor.Outstanding_Payable -= paidDue;
      vendor.Outstanding_Receivable += paidDue;
      await vendor.save();

      const newPayment = new vendorDue({
        vendorId: vendor.vendorUserID,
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

    if (vendorId) {
      const vendor = await Vendor.findOne({vendorUserID:vendorId});
      if (!vendor) {
        return res.status(404).json({ success: false, message: 'Vendor not found' });
      }

      if (paidDue > vendor.Outstanding_Payable) {
        return res.status(400).json({
          success: false,
          message: 'Paid amount exceeds vendor due',
        });
      }

      let remaining = paidDue;
      const unpaidBills = await Bill.find({customer_id: vendorId,todayPaymentDue: { $gt: 0 },}).sort({ createdAt: 1 });

      for (const billItem of unpaidBills) {
        if (remaining <= 0) break;

        const deductAmount = Math.min(remaining, billItem.todayPaymentDue);
        billItem.todayPaymentDue -= deductAmount;
        billItem.paidAmount += deductAmount;
        remaining -= deductAmount;
        await billItem.save();
      }

      vendor.Outstanding_Payable -= paidDue;
      vendor.Outstanding_Receivable += paidDue;
      await vendor.save();

      const newPayment = new vendorDue({
        vendorId,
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

export default vendorDuePayment;
