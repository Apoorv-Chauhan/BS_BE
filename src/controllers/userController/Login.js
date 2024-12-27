import bcrypt from "bcryptjs";
import User from "../../models/User.js";
import generateToken from "../../utils/generateToken.js";
import { updateSubscriptionStatus } from "../../controllers/subscriptionController/updateSubscriptionStatus.js";
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      res.status(400);
      throw new Error("Email and password are required.");
    }

    // Find the user by email
    const user = await User.findOne({ email }).select(
      "_id email username role userID verified password referralCode uuid"
    );
    if (!user) {
      res.status(400);
      throw new Error("Invalid email or password.");
    }

    // Check if the user is verified
    if (!user.verified) {
      res.status(403);
      throw new Error("Please verify your email before logging in.");
    }

    // Validate the password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(400);
      throw new Error("Invalid email or password.");
    }
    
    // Call updateSubscriptionStatus to check and update the subscription status
    await updateSubscriptionStatus();

    generateToken(res, user.uuid);

    // Send success response
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        userID: user.userID,
        uuid: user.uuid,
      },
    });
  } catch (error) {
    console.error("Error in login:", error);
    next(error);
  }
};
export default login;