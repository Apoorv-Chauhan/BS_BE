import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import Counter from "../../models/Counter.js";
import User from "../../models/User.js";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";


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
      return null; 
    }

   
    const referrer = await User.findOne({ referralCode }).select(
      "_id username uuid email referralCode referrals"
    );

    if (!referrer) {
      return null; 
    }

    return referrer; 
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
  html: `
  <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; background-color: #f4f4f4; padding: 20px;">
    <table style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #ddd; border-radius: 8px;">
      <thead>
        <tr>
          <th style="padding: 20px 0; text-align: center; background: #0073e6; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; color: #ffffff; font-size: 24px;">Tech Jose</h1>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding: 20px;">
            <p>Dear User,</p>
            <p>Thank you for signing up with <strong>Tech Jose</strong>. To complete your registration, please verify your email address by clicking the link below:</p>
            <p style="text-align: center;">
              <a href="${verificationLink}" style="background: #0073e6; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-size: 16px; font-weight: bold;">Verify Email</a>
            </p>
            <p>If the button above doesn't work, copy and paste the link below into your browser:</p>
            <p style="word-break: break-word; color: #0073e6;">${verificationLink}</p>
            <p>If you did not sign up for an account with us, please ignore this email.</p>
            <p>Thank you,</p>
            <p style="font-weight: bold;">The Tech Jose Team</p>
          </td>
        </tr>
        <tr>
          <td style="background: #f4f4f4; padding: 20px; text-align: center; border-top: 1px solid #ddd;">
            <p>Follow us on:</p>
            <p>
              <a href="https://www.facebook.com/profile.php?id=61570351711054&mibextid=ZbWKwL" style="margin: 0 10px; text-decoration: none; color: #0073e6;">
                <img src="https://img.icons8.com/color/48/facebook.png" alt="Facebook" style="vertical-align: middle;" width="24" />
              </a>
              <a href="https://www.instagram.com/_tech_jose_/profilecard/?igsh=cGg5YndmYmtwMjVq" style="margin: 0 10px; text-decoration: none; color: #0073e6;">
                <img src="https://img.icons8.com/color/48/instagram-new.png" alt="Instagram" style="vertical-align: middle;" width="24" />
              </a>
            </p>
            <p style="font-size: 12px; color: #555;">
              © 2024 Tech Jose. All Rights Reserved.
            </p>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  `,
};


    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message:
        "User registered successfully. Please check your email to verify your account.",
      user: savedUser,
    });
  } catch (error) {
    console.error("Error in signup:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


initializeCounter();

export default signup;
