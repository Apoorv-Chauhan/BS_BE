import Bill from "../../../models/Bill.js";
import User from "../../../models/User.js";
import Vendor from "../../../models/Vendor.js";
let vendorid=0;
let vendordatavalue;
let company_id =0;let user_id=0;let company_logo='';let company_name='';let company_address='';let company_gst='';let customerdatavalue;

export const getVendorByPhone = async (req, res) => {
    try {
      const user1 = req.user;
      user_id=user1._id;
      const { phone } = req.params; 
      const vendorcheck = await Vendor.findOne({ phone });
      console.log(phone);
      if (!vendorcheck) {
        return res.status(404).json({ error: "Vendor not found" });
      }else{
        vendorid=vendorcheck._id;
        const user = await User.findById(user_id);
       vendordatavalue=vendorcheck;
  
        if (!user) {
          return res.status(404).json({ error: "User not found" });
        }
         company_name = user.companyName || "Unknown Company";
         company_address = user.address || "N/A";
         company_gst = user.GST || "N/A";
         company_logo = user.companyLogo || null;
         company_id = user._id;
        
        const findDueAmount = await Bill.findOne({ 
          $and:[{ vendor_id: vendorid },{ company_id: company_id }]
        })
        .sort({ created_at: -1 })
        .limit(1);
        res.status(200).json({ message: "Vendor found", vendor:vendorcheck,DueAmount:findDueAmount,company_id:company_id});
      }    
  
    } catch (error) {
      console.error("Error fetching vendor by phone:", error);
      res
        .status(500)
        .json({ error: "Internal Server Error", details: error.message });
    }
  };
  