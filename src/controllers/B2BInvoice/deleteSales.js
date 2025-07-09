import Purchase from "../../models/Purchase.js";
import PurchaseReturn from "../../models/PurchasesReturns.js";

export const deleteB2BSales = async (req, res) => {
  const { type, id } = req.params;

  if (!type || !id) {
    return res.status(400).json({ success: false, msg: "Type or ID is missing" });
  }

  try {
    let deletedDoc;

    if (type === "purchase") {
      deletedDoc = await Purchase.findByIdAndDelete(id);
    } else if (type === "purchasereturn") {
      deletedDoc = await PurchaseReturn.findByIdAndDelete(id);
    } else {
      return res.status(400).json({ success: false, msg: "Invalid type. Use 'purchase' or 'purchasereturn'" });
    }

    if (!deletedDoc) {
      return res.status(404).json({ success: false, msg: `${type} record not found` });
    }

    return res.status(200).json({
      success: true,
      msg: `${type} record deleted successfully`,
      data: deletedDoc
    });

  } catch (error) {
    console.error("Error deleting B2B sale:", error);
    return res.status(500).json({ success: false, msg: "Internal server error" });
  }
};
