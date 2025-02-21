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
import getAlluser from "../controllers/userController/getAllUsers.js";
import { deleteUser } from "../controllers/userController/deleteUser.js";
import { refreshAccessToken } from "../controllers/userController/refereshAccessToken.js";

const router = express.Router();

// Define routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/verify-email", verifyEmail);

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

router.get("/getalluser", getAlluser)
router.post("/deleteuser",deleteUser)
router.post("/refreshAccessToken", refreshAccessToken)

export default router;
