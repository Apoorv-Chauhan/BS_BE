// Import necessary modules and models
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import counter from "../models/Counter.js"; 

// Function to initialize the Counter if it doesn't exist
const initializeCounter = async () => {
  try {
    const userIdCounter = await Counter.findOne({ name: "userId" });
    if (!userIdCounter) {
      await Counter.create({ name: "userId", value: 1 });
      console.log("Initialized userId counter.");
    }
  } catch (error) {
    console.error("Error initializing counter:", error);
  }
};

// Signup function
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
    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required." });
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ error: "Email is already registered." });
    }

    // Check if phone number already exists
    const existingPhoneNumber = await User.findOne({ phoneNumber });
    if (existingPhoneNumber) {
      return res
        .status(400)
        .json({ error: "Phone number is already registered." });
    }

    // Check if company name already exists
    const existingCompanyName = await User.findOne({ companyName });
    if (existingCompanyName) {
      return res
        .status(400)
        .json({ error: "Company name is already registered." });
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
      userId: counter.value, // Use the incremented value from Counter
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

// Call initializeCounter function at application startup
initializeCounter();

export default signup;
