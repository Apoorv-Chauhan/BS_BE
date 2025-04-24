import Plan from "../../models/Plan.js";
import Subscription from "../../models/Subscription.js";
import razorpay from "../../config/razorpayInstance.js";
import { calculateEndDate } from "./calculateEndDate.js";

export const createSubscription = async (req, res) => {
  const { uuid, planDuration } = req.body;

  try {
    const plan = await Plan.findOne({ duration: planDuration });
    if (!plan) return res.status(200).json({ success: false,message: "Invalid plan selected." });

    const order = await razorpay.orders.create({
      amount: plan.amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    const subscription = new Subscription({
      uuid,
      planID: plan._id,
      planType: planDuration,
      orderId: order.id,
      endDate: calculateEndDate(planDuration),
    });
    await subscription.save();

    res.status(200).json({success: true,
      message: "Subscription created successfully.",
      order,
    });
  } catch (error) {
    console.error("Error creating subscription:", error);
    res.status(500).json({ message: "Error creating subscription." });
  }
};
