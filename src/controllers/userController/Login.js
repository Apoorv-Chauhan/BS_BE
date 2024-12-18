import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../models/User.js";

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

  
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email }).select(
      "_id email role userID verified password referralCode uuid"
    );
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    if (!user.verified) {
      return res
        .status(403)
        .json({ error: "Please verify your email before logging in." });
    }

    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    
    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        role: user.role,
        uuid: user.uuid, 
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

   
    res.cookie("authToken", token, {
      httpOnly: true, // Prevents access via JavaScript
      secure: process.env.NODE_ENV === "production", // Ensure secure cookies in production
      sameSite: "strict", // Prevent CSRF attacks
      maxAge: 3600000, // 1 hour
    });

    // Directly store the referralCode in decoded form (without encoding)
    const referralLink = user.referralCode;

    
    res.cookie("referralLink", referralLink, {
      httpOnly: false,  // Allow client-side access for sharing
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000, // 1 hour
    });

    res.status(200).json({
      message: "Login successful",
      user: {
        userId: user._id,
        email: user.email,
        role: user.role,
        userID: user.userID,
        uuid:user.uuid
      },
    });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default login;
