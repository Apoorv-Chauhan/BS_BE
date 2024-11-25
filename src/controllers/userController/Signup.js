// Import necessary modules and models
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import Counter from "../../models/Counter.js";
import User from "../../models/User.js";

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

    // Check for existing user with same email, phone number, or company name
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

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Fetch and increment userId counter atomically
    const userIdCounter = await Counter.findOneAndUpdate(
      { name: "userId" },
      { $inc: { value: 1 } },
      { new: true, upsert: true } // Ensures creation if not found
    );

    // Create new user with the incremented counter value
    const newUser = new User({
      username,
      password: hashedPassword,
      email,
      companyName,
      phoneNumber,
      role: "admin", // Default role
      createdAt: new Date(),

      userID: userIdCounter.value, // Use the incremented value from Counter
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

    // Send verification email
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
