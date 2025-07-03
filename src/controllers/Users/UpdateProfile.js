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
      password,
    } = req.body;

    const { uuid } = req.user;

    const user = await User.findOne({ uuid });
    if (!user) {
      return res.status(404).json({ success: false,error: "User not found" });
    }

    // Update text fields
    if (username) user.username = username;
    if (email) user.email = email;
    if (companyName) user.companyName = companyName;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (defaultLanguage) user.defaultLanguage = defaultLanguage;
    if (address) user.address = address;
    if (GST) user.GST = GST;

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user.password = hashedPassword;
    }

    // Handle image uploads
    const processImageUpload = async (file, folder) => {
      return new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              resource_type: "image",
              public_id: `${Date.now()}-${file.originalname}`,
              folder,
            },
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve(result.secure_url);
              }
            }
          )
          .end(file.buffer);
      });
    };

    // Optimize by uploading images in parallel
    const imageUploadPromises = [];
    if (req.files) {
      if (req.files.profileImage) {
        imageUploadPromises.push(
          processImageUpload(req.files.profileImage[0], "profile_images").then(
            (url) => {
              user.userImage = url;
            }
          )
        );
      }
      if (req.files.companyLogo) {
        imageUploadPromises.push(
          processImageUpload(req.files.companyLogo[0], "company_logos").then(
            (url) => {
              user.companyLogo = url;
            }
          )
        );
      }
    }

    // Wait for all image uploads to complete
    await Promise.all(imageUploadPromises);

    user.updatedAt = new Date();

    const updatedUser = await user.save();

    const {
      password: _,
      createdAt,
      updatedAt,
      role,
      ...userDetails
    } = updatedUser.toObject();

    res.status(200).json({success: true,
      message: "Profile updated successfully",
      user: {
        ...userDetails,
        createdAt: createdAt.toISOString()
      }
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
      "-password  -updatedAt -refreshToken"
    );
    if (!user) {
      return res.status(404).json({ success: false,error: "User not found." });
    }

    res.json({ user });
  } catch (error) {
    console.error("Error fetching user details:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export { updateProfile, getUserDetails };
