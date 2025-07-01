import User from "../../models/User.js";

export const updateSubscriptionStatus = async () => {
  try {
    const users = await User.find(); 
    for (const user of users) {
      // Check if subscription and endDate exist
      if (user.subscription?.endDate && new Date() > new Date(user.subscription.endDate)) {
        user.subscriptionStatus = "inactive";
        user.subscription.isSubscribed = false;
        await user.save(); 
      }
    }
    console.log("Subscription statuses updated successfully.");
  } catch (error) {
    console.error("Error updating subscription statuses:", error);
  }
};
