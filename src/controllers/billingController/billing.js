import Bill  from "../../models/Bill.js";
import { Product } from "../../models/Product.js";
import Customer from "../../models/Customer.js";
import User from "../../models/User.js";
import pkg from "number-to-words";
import { generateInvoicePDF } from "./template/invoiceTemplate.js";
import { v4 as uuidv4 } from 'uuid';

const { toWords } = pkg;

let customerid=0;
let company_id =0;let user_id=0;let company_logo='';let company_name='';let company_address='';let company_gst='';let customerdatavalue;

export const getCustomerByPhone = async (req, res) => {
  try {
    const user1 = req.user;
    user_id=user1._id;
    const { phoneNumber } = req.params; 
    const customercheck = await Customer.findOne({ phoneNumber });
    if (!customercheck) {
      return res.status(404).json({ error: "Customer not found" });
    }else{
      customerid=customercheck._id;
      const user = await User.findById(user_id);
     customerdatavalue=customercheck;

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
       company_name = user.companyName || "Unknown Company";
       company_address = user.address || "N/A";
       company_gst = user.GST || "N/A";
       company_logo = user.companyLogo || null;
       company_id = user._id;
      
      const findDueAmount = await Bill.findOne({ 
        $and:[{ customer_id: customerid },{ company_id: company_id }]
      })
      .sort({ created_at: -1 })
      .limit(1);
      res.status(200).json({ message: "Customer found", customer:customercheck,DueAmount:findDueAmount,company_id:company_id});
    }    

  } catch (error) {
    console.error("Error fetching customer by phone:", error);
    res
      .status(500)
      .json({ error: "Internal Server Error", details: error.message });
  }
};

export const conformBill = async (req, res) => {
  const { totalItems,totalProfit,totalAmount, amountGiven, totalPaymentDue, todayPaymentDue,customer_phone, items, name, email,city} = req.body;
  if(customerid==0){
    console.log(customerid)
    const customer = await Customer.findOne({
      $and:[{ phoneNumber: customer_phone },{ createdBy: user_id }]
    });
    if (!customer) {
      const customerdata = new Customer({
        name,
        phoneNumber:customer_phone,
        email,
        city,
        createdBy:user_id
      });

      await customerdata.save();

     
      const customerrec = await Customer.findOne({
        $and:[{ phoneNumber: customer_phone },{ createdBy: user_id }]
      });
      customerdatavalue=customerrec;
      const user = await User.findById(user_id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      //  company_name = user.companyName || "Unknown Company";
      //  company_address = user.address || "N/A";
      //  company_gst = user.GST || "N/A";
      //  company_logo = user.companyLogo || null;
      //  company_id = user._id;
    }
  }
  // Create the bill document    
  const record = await new Bill({
    bill_no:uuidv4(), 
    customer_id: customerid,
    customer_name: customerdatavalue.name,
    customer_number: customer_phone,
    items: items,
    totalItems:totalItems,
    totalProfit : totalProfit || 0,
    totalAmount:totalAmount,
    paidAmount:amountGiven,
    totalPaymentDue:totalPaymentDue,
    todayPaymentDue:todayPaymentDue,
    company_id: company_id
    }).save();    
    customerid=0;
res.status(200).json(record);   

   // Check if items array is not empty
  //  if (!items || items.length === 0) {
  //   return res.status(400).json({ error: "No items provided for billing" });
  // }
  // for (let i = 0; i < items.length; i++) {
  //   if (!items[i].qty || items[i].qty <= 0 || Number.isNaN(items[i].qty)) {
  //     return res.status(400).json({ error: "Quantity should be greater than 0 for item " + items[i].pname });
  //   }
  // }




//    const billItems = [];
//    const outOfStockItems = [];
//    const productNotFoundItems = [];
// let total_profit=0;
//    // Process each bill item
//    for (const item of items) {
//      const product = await Product.findOne({
//        $and: [
//          { createdBy: user_id },
//          {
//            $or: [
//              { product_code: item.pCode },
//              { pname: item.pname }
//            ]
//          }
//        ]
//      });

//      if (!product) {
//        productNotFoundItems.push({
//          pname: item.pname,
//          pCode: item.pCode,
//        });
//        continue;
//      }

//      if (product.stock < item.qty) {
//        outOfStockItems.push({
//          pname: product.pname,
//          pCode: product.product_code,
//          stock: product.stock,
//          qty: item.qty,
//        });      
//        continue
//      }
//       /*   profit */
//      let qtydata=item.qty;
//      let discountAmount= product.selling_price * item.qty * (product.discount / 100)
//      let actual=product.selling_price-product.purchase_price-product.discount / 100;
//      let profitamnt=qtydata * actual;
//      total_profit=total_profit+profitamnt;
//      /*   profit */
//      const itemDetails = {
//        p_name: product.pname,
//        product_code: product.product_code,
//        qty: item.qty,
//        unitPrice: product.selling_price ,
//        gst: product.gst_percent+ " %",
//        cgst: product.gst_percent / 2 + " %",
//        sgst: product.gst_percent / 2 + " %",
//        net: product.selling_price * item.qty,
//        discountAmount: product.discount / 100,
//        total: total,
//        profit:profitamnt
//      };

//      billItems.push(itemDetails);
//     }

//       total: (product.selling_price * item.qty) - ( product.selling_price * item.qty * (product.discount / 100) ),

    
   
}