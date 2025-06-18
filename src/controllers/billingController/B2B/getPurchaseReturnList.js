import PurchasesReturn from "../../../models/PurchasesReturns.js";
export const getPurchaseReturnList = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: User not found" });
    }

    let company_id = user._id;
    const { start, end } = req.params;
    const fromDate = new Date(start);
    const toDate = new Date(end);
    fromDate.setHours(0, 0, 0, 0);
    toDate.setHours(23, 59, 59, 999);
    console.log(req.params);
    const records = await PurchasesReturn.find({
      createdAt: { $gte: fromDate, $lte: toDate },
      vendor_id: company_id.toString(),
      paytype: "automatic",
    });
    if (!records.length) {
      return res.status(200).json({
        success: true,
        message: "No Purchase Return List found for the selected date range.",
        records: [],
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Purchase Return List retrieved successfully",
        records,
      });
    }
  } catch (error) {
    console.error("Error retrieving Bill:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};
