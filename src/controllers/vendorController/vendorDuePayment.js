import Vendor from "../../models/Vendor.js";
import Purchase from "../../models/Purchase.js";
import vendorDue from "../../models/vendorDue.js";

const vendorDuePayment = async (req, res) => {
  try {
    const user = req.user;
     if (!user) {
        return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
      }
    const { billNo, vendorId, paidDue, paymentMethod, pendingDue, date } = req.body;

    if (!paidDue || paidDue <= 0 || !paymentMethod || (!billNo && !vendorId)) {
      return res.status(400).json({
        success: false,
        message: "Required fields: paidDue, paymentMethod, and either billNo or vendorId.",
      });
    }

    const paymentDate = date ? new Date(date) : new Date();

    // SCENARIO 1: Payment by billNo
    if (billNo) {
      const bill = await Purchase.findOne({ bill_no: billNo });

      if (!bill) {
        return res.status(404).json({ success: false, message: "Bill not found" });
      }

      const vendor = await Vendor.findById(bill.vendor_id);
      if (!vendor) {
        return res.status(404).json({ success: false, message: "Vendor not found" });
      }

      if (paidDue > bill.todayPaymentDue || paidDue > vendor.Outstanding_Payable) {
        return res.status(400).json({
          success: false,
          message: "Paid amount exceeds due amounts.",
        });
      }

      // Update Purchase
      bill.todayPaymentDue -= paidDue;
      bill.paidAmount += paidDue;
      await bill.save();

      // Update Vendor
      vendor.Outstanding_Payable -= paidDue;
      vendor.Outstanding_Receivable += paidDue;
      await vendor.save();

      const newPayment = new vendorDue({
        billNo,
        paidDue,
        paymentMethod,
        pendingDue,
        date: paymentDate,
      });
      await newPayment.save();

      return res.status(200).json({
        success: true,
        message: "Payment applied to specific bill",
        bill,
        vendor,
      });
    }

    // SCENARIO 2: Payment by vendorId
    if (vendorId) {
      const vendor = await Vendor.findOne({ _id: vendorId });
      if (!vendor) {
        return res.status(404).json({ success: false, message: "Vendor not found" });
      }

      if (paidDue > vendor.Outstanding_Payable) {
        return res.status(400).json({
          success: false,
          message: "Paid amount exceeds vendor's outstanding payable.",
        });
      }

      let remaining = paidDue;

      const unpaidBills = await Purchase.find({
        vendor_id: vendor._id.toString(),
        todayPaymentDue: { $gt: 0 }
      }).sort({ createdAt: 1 });

      for (let bill of unpaidBills) {
        if (remaining <= 0) break;

        const deduct = Math.min(remaining, bill.todayPaymentDue);
        bill.todayPaymentDue -= deduct;
        bill.paidAmount += deduct;
        remaining -= deduct;
        await bill.save();
      }

      vendor.Outstanding_Payable -= paidDue;
      vendor.Outstanding_Receivable += paidDue;
      await vendor.save();

      const newPayment = new vendorDue({
        vendorId: vendor._id,
        paidDue,
        paymentMethod,
        pendingDue,
        date: paymentDate,
      });
      await newPayment.save();

      return res.status(200).json({
        success: true,
        message: "Payment applied across unpaid bills",
        updatedVendor: vendor,
      });
    }

    return res.status(400).json({
      success: false,
      message: "billNo or vendorId is required.",
    });

  } catch (error) {
    console.error("Payment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export default vendorDuePayment;
