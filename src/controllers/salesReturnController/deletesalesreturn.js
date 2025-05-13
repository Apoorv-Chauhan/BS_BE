import {SalesReturn}from "../../models/SalesReturn.js";
 const deletesalesreturn = async (req, res) => {
  console.log("In deleteSales");
  const user=req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
}
  try {
    const { id } = req.params;
    console.log(id);
    if (!id) {
      return res.status(200).json({ success: false,message: "sales return ID is required" });
    }

    const deleted = await SalesReturn.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(200).json({ success: false,message: "sales return not found" });
    }

    res.status(200).json({ success: true,message: "sales return deleted successfully" });
  } catch (err) {
    console.error("Delete  sales return Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
export default deletesalesreturn;