import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    companyName: { type: String, default: null },
    phoneNumber: { type: String, default: null },
    email: { type: String, default: null, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String },
    createdAt: { type: Date, default: Date.now },
    userID: { type: Number, unique: true }, // This automatically creates the index
    uuid: { type: String, unique: true },
    firstName: { type: String, default: null },
    lastName: { type: String, default: null },
    userImage: {
      type: String,
      default: "https://cdn-icons-png.flaticon.com/512/6522/6522516.png",
    },
    address: { type: String, default: null },
    GST: { type: String, default: null },
    companyLogo: { type: String, default: null },
    verified: { type: Boolean, default: false },
    resetPasswordToken: String,
    resetPasswordExpiry: Date,
    referralCode: { type: String, unique: true, required:true },
    referredBy: {type: String, default: null },
    referralCount: { type: Number, default:0 },
    balance: {type: Number, default: 0 },
    referrer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    subscription: {
      plan: { type: String, enum: ["annually", "quarterly", "halfyearly"], default: null },
      isSubscribed: { type: Boolean, default: false },
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null },
    },
    wallet: { type: Number, default: 1000 },
    subscriptionStatus: { 
      type: String, 
      enum: ['active', 'inactive'], 
      default: 'inactive' // Initially set to 'inactive'
    },
    selectedProductsCount: { type: Number, default: 0 }, 
    refreshToken: { type: String},
    authEmail:{type: String, default: null},
    authPassword:{type: String, default: null},
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);




export default User;