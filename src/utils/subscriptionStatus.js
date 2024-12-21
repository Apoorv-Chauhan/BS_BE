// subscriptionStatus.js

import User from "../models/User.js";

// Function to activate a subscription
export const activateSubscription = async (userID, subscriptionEndDate) => {
  try {
    const user = await User.findOne({ userID });
    if (!user) throw new Error("User not found");

    user.subscriptionStatus = "active"; // Mark the subscription as active
    user.subscriptionEndDate = subscriptionEndDate;
    await user.save();
  } catch (error) {
    console.error("Error activating subscription:", error);
  }
};

// Function to deactivate a subscription if the end date has passed
export const deactivateSubscription = async (userID) => {
  try {
    const user = await User.findOne({ userID });
    if (!user) throw new Error("User not found");

    const currentDate = new Date();
    if (user.subscriptionEndDate && currentDate > new Date(user.subscriptionEndDate)) {
      user.subscriptionStatus = "inactive"; // Mark the subscription as inactive
      await user.save();
    }
  } catch (error) {
    console.error("Error deactivating subscription:", error);
  }
};
