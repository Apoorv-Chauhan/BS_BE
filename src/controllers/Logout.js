import TokenBlacklist from "../models/TokenBlacklist.js"; // assume you have a blacklist model

const logout = async (req, res) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    // Save the token to the blacklist (assuming you have a model for it)
    await TokenBlacklist.create({ 
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day expiration
    });

    res.status(200).json({ message: "Logged out successfully" });
  } 
  catch (error) {
    console.error("Error during logout:", error);
    res.status(500).json({ error: "Server error" });
    res.status(400).json({ error: "Token is missing"});
  }
};
  export default logout;
  