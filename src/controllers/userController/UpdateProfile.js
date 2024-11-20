import User from "../../models/User.js";
import bcrypt from "bcryptjs";

// Update profile controller
const updateProfile = async (req, res) => {
  try {
    const { userID } = req.body;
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

    const user = await User.findOne({ userID });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update fields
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

    // Hash password if provided
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user.password = hashedPassword;
    }

    // Manually update `updatedAt`
    user.updatedAt = new Date();

    // Save changes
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

// Get user details controller
const getUserDetails = async (req, res) => {
  try {
    // Assuming userID is provided in the request params or body
    const { userID } = req.params;

    // Find the user by userID and exclude sensitive fields
    const user = await User.findOne({ userID }).select(
      "-password -role -createdAt -updatedAt"
    );

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json({ user });
  } catch (error) {
    console.error("Error fetching user details:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export { updateProfile, getUserDetails };
