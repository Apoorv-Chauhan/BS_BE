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
import authMiddleware from "../utils/authMiddleware.js";
import logout from "../controllers/userController/Logout.js";
import { uploadProfileImage } from "../controllers/userController/ProfileImageUploading.js";
import multer from "multer";
import { v2 as cloudinaryV2 } from "cloudinary"; 

// Configure Cloudinary
cloudinaryV2.config({
   cloud_name:'dqmwymmbw',
  api_key: '353291199291727',
  api_secret: 'IRDCYgeUpXS0rJYHvx7hytbkcJE',
});

// Multer setup to handle the image upload
const storage = multer.memoryStorage(); // Store file in memory temporarily
const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 },  // 4 MB
}).single('profileImage');

const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", logout);

router.get("/verify-email", verifyEmail);

router.post("/upload-profile-image", upload, uploadProfileImage);


router.get("/profile/:userID", authMiddleware, getUserDetails);

router.post("/forgot-password", forgotPassword);

router.put("/reset-password/:token", resetPassword);

router.post("/updateprofile", updateProfile);

export default router;
