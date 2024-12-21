import Plan from "../../models/Plan.js";
import User from "../../models/User.js";
import Subscription from "../../models/Subscription.js";
import razorpay from "../../config/razorpayInstance.js";
import crypto from "crypto";

const SubscriptionCtrl = {
  createSubscription: async (req, res) => {
    const { userID, planDuration } = req.body;

    try {
      const plan = await Plan.findOne({ duration: planDuration });
      if (!plan) return res.status(400).json({ message: "Invalid plan selected." });

    
      const order = await razorpay.orders.create({
        amount: plan.amount * 100, 
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      });

      
      const subscription = new Subscription({
        userID,
        planID: plan._id,
        planType: planDuration,
        orderId: order.id,
        endDate: SubscriptionCtrl.calculateEndDate(planDuration), 
      });
      await subscription.save();

      res.status(200).json({
        message: "Subscription created successfully.",
        order,
      });
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Error creating subscription." });
    }
  },

  verifyPayment: async (req, res) => {
    const { paymentId, orderId, signature } = req.body;

    try {
      const subscription = await Subscription.findOne({ orderId });
      if (!subscription) return res.status(404).json({ message: "Subscription not found." });

      const isVerified = SubscriptionCtrl.verifySignature(paymentId, orderId, signature);
      if (!isVerified) {
        return res.status(400).json({ message: "Payment verification failed." });
      }
      subscription.paymentStatus = "completed";
      await subscription.save();

      
      const user = await User.findOne({ userID: subscription.userID });
      if (user) {
        user.subscription = {
          plan: subscription.planType,
          isSubscribed: true,
          startDate: new Date(),
          endDate: subscription.endDate,
        };
        user.subscriptionStatus = "active";

      
        if (user.referrer) {
          console.log(`Referrer ID found: ${user.referrer}`);
          await SubscriptionCtrl.updateWalletForReferrer(user.referrer); 
        } else {
          console.log("No referrer found for this user.");
        }

        await user.save();
      }

      res.status(200).json({ message: "Payment verified and subscription activated." });
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Error verifying payment." });
    }
  },

  updateSubscriptionStatus: async () => {
    try {
      const users = await User.find();
      for (const user of users) {
        if (user.subscription.endDate && new Date() > new Date(user.subscription.endDate)) {
          user.subscriptionStatus = "inactive";
          user.subscription.isSubscribed = false;
          await user.save();
        }
      }
      console.log("Subscription statuses updated.");
    } catch (error) {
      console.error("Error updating subscription statuses:", error);
    }
  },
  calculateEndDate: (duration) => {
    const currentDate = new Date();
    let endDate = new Date(currentDate);

    if (duration === "yearly") {
      endDate.setFullYear(currentDate.getFullYear() + 1);
    } else if (duration === "half-yearly") {
      endDate.setMonth(currentDate.getMonth() + 6);
    } else if (duration === "quarterly") {
      endDate.setMonth(currentDate.getMonth() + 3);
    }

    return endDate;
  },
  verifySignature: (paymentId, orderId, signature) => {
    const secret = process.env.RAZORPAY_SECRET_KEY;
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(orderId + "|" + paymentId)
      .digest("hex");

    return generatedSignature === signature;
  },
  
  updateWalletForReferrer: async (referrerID) => {
    try {
      if (!referrerID) {
        console.error("No referrer ID provided.");
        return;
      }

      const referrer = await User.findById(referrerID);
      if (!referrer) {
        console.error(`Referrer not found with ID: ${referrerID}`);
        return;
      }
    //  console.log("Referrer found:", referrer);
      referrer.wallet = (referrer.wallet || 0) + 10; 
      //console.log(`Updated wallet for referrer ${referrerID}:`, referrer.wallet);
      await referrer.save();
     // console.log(`Referrer ${referrerID} rewarded with 10 wallet points.`);
    } catch (error) {
      console.error("Error updating wallet for referrer:", error);
    }
  },
};

export default SubscriptionCtrl;
