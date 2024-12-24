import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import cloudinary from "../../config/cloudinaryConfig.js";

const updateProfile = async (req, res) => {
  try {
    const {
      username,
      email,
      companyName,
      phoneNumber,
      firstName,
      lastName,
      defaultLanguage,
      address,
      GST,
      companyLogo,
      password,
    } = req.body;

    const { uuid } = req.user;

    const user = await User.findOne({ uuid });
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
    if (defaultLanguage) user.defaultLanguage = defaultLanguage;
    if (address) user.address = address;
    if (GST) user.GST = GST;
    if (companyLogo) user.companyLogo = companyLogo;

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user.password = hashedPassword;
    }

    // Handle profile image upload
    if (req.file) {
      const { buffer, originalname } = req.file;

      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              resource_type: "image",
              public_id: `${Date.now()}-${originalname}`,
              folder: "profile_images",
            },
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve(result);
              }
            }
          )
          .end(buffer);
      });

      user.userImage = uploadResult.secure_url;
    }

    user.updatedAt = new Date();

    const updatedUser = await user.save();

    const {
      password: _,
      createdAt,
      updatedAt,
      role,
      ...userDetails
    } = updatedUser.toObject();

    res.status(200).json({
      message: "Profile updated successfully",
      user: userDetails,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getUserDetails = async (req, res) => {
  try {
    const { uuid } = req.user;

    const user = await User.findOne({ uuid }).select(
      "-password  -createdAt -updatedAt"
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
