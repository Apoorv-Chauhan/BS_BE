
import Employee from '../../../models/Employee.js';

const getEmployee = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const employees = await Employee.find({ createdBy: user._id });
        if (!employees.length) {
            return res.status(404).json({ success: false, error: "No employee found for this user" });
        }

        res.status(200).json({
            success: true,
            message: "Employee retrieved successfully",
            employees,
        });
    } catch (error) {
        console.error("Error retrieving Employee:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default getEmployee;