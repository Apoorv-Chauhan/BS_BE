import bcrypt from "bcryptjs";
import User from "../../models/User.js";
import generateToken from "../../utils/generateToken.js";
import { updateSubscriptionStatus } from "../../controllers/subscriptionController/updateSubscriptionStatus.js";
import { generateUserData } from "../../utils/generateUserData.js";

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find the user by email
    const user = await User.findOne({ email });

    // If user not found
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check if the user is verified
    if (!user.verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    // Validate the password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Call updateSubscriptionStatus to check and update the subscription status
    updateSubscriptionStatus();

    // Generate all needed user data
    const userData = await generateUserData(user);

    // Generate token
    generateToken(res, user.uuid);

    // Send success response
    res.status(200).json({
      success: true,
      user: userData,
    });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({
      success: false,
      message: "An internal server error occurred. Please try again later.",
    });
    next(error);
  }
};

export default login;
