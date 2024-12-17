import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema({
  razorpay_order_id: { type: String, required: true },
  razorpay_payment_id: { type: String, required: true },
  razorpay_signature: { type: String, required: true },
  amount: { type: Number, required: true }, // Ensure amount is required
  currency: { type: String, default: "INR" },
  status: { type: String, default: "pending" },
});

const Payment = mongoose.model("Payment", PaymentSchema);
export default Payment;
