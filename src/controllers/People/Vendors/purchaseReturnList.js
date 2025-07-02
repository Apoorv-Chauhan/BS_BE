import PurchasesReturn from "../../../models/PurchasesReturns.js";
import Vendor from "../../../models/Vendor.js";
const purchaseReturnList = async (req, res) => {
  const { vendorId } = req.body;
  const user = req.user;
  try {
    if (!vendorId)
      return res
        .status(401)
        .json({ success: false, message: "VendorId is required" });
    const vendors = await Vendor.find({
      createdBy: user._id,
      _id: vendorId,
    });
    if (vendors.length == 0) {
      return res.status(401).json({
        success: false,
        message: "This vendor is not created by this user",
      });
    }
    const getPurchaseReturnList = await PurchasesReturn.find({
      vendor_id: vendorId,
      company_id: user._id,
    });
    if (!getPurchaseReturnList.length) {
      return res.status(401).json({
        success: false,
        error: "No purchase returns found for this user",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Purchase Return List retrieved Successfully",
        getPurchaseReturnList,
      });
    }
  } catch (error) {
    console.error("Error retrieving Purchases:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};

export default purchaseReturnList;
