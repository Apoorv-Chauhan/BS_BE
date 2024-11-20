import User from "../../models/User.js";
import jwt from "jsonwebtoken";
const verifyEmail = async (req, res) => {
  console.log("Verify email route hit"); // This should log if the route is accessed
  try {
    const { token } = req.query;

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    // Find the user and update the `verified` status
    const user = await User.findByIdAndUpdate(userId, { verified: true });
    if (!user) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/verify-email-status?status=error`
      );
    }

    // Redirect to frontend success page with success status
    res.redirect(
      `${process.env.FRONTEND_URL}/verify-email-status?status=success`
    );
  } catch (error) {
    console.error("Error in email verification:", error);
    res.redirect(
      `${process.env.FRONTEND_URL}/verify-email-status?status=error`
    );
  }
};

export default verifyEmail;
