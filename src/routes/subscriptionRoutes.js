import express from "express";
import SubscriptionCtrl from "../controllers/userController/SubscriptionCtrl.js";
import User from "../models/User.js";


const router = express.Router();


router.post("/create", SubscriptionCtrl.createSubscription);
router.post("/verify-payment", SubscriptionCtrl.verifyPayment);
router.put("/update-status", async (req, res) => {
  try {
    await SubscriptionCtrl.updateSubscriptionStatus();
    res.status(200).json({ message: "Subscription statuses updated successfully." });
  } catch (error) {
    console.error("Error updating subscription statuses:", error);
    res.status(500).json({ message: "Error updating subscription statuses." });
  }
});
router.get("/status/:userID", async (req, res) => {
  const { userID } = req.params;

  try {
    const user = await User.findOne({ userID });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      subscription: user.subscription,
      subscriptionStatus: user.subscriptionStatus,
    });
  } catch (error) {
    console.error("Error fetching subscription status:", error);
    res.status(500).json({ message: "Error fetching subscription status." });
  }
});

router.get("/referral-wallet/:referrerID", async (req, res) => {
  const { referrerID } = req.params;

  try {
    const referrer = await User.findById(referrerID);
    if (!referrer) {
      return res.status(404).json({ message: "Referrer not found." });
    }

    res.status(200).json({ wallet: referrer.wallet || 0 });
  } catch (error) {
    console.error("Error fetching referrer wallet points:", error);
    res.status(500).json({ message: "Error fetching referrer wallet points." });
  }
});

export default router;
