import User from "../../models/User.js";

export const getReferralCount = async (req, res) => {
  try {
    const userID = req.user;
    const user = await User.findById(userID);
    if (!user) return res.status(404).json({ msg: "User not found" });

    const count = await User.countDocuments({
      referredBy: user.referralCode,
      isSubscribed: true
    });

    return res.status(200).json({ referralCount: count });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
