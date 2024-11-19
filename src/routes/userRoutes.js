import express from "express";
import signup from "../controllers/Signup.js";
import login from "./../controllers/Login.js";
import logout from "../controllers/Logout.js";
import verifyEmail from "./../controllers/VerifyEmail.js";
import {updateProfile,  getUserDetails } from "../controllers/UpdateProfile.js"
import {
  forgotPassword,
  resetPassword,
} from "../controllers/ForgotPassword.js";
import authMiddleware from "../utils/authMiddleware.js";


const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", logout);

router.get("/verify-email", verifyEmail);

router.get('/profile/:userID', authMiddleware,getUserDetails);

router.post("/forgot-password", forgotPassword);

router.put("/reset-password/:token", resetPassword);

router.post("/updateprofile",updateProfile)

export default router;
