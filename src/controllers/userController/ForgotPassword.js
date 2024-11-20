import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../../models/User.js";
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ status: 400, msg: `User with email ${email} does not exist.` });
    }

    // Generate password reset token
    const token = jwt.sign({ email }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    // Store the token and expiration time in the user document
    user.resetPasswordToken = token;
    user.resetPasswordExpiry = Date.now() + 3600000; // 1 hour from now
    await user.save();

    // Set up transporter for sending email
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      // tls: {
      //   rejectUnauthorized: false,
      // },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset Request",
      text: `You requested a password reset. Please click on this link or paste it into your browser to reset your password: ${process.env.FRONTEND_URL}/reset-password/${token}`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${user.email}`);
    res.status(200).json({ message: "Password reset email sent." });
  } catch (error) {
    console.error("Error in forgotPassword:", error);
    if (error.response) {
      res.status(500).json({ error: "Failed to send reset email." });
    } else {
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
};

const resetPassword = async (req, res) => {
  const token = req.params.token;
  const newPassword = req.body.newPassword;

  if (!token || !newPassword) {
    return res
      .status(400)
      .json({ status: 400, error: "Token and newPassword are required." });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user by email and reset token
    const user = await User.findOne({
      email: decoded.email,
      resetPasswordToken: token,
    });

    if (!user) {
      return res
        .status(400)
        .json({ status: 400, error: "Invalid or expired token." });
    }

    // Check if the token has already been used
    if (!user.resetPasswordToken || user.resetPasswordExpiry < Date.now()) {
      return res
        .status(400)
        .json({
          status: 400,
          error:
            "This reset link has already been used or expired. Please request a new one.",
        });
    }

    // Hash the new password with a stronger salt round
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password and clear the reset token fields
    user.password = hashedPassword;
    user.resetPasswordToken = undefined; // Clear reset token
    user.resetPasswordExpiry = undefined; // Clear reset token expiration
    await user.save(); // Save the updated user document

    // Respond success
    return res
      .status(200)
      .json({ status: 200, msg: "Password updated successfully." });
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res
        .status(400)
        .json({ status: 400, msg: "Invalid or expired token." });
    }

    // Log the error for debugging
    console.error("Error resetting password:", error);

    return res
      .status(500)
      .json({
        status: 500,
        msg: "An error occurred while resetting the password.",
      });
  }
};

export { forgotPassword, resetPassword };
