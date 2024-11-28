import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import Counter from "../../models/Counter.js";
import User from "../../models/User.js";
import { v4 as uuidv4 } from "uuid";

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
      f_name,
      l_name,
      userImage,
      address,
      GST,
      companyLogo,
      verified: false,
    });

    const savedUser = await newUser.save();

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
