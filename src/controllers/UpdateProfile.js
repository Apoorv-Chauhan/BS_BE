import User from "../models/User.js";
import bcrypt from "bcryptjs";

const updateProfile = async (req, res) => {
  try {
    const { userId } = req.body; // assuming userId is provided in the request body or in req.user if using authentication middleware
    const {
      username,
      email,
      companyName,
      phoneNumber,
      firstName,
      lastName,
      userImage,
      defaultLanguage,
      address,
      GST,
      companyLogo,
      password,
    } = req.body;

    // Find user by ID
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update fields, excluding role, userId, verified, and resetPasswordToken
    if (username) user.username = username;
    if (email) user.email = email;
    if (companyName) user.companyName = companyName;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (userImage) user.userImage = userImage;
    if (defaultLanguage) user.defaultLanguage = defaultLanguage;
    if (address) user.address = address;
    if (GST) user.GST = GST;
    if (companyLogo) user.companyLogo = companyLogo;

    // If the password is provided, hash it before saving
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user.password = hashedPassword;
    }

    // Save the updated user data
    const updatedUser = await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export default updateProfile;
