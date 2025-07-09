import Plan from "../../models/Plan.js";
import Subscription from "../../models/Subscription.js";
import User from "../../models/User.js";
import razorpay from "../../config/razorpayInstance.js";
import { calculateEndDate } from "./calculateEndDate.js";


export const createSubscription = async (req, res) => {
  const { uuid, planDuration } = req.body;
  console.log("Requested duration:", planDuration);
  //  const razorpay = new Razorpay({
  //       key_id: process.env.RAZORPAY_KEY_ID,
  //       key_secret: process.env.RAZORPAY_KEY_SECRET,
  //     });
  try {

    if (!uuid || !planDuration) {
      return res.status(400).json({ success: false, message: "PlanDuration is Missing." });
    }

    //const normalizedDuration = planDuration.toLowerCase();

    const plan = await Plan.findOne({
      duration: { $regex: new RegExp(`^${planDuration}$`, 'i') }
    });

    if (!plan) {
      console.log("Found error:", plan);
      return res.status(400).json({ success: false, message: "Invalid plan selected." });
    }
    const amount = plan.amount;
   
   
    // const order = await razorpay.orders.create({
    //   amount: amount * 100,
    //   currency: "INR",
    //   receipt: `receipt_${Date.now()}`,
    // });

    const subscription = new Subscription({
      uuid,
      planID: plan._id,
      planType: planDuration,
      paymentStatus: "pending",
      //orderId: order.id,
      endDate: calculateEndDate(planDuration),
    });

    await subscription.save();

    const user = await User.findOne({ uuid });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (user.referredBy) {
      const referrer = await User.findOne({ referralCode: user.referredBy });
      if (referrer) {
        referrer.balance += 50;
        referrer.referralCount += 1;
        await referrer.save();
      }
    }
    res.status(200).json({
      success: true,
      message: "Subscription created successfully.",
      //order,
    });
  } catch (error) {
    console.error("Error creating subscription:", error);
    res.status(500).json({ message: "Error creating subscription." });
  }
};
