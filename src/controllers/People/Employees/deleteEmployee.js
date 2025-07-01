import Employee from "../../../models/Employee.js";
export const deleteEmployee = async (req, res) => {
  console.log("In deleteEmployee");
  const user=req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
}
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({ success: false,message: "Employee ID is required" });
    }

    const deleted = await Employee.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ success: false,message: "Employee not found" });
    }

    res.status(200).json({ success: true,message: "Employee deleted successfully" });
  } catch (err) {
    console.error("Delete Employee Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};