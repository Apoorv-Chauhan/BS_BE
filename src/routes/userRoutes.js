import express from "express";
import signup from "../controllers/Users/Signup.js";
import login from "../controllers/Users/Login.js";
import stafflogin from "../controllers/Users/StaffLogin.js";
import verifyEmail from "../controllers/Users/VerifyEmail.js";
import {
  updateProfile,
  getUserDetails,
} from "../controllers/Users/UpdateProfile.js";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/Users/ForgotPassword.js";
import logout from "../controllers/Users/Logout.js";
import { uploadProfileImage } from "../controllers/Users/ProfileImageUploading.js";
import upload from "../config/multerConfig.js";
import protect from "../utils/authMiddleware.js";
import { refreshAccessToken } from "../controllers/Users/refereshAccessToken.js";
import EmailConfig from "../controllers/Users/EmailConfig.js";

const router = express.Router();

// Define routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/verify-email", verifyEmail);
router.post("/staff-login", stafflogin);
router.post("/EmailConfig",protect, EmailConfig);

// router.get("/check-auth", protect, (req, res) => {
//   res.json({ isAuthenticated: true, user: req.user });
// });

router.put(
  "/update-profile",
  protect,
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "companyLogo", maxCount: 1 },
  ]),
  updateProfile
);

router.get("/profile", protect, getUserDetails);
router.post("/forgot-password", forgotPassword);
router.put("/reset-password/:token", resetPassword);
router.post("/refreshAccessToken", refreshAccessToken)

export default router;
