import User from "../../models/User.js";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import cloudinary from "../../config/cloudinaryConfig.js";

// Multer Cloudinary Storage Setup
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "profile_images",
    allowed_formats: ["jpeg", "jpg", "png"],
    public_id: (req, file) => `${Date.now()}-${file.originalname}`,
  },
});

// Multer setup with storage and file size limit
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
}).single("profileImage"); // Only one file at a time

// Controller for uploading profile image
export const uploadProfileImage = async (req, res) => {
  console.log("Request received:", req.body, req.file);

  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { userId } = req.body;

    try {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Save the file path in the user's profile
      user.userImage = req.file.path;
      await user.save();

      res.json({
        message: "Profile image uploaded successfully",
        userImage: user.userImage,
      });
    } catch (error) {
      res.status(500).json({ error: "Server error", details: error.message });
    }
  });
};
