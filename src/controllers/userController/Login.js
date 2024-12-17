import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../models/User.js";

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    // Find the user by email and include necessary fields
    const user = await User.findOne({ email }).select(
      "_id email role userID verified password referralCode uuid"
    );
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    // Check if the user's email is verified
    if (!user.verified) {
      return res
        .status(403)
        .json({ error: "Please verify your email before logging in." });
    }

    // Compare the provided password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    // Generate JWT token with userId and role in the payload
    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        role: user.role,
        uuid: user.uuid, // Include UUID for tracking
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Set the JWT in a cookie with HTTP-only and secure flags
    res.cookie("authToken", token, {
      httpOnly: true, // Prevents access via JavaScript
      secure: process.env.NODE_ENV === "production", // Ensure secure cookies in production
      sameSite: "strict", // Prevent CSRF attacks
      maxAge: 3600000, // 1 hour
    });

    // Directly store the referralCode in decoded form (without encoding)
    const referralLink = user.referralCode;

    // Set the referral link as a cookie for client-side use (direct, decoded URL)
    res.cookie("referralLink", referralLink, {
      httpOnly: false,  // Allow client-side access for sharing
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000, // 1 hour
    });

    // Respond with a success message and user details
    res.status(200).json({
      message: "Login successful",
      user: {
        userId: user._id,
        email: user.email,
        role: user.role,
        userID: user.userID,
        // referralCode: user.referralCode, 
        // referralLink: referralLink, 
      },
    });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default login;
