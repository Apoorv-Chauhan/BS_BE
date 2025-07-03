import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Should be hashed before saving
  phone: { type: String },
  email: { type: String },
  status: { type: String, enum: ["Approved", "Rejected", "Working"], default: "Working" },
  role: { type: String, default: "Cashier" },
  verified: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Links to creator
  uuid: { type: String, unique: true },
}, {
  timestamps: true
});

const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;
