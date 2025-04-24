import Subscription from "../../models/Subscription.js";
import User from "../../models/User.js";
import { updateWalletForReferrer } from "./updateWalletForReferrer.js";
import {verifySignature } from "./verifySignature.js";

export const verifyPayment = async (req, res) => {
  const { paymentId, orderId, signature } = req.body;

  try {
    const subscription = await Subscription.findOne({ orderId });
    if (!subscription) return res.status(200).json({ success: false,message: "Subscription not found." });

    const isVerified = verifySignature(paymentId, orderId, signature);
    if (!isVerified) {
      return res.status(200).json({ success: false,message: "Payment verification failed." });
    }
    subscription.paymentStatus = "completed";
    await subscription.save();

    const user = await User.findOne({ uuid: subscription.uuid });
    if (user) {
      user.subscription = {
        plan: subscription.planType,
        isSubscribed: true,
        startDate: new Date(),
        endDate: subscription.endDate,
      };
      user.subscriptionStatus = "active";

      if (user.referrer) {
        await updateWalletForReferrer(user.referrer);
      }
      await user.save();
    }
    // await updateSubscriptionStatus();
    res.status(200).json({ success: true,message: "Payment verified and subscription activated." });
  } catch (error) {
    console.error("Error verifying payment:", error);
    res.status(500).json({ message: "Error verifying payment." });
  }
};
