import User from "../../models/User.js";

export const getWalletBalance = async (req, res) => {
  try {
    const userID = req.user; 
    const user = await User.findById(userID);

    if (!user) return res.status(404).json({ msg: "User not found" });

    return res.status(200).json({ balance: user.wallet || 0 });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
