
import Subscription from "../models/Subscription.js";


const checkSubscription = async (req, res, next) => {
  const { userID } = req.body; 

  try {
    const subscription = await Subscription.findOne({ userID }).sort({ endDate: -1 });
    if (!subscription || new Date() > subscription.endDate) {
      return res.status(400).json({ message: "Your subscription has expired. Please renew your subscription." });
    }
    next();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error checking subscription status" });
  }
};

export default checkSubscription;
