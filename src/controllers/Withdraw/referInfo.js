import User from "../../models/User.js";

export const getReferralInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({
      referralCode: user.referralCode,
      referralCount: user.referralCount,
      balance: user.balance,
    });
  } catch (error) {
    res.status(500).json({ message: "Error retrieving referral info" });
  }
};
