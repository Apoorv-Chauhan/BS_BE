import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
  userID: { type: Number, required: true },
  planID: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
  planType: { type: String, enum: ["yearly", "half-yearly", "quarterly"], required: true },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  paymentStatus: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
  orderId: { type: String, required: true }, // Razorpay order ID
});

subscriptionSchema.index({ orderId: 1 }, { unique: true });

const Subscription = mongoose.model("Subscription", subscriptionSchema);
export default Subscription;
