import Customer from "../../models/Customer.js";
import PurchasesReturn from "../../models/PurchasesReturns.js";


export const getPurchaseReturnList = async (req, res) => {
  try {
    const user = req.user;
    const { start, end } = req.params;

    if (!user || !user._id) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: User not found" });
    }
    const startDate = new Date(start);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(end);
    endDate.setHours(23, 59, 59, 999);
    
    
    if (isNaN(startDate) || isNaN(endDate)) {
      return res.status(400).json({ success: false, message: "Invalid date format" });
    }
    console.log("Company ID:", user._id.toString());
    console.log("Date Range:", startDate.toISOString(), "to", endDate.toISOString());


   

    const data = await PurchasesReturn.find({
      createdAt: { $gte: startDate, $lte: endDate },
      vendor_id: user._id.toString(),
      company_id:user._id,
      paytype: "automatic",
    });
    if (!data.length === 0) {
      return res.status(404).json({
        success: true,
        message: "No Purchase Return List found for the selected date range.",
        records:[],
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Purchase Return List retrieved successfully",
        records: data,
      });
    }
  } catch (error) {
    console.error("Error retrieving Bill:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};
