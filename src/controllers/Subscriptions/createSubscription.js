import Plan from "../../models/Plan.js";
import Subscription from "../../models/Subscription.js";
import User from "../../models/User.js";
import { v4 as uuidv4 } from "uuid";
import razorpay from "../../config/razorpayInstance.js";
import { calculateEndDate } from "./calculateEndDate.js";
import Razorpay from "razorpay";


export const createSubscription = async (req, res) => {
  const { uuid, planDuration } = req.body;
  console.log("Requested duration:", planDuration);
   
  const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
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
   
   
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });
 const user = await User.findOne({ uuid });

if (!user) {
  return res.status(404).json({ success: false, message: "User not found" });
}console.log("User:", user.uuid, "ReferredBy:", user.referredBy);

const subscriptionUUID = uuidv4(); 

    const subscription = new Subscription({
      user: user._id,
      uuid:subscriptionUUID,
      planID: plan_id,
      planType: planDuration,
      paymentStatus: "completed",
      orderId: order.id,
      endDate: calculateEndDate(planDuration),
    });

    await subscription.save();
   
    let referrer =null;
    if (user.referredBy) {
      const referredCode =user.referredBy;
      console.log("User referredBy:", referredCode);
      
      const referrer = await User.findOne({ referralCode: referredCode });
      if (referrer) {
        referrer.balance = (referrer.balance || 0) + 50;
        referrer.referralCount = (referrer.referralCount || 0) + 1;
        await referrer.save();
        console.log("Referrer balance:", referrer.balance);
      }
    }
    res.status(200).json({
      success: true,
      message: "Subscription created successfully.",
      subscription,
      user,
      referrer,
      order
    });
  } catch (error) {
    console.error("Error creating subscription:", error);
    res.status(500).json({ message: "Error creating subscription." });
  }
};
