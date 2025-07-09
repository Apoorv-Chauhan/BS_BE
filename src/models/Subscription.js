import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
  uuid: { type: String, required: true },
  planID: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
  planType: { type: String, enum: ["quarterly", "half-yearly", "yearly"], required: true },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  paymentStatus: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
  orderId: { type: String, required: false }, // Razorpay order ID
  balance: { type: Number, default: 0 },
  referralCount: { type: Number, default: 0 },
  referralCode: { type: String, unique: true },

});

subscriptionSchema.index({ orderId: 1 }, { unique: true });

const Subscription = mongoose.model("Subscription", subscriptionSchema);
export default Subscription;
