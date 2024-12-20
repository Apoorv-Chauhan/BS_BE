import express from "express";
import signup from "../controllers/userController/Signup.js";
import login from "../controllers/userController/Login.js";
import verifyEmail from "../controllers/userController/VerifyEmail.js";
import {
  updateProfile,
  getUserDetails,
} from "../controllers/userController/UpdateProfile.js";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/userController/ForgotPassword.js";
import logout from "../controllers/userController/Logout.js";
import { uploadProfileImage } from "../controllers/userController/ProfileImageUploading.js";
import upload from "../config/multerConfig.js";
import protect from "../utils/authMiddleware.js";

const router = express.Router();

// Define routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/verify-email", verifyEmail);
router.post(
  "/upload-profile-image",
  upload.single("profileImage"),
  uploadProfileImage
);
router.get("/profile", protect, getUserDetails);
router.post("/forgot-password", forgotPassword);
router.put("/reset-password/:token", resetPassword);
router.put("/update-profile", protect, updateProfile);

export default router;
