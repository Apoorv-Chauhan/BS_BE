import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import User from "../models/User.js";
import Counter from "../models/Counter.js";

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
    } = req.body;

    // Validate required fields
    if (!username || !password || !email || !phoneNumber || !companyName) {
      return res
        .status(400)
        .json({ error: "Username, password, email, phone number, and company name are required." });
    }

    // Check if user already exists by email, phone, or company name
    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNumber }, { companyName }],
    });
    if (existingUser) {
      const duplicateField = existingUser.email === email
        ? "Email"
        : existingUser.phoneNumber === phoneNumber
        ? "Phone number"
        : "Company name";
      return res.status(400).json({ error: `${duplicateField} is already registered.` });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user with provided and default values
    const newUser = new User({
      username,
      password: hashedPassword,
      email,
      companyName,
      phoneNumber,
      role: "admin", // Default role
      createdAt: new Date(),
      userId: (await User.countDocuments()) + 1, //Counter.value  // Use the incremented value from Counter
      f_name,
      l_name,
      userImage,
      defaultLanguage: "English",
      address,
      GST,
      companyLogo,
      verified: false,
    });

    // Save user to database
    const savedUser = await newUser.save();
    const token = jwt.sign({ userId: savedUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    console.log(`Verification Token for ${email}: ${token}`);
    // Send verification email
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.BASE_URL) {
      throw new Error("Email configuration missing in environment variables.");
    }
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465, // or 587 for TLS
      secure: true, // true for port 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      // tls: {
      //   rejectUnauthorized: false,
      // },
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

export default signup;
