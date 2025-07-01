import User from "../../models/User.js";
import cloudinary from "../../config/cloudinaryConfig.js";

export const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(200).json({success: false,error: "No file uploaded" });
    }

    const { buffer, originalname } = req.file;
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false,error: "User not found" });
    }

    cloudinary.uploader
      .upload_stream(
        {
          resource_type: "image",
          public_id: `${Date.now()}-${originalname}`,
          folder: "profile_images",
        },
        async (error, result) => {
          if (error) {
            return res.status(500).json({
              error: "Error uploading image to Cloudinary",
              details: error.message,
            });
          }

          user.userImage = result.secure_url;
          await user.save();

          res.status(200).json({
            message: "Profile image uploaded successfully",
            userImage: user.userImage,
          });
        }
      )
      .end(buffer);
  } catch (error) {
    console.error("Error uploading profile image:", error);
    res.status(500).json({
      error: "Server error",
      details: error.message || error,
    });
  }
};
