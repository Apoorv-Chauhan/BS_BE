import bcrypt from "bcryptjs";
import Employee from "../../models/Employee.js";
import generateToken from "../../utils/generateToken.js";
import { updateSubscriptionStatus } from "../../controllers/subscriptionController/updateSubscriptionStatus.js";
import { generateempData } from "../../utils/generateStaffData.js";
import jwt from "jsonwebtoken";

const StaffLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(401).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find the user by email
    const emp = await Employee.findOne({ username });

    console.log(emp);

    // If user not found
    if (!emp) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check if the user is verified
    if (!emp.verified) {
      return res.status(401).json({
        success: false,
        message: "Please verify your email before logging in."+emp,
      });    console.log('fai');
    }
    console.log('suc');
    // Validate the password
  
    const isPasswordValid = await bcrypt.compare(password, emp.password);    console.log(password); console.log(emp.password);  console.log(isPasswordValid);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Call updateSubscriptionStatus to check and update the subscription status
    updateSubscriptionStatus();

    // Generate all needed user data
    const empData = await generateempData(emp);

    // Generate token
    generateToken(res, emp.uuid);

    const refreshToken = jwt.sign({ empId: emp._id }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });



    // Store the refresh token in the user document
    emp.refreshToken = refreshToken;
    await emp.save();

    console.log("Refresh token", refreshToken);
    
    const cookieObj = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
    }

    
    res
    .cookie('refreshToken', refreshToken, cookieObj)
    .status(200)
    .json({
      success: true,
      user: empData,
      RefreshToken:refreshToken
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

export default StaffLogin;
