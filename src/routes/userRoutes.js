import express from "express";
import signup from "../controllers/Signup.js";
import login from "./../controllers/Login.js";
import verifyEmail from "./../controllers/VerifyEmail.js";
import updateProfile from "./../controllers/UpdateProfile.js"
import {
  forgotPassword,
  resetPassword,
} from "../controllers/ForgotPassword.js";
import updateProfile from "../controllers/UpdateProfile.js";

const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.get("/verify-email", verifyEmail);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password", resetPassword);

router.post("/updateprofile",updateProfile)

export default router;
