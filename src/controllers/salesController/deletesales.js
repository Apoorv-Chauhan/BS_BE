
import Bill from "../../models/Bill.js";
 const deleteSales = async (req, res) => {
  console.log("In deleteSales");
  const user=req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
}
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(200).json({ success: false,message: "Bill ID is required" });
    }

    const deleted = await Bill.findByIdAndDelete(id);
    

    if (!deleted) {
      return res.status(200).json({ success: false,message: "bill not found" });
    }

    res.status(200).json({ success: true,message: "bill deleted successfully" });
  } catch (err) {
    console.error("Delete  bill Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
export default deleteSales;
