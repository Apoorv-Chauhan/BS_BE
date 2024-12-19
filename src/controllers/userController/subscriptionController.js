import razorpay from "../../config/razorpayInstance.js";
import Plan from "../../models/Plan.js";
import Subscription from "../../models/Subscription.js";
import User from "../../models/User.js";
import crypto from "crypto";


export const createSubscription = async (req, res) => {
  const { userID, planDuration } = req.body;

  try {
    const plan = await Plan.findOne({ duration: planDuration });
    if (!plan) return res.status(400).json({ message: "Invalid plan selected" });

    const order = await razorpay.orders.create({
      amount: plan.amount * 100, // Amount in paise (1 INR = 100 paise)
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    const subscription = new Subscription({
      userID,
      planID: plan._id,
      planType: planDuration,
      orderId: order.id,
      endDate: calculateEndDate(plan.duration),
    });
    await subscription.save();

    res.status(200).json({
      message: "Subscription created",
      order, 
    });
  } catch (error) {
    console.error("Error creating subscription:",error);
    res.status(500).json({ message: "Error creating subscription" });
  }
};


export const verifyPayment = async (req, res) => {
  const { paymentId, orderId, signature } = req.body;
  try {
    const subscription = await Subscription.findOne({ orderId }); 

    if (!subscription) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    const isVerified = verifySignature(paymentId, orderId, signature); 

    if (isVerified) {
      subscription.paymentStatus = "completed";
      await subscription.save();

      const user = await User.findOne({ userID: subscription.userID });
      if (user) {
        user.isSubscribed = true;
        user.subscriptionStartDate = new Date();
        user.subscriptionEndDate = subscription.endDate;
        await user.save();
      }

      res.status(200).json({ message: "Payment verified and subscription activated." });
    } else {
      res.status(400).json({ message: "Payment verification failed" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error verifying payment" });
  }
};

// Helper function to calculate end date based on the plan duration
const calculateEndDate = (duration) => {
  const currentDate = new Date();
  if (duration === "yearly") {
    return new Date(currentDate.setFullYear(currentDate.getFullYear() + 1));
  } else if (duration === "half-yearly") { 
    return new Date(currentDate.setMonth(currentDate.getMonth() + 6));
  } else if (duration === "quarterly") { 
    return new Date(currentDate.setMonth(currentDate.getMonth() + 3));
  }
};

// Helper function to verify Razorpay payment signature
const verifySignature = (paymentId, orderId, signature) => {
  const secret = process.env.RAZORPAY_SECRET_KEY;
  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(orderId + "|" + paymentId)
    .digest("hex");

  return generatedSignature === signature;
};
