import mongoose from "mongoose";

const planSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., Quarterly, Half-Yearly, Yearly
 // planType: { type: String, enum: ["quarterly", "half-yearly", "yearly"], required: true },
  duration: { type: String, enum: ["quarterly", "half-yearly", "yearly"], required: true },
  amount: { type: Number, required: true }, // Amount in INR
});

const Plan = mongoose.model("Plan", planSchema);
export default Plan;
