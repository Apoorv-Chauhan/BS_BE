import Employee from "../../../models/Employee.js"
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

// Create a new employee
export const createEmployee = async (req, res) => {
  console.log("In createEmployee");
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
}
  try {
    

    const { firstName, lastName, username, password, phone, email, status, role } = req.body;

    // Check if the username already exists
    const existing = await Employee.findOne({ username });
    if (existing) {
      return res.status(409).json({ success: false,message: "Username already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);
    const userUUID = uuidv4();
    // Create and save the new employee
    const newEmployee = new Employee({
      firstName,
      lastName,
      username,
      password: hashedPassword,
      phone,
      email,
      status,
      role,
      createdBy: user._id,
      uuid: userUUID,
    });

    await newEmployee.save();
    res.status(201).json({ success: false,message: "Employee created", employee: newEmployee });
  } catch (err) {
    console.error("Create Employee Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
