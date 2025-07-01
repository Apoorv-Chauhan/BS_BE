import Purchase from "../../../models/Purchase.js";
import Vendor from "../../../models/Vendor.js";
const purchaseList = async (req, res) => {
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
      return res
        .status(401)
        .json({
          success: false,
          message: "This vendor is not created by this user",
        });
    }
    const getPurchaseList = await Purchase.find({
      vendor_id: vendorId,
      company_id: user._id,
    });
    if (!getPurchaseList.length) {
      return res
        .status(401)
        .json({ success: false, error: "No Purchases found for this vendor" });
    } else {
      res.status(200).json({
        success: true,
        message: "Purchase List retrieved Successfully",
        getPurchaseList,
      });
    }
  } catch (error) {
    console.error("Error retrieving Purchases:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};

export default purchaseList;
