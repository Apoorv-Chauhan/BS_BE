import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import Counter from "../../models/Counter.js";
import User from "../../models/User.js";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";

// Initialize counter for user IDs
const initializeCounter = async () => {
  try {
    const existingCounter = await Counter.findOne({ name: "userId" });
    if (!existingCounter) {
      await Counter.create({ name: "userId", value: 0 });
      console.log("Counter initialized successfully.");
    }
  } catch (error) {
    console.error("Error initializing counter:", error);
  }
};

// Validate referral code
const validateReferralCode = async (referralCode) => {
  try {
    if (!referralCode) {
      return null; // No referral code provided
    }

    // Find the user with the matching referral code
    const referrer = await User.findOne({ referralCode }).select(
      "_id username uuid email referralCode referrals"
    );

    if (!referrer) {
      return null; // Invalid referral code
    }

    return referrer; // Return valid referrer
  } catch (error) {
    console.error("Error validating referral code:", error);
    throw new Error("Error validating referral code");
  }
};

const signup = async (req, res) => {
  try {
    const {
      username,
      password,
      email,
      companyName,
      phoneNumber,
      f_name,
      l_name,
      userImage,
      address,
      GST,
      companyLogo,
      manualReferralCode,
    } = req.body;

    const referralCodeFromQuery = req.query.referralCode;

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required." });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNumber }, { companyName }],
    });

    if (existingUser) {
      const errorField =
        existingUser.email === email
          ? "Email"
          : existingUser.phoneNumber === phoneNumber
          ? "Phone number"
          : "Company name";
      return res
        .status(400)
        .json({ error: `${errorField} is already registered.` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userIdCounter = await Counter.findOneAndUpdate(
      { name: "userId" },
      { $inc: { value: 1 } },
      { new: true, upsert: true }
    );
    const userUUID = uuidv4();

    const generateReferralCode = () => {
      return crypto.randomBytes(4).toString("hex").toUpperCase();
    };
    const newReferralCode = generateReferralCode();

    let referrer = null;
    const referralCodeToUse = referralCodeFromQuery || manualReferralCode;

    if (referralCodeToUse) {
      referrer = await validateReferralCode(referralCodeToUse);
      if (!referrer) {
        return res.status(400).json({ error: "Invalid referral code provided." });
      }
    }

    const newUser = new User({
      username,
      password: hashedPassword,
      email,
      companyName,
      phoneNumber,
      role: "admin",
      createdAt: new Date(),
      userID: userIdCounter.value,
      uuid: userUUID,
      referralCode: newReferralCode,
      referrer: referrer ? referrer._id : null,
      f_name,
      l_name,
      userImage:
        userImage || "https://cdn-icons-png.flaticon.com/512/6522/6522516.png",
      address,
      GST,
      companyLogo,
      verified: false,
    });

    const savedUser = await newUser.save();

    if (referrer) {
      await User.findByIdAndUpdate(referrer._id, {
        $push: { referrals: savedUser.uuid },
      });
    }

    const token = jwt.sign({ userId: savedUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const verificationLink = `${process.env.BASE_URL}/api/users/verify-email?token=${token}`;
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify Your Email",
      html: `<p>Please verify your email by clicking the following link:</p>
             <a href="${verificationLink}">Verify Email</a>`,
    };

    await transporter.sendMail(mailOptions);

    const referralLink = `http://localhost:5000/signup?referralCode=${newReferralCode}`;

    res.status(201).json({
      message:
        "User registered successfully. Please check your email to verify your account.",
      user: savedUser,
      referralLink,
      // referrer: referrer
      //   ? {
      //       referrerId: referrer._id,
      //       username: referrer.username,
      //       email: referrer.email,
      //       UUID: referrer.uuid,
      //     }
      //   : null,
    });
  } catch (error) {
    console.error("Error in signup:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


// Initialize counter
initializeCounter();

export default signup;
