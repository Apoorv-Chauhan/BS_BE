import User from "../../models/User.js";
import { v2 as cloudinaryV2 } from "cloudinary"; 
export const uploadProfileImage = async (req, res) => {
  try {
    // Ensure req.file is available
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Extract data from req.file (in-memory file buffer)
    const { buffer, originalname } = req.file;
    const { userId } = req.body;

    // Find the user by userId
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Upload the image to Cloudinary manually
    cloudinaryV2.uploader.upload_stream(
      {
        resource_type: "image",  // Specify it's an image
        public_id: `${Date.now()}-${originalname}`,  // Unique name for the image
        folder: "profile_images",  // Cloudinary folder
      },
      async (error, result) => {
        if (error) {
          return res.status(500).json({
            error: "Error uploading image to Cloudinary",
            details: error.message,
          });
        }

        // Cloudinary URL of the uploaded image
        const cloudinaryUrl = result.secure_url;

        // Update user's profile image URL in the database
        user.userImage = cloudinaryUrl;
        await user.save();

        // Send success response with image URL
        res.status(200).json({
          message: "Profile image uploaded successfully",
          userImage: user.userImage,
        });
      }
    ).end(buffer); // Upload the file buffer to Cloudinary
  } catch (error) {
    console.error("Error uploading profile image:", error);
    res.status(500).json({
      error: "Server error",
      details: error.message || error,
    });
  }
};



