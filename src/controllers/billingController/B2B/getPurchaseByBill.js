import Purchase from "../../../models/Purchase.js";
import User from "../../../models/User.js";
import Vendor from "../../../models/Vendor.js";

const getPurchaseByBill = async (req, res) => {
  const { billNo } = req.query;

  try {
    const user1 = req.user;
        if (!user1) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }
      const bill = await Purchase.findOne({ bill_no:billNo });

      if (!bill) {
        return res.status(404).json({ error: 'Bill not found' });
      }

      const Vendorrec = await Vendor.findOne({
        $and:[{ vendorUserID: bill.vendorUserID },{ createdBy: user1._id }]
      });
      
      if (!Vendorrec) {
        return res.status(404).json({ success: false,message: "Vendor not found" });
      }
        let vendorid=Vendorrec._id;     
        let vendorphone=Vendorrec.phone;  
        let vendorUserID = Vendorrec.vendorUserID;
        let Vendorrecordvalue=Vendorrec;
        const user = await User.findById(user1._id);  
        let userinfo=user;
        if (!user) {
          return res.status(404).json({ success: false,message: "User not found" });
        }
         let company_name = user.companyName || "Unknown Company";
         let company_address = user.address || "N/A";
         let company_gst = user.GST || "N/A";
         let company_logo = user.companyLogo || null;
         let company_id = user._id;    

         let currentdue=Vendorrec.Outstanding_Payable;






      return res.status(200).json({
        bill,
        currentdue: currentdue,
        Vendorrec: Vendorrec,
        company_id: company_id,
        company_gst,
        company_name,
        company_address
      });
  } catch (err) {
    console.log(err);
    
    res.status(500).json({ error: 'Failed to fetch bills' });
  }
};

export default getPurchaseByBill;
