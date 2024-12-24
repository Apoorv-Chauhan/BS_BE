import User from "../../models/User.js";

export const updateSubscriptionStatus = async (req, res) => {
  try {
    const users = await User.find();
    for (const user of users) {
      if (user.subscription.endDate && new Date() > new Date(user.subscription.endDate)) {
        user.subscriptionStatus = "inactive";
        user.subscription.isSubscribed = false;
        await user.save();
      }
    }
    res.status(200).json({ message: "Subscription statuses updated successfully." });
  } catch (error) {
    console.error("Error updating subscription statuses:", error);
    res.status(500).json({ message: "Failed to update subscription statuses." });
  }
};
