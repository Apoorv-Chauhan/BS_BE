import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    // Find user by email and project only the fields needed for verification
    const user = await User.findOne({ email }).select("password verified _id email role");
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    // Check if the user's email is verified
    if (!user.verified) {
      return res.status(403).json({ error: "Please verify your email before logging in." });
    }

    // Compare the provided password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    // Generate JWT token with userId and role in the payload
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Respond with the token and a success message
    res.status(200).json({
      message: "Login successful",
      token,
      user: { userId: user._id, email: user.email, role: user.role,Id:user.userId },
    });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default login;
