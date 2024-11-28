import User from "../../models/User.js";
import jwt from "jsonwebtoken";

const verifyEmail = async (req, res) => {
  console.log("Verify email route hit");
  try {
    const { token } = req.query;

    if (!token) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/verify-email-status?status=error`
      );
    }

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    // Check if the user exists and is already verified
    const user = await User.findById(userId);
    if (!user) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/verify-email-status?status=error`
      );
    }

    if (user.verified) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/verify-email-status?status=already-verified`
      );
    }

    // Update user as verified
    user.verified = true;
    await user.save();

    // Redirect to success page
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
