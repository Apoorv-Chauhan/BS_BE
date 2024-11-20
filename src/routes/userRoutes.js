import express from "express";
import signup from "../controllers/Signup.js";
import login from "./../controllers/Login.js";
import verifyEmail from "./../controllers/VerifyEmail.js";
import { updateProfile, getUserDetails } from "../controllers/UpdateProfile.js";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/userController/ForgotPassword.js";
import authMiddleware from "../utils/authMiddleware.js";
import signup from "./../controllers/userController/Signup.js";
import login from "./../controllers/userController/Login.js";
import verifyEmail from "../controllers/userController/VerifyEmail.js";

const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", logout);

router.get("/verify-email", verifyEmail);

router.get("/profile/:userID", authMiddleware, getUserDetails);

router.post("/forgot-password", forgotPassword);

router.put("/reset-password/:token", resetPassword);

router.post("/updateprofile", updateProfile);

export default router;
