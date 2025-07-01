import Employee from "../../../models/Employee.js";

const updateEmployee = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Unauthorized: User not found" });
    }

    const {
      firstName,
      lastName,
      username,
      password,
      phone,
      email,
      status,
      role,
    } = req.body;
    console.log(firstName);

    if (
      !firstName ||
      !lastName ||
      !username ||
      !password ||
      !phone ||
      !email ||
      !status ||
      !role
    ) {
      return res
        .status(400)
        .json({ success: false, error: "Please fill all required fields" });
    }

    const id = req.params.id;
    const updatedEmployee = await Employee.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedEmployee) {
      return res
        .status(404)
        .json({ success: false, error: "Employee not found" });
    }

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      Employee: updatedEmployee,
    });
  } catch (error) {
    console.error("Error updating employee:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};

export default updateEmployee;
