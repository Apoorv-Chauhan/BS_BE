import User from "../../models/User.js";

export const updateWalletForReferrer = async (referrerID) => {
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
    referrer.wallet = (referrer.wallet || 0) + 10;
    await referrer.save();
  } catch (error) {
    console.error("Error updating wallet for referrer:", error);
  }
};
