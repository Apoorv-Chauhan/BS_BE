import Bill  from "../../models/Bill.js";
import { Product } from "../../models/Product.js";
import Customer from "../../models/Customer.js";
import User from "../../models/User.js";
import pkg from "number-to-words";
import { generateInvoicePDF } from "./template/invoiceTemplate.js";
import { v4 as uuidv4 } from 'uuid';


let customerid=0;
let company_id =0;let user_id=0;let company_logo='';let company_name='';let company_address='';let company_gst='';let customerdatavalue;let userinfo='';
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
     userinfo=user;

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


var billdata='0';

const outOfStockItems = [];
const productNotFoundItems = [];
export const conformBill = async (req, res) => {
  const { discountAmount,totalItems,totalAmount, amountGiven, totalPaymentDue, todayPaymentDue,customer_number, items, customer_name, customer_email,customer_city} = req.body;

  if(customerid==0){
    const customer = await Customer.findOne({
      $and:[{ phoneNumber: customer_number },{ createdBy: user_id }]
    });
    if (!customer) {
      const customerdata = new Customer({
        customer_name,
        customer_number,
        customer_email,
        customer_city,
        createdBy:user_id
      });

      await customerdata.save();     
      const customerrec = await Customer.findOne({
        $and:[{ phoneNumber: customer_phone },{ createdBy: user_id }]
      });
      customerdatavalue=customerrec;
      const user = await User.findById(user_id);
      userinfo=user;
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

    }
  }
  let totalProfit=0;

     for (const item of items) {
     const product = await Product.findOne({
       $and: [
         { createdBy: user_id },
         {
           $or: [
             { product_code:item.product_code }
              ,{ pname: item.p_name }
           ]
         }
       ]
     });

     if (!product) {
       productNotFoundItems.push({
         pname: item.p_name,
         pCode: item.product_code,
       });
       continue;
     }

     let actual=(product.selling_price)-(product.purchase_price)-(discountAmount);
     let profitamnt=(item.qty) * actual; 
     totalProfit=totalProfit+profitamnt;

    let availablestock=(product.stock)-(item.qty);   
    product.stock = availablestock;
    await product.save();
    }
  // Create the bill document    
  const record = await new Bill({
    bill_no:uuidv4(), 
    customer_id: customerid,
    customer_name: customerdatavalue.name,
    customer_number: customer_number,
    items: items,
    totalItems:totalItems,
    totalProfit : totalProfit,
    totalAmount:totalAmount,
    paidAmount:amountGiven,
    totalPaymentDue:totalPaymentDue,
    todayPaymentDue:todayPaymentDue,
    company_id: company_id,
    availablestockupdate:0
    }).save();    
    customerid=0;
    billdata=record;
    const pdfBuffer = await generateInvoicePDF(record,userinfo,customerdatavalue);
    res.status(200).send(pdfBuffer);
}


export const downloadInvoice = async (req, res) => {
  try {
    const { billId } = req.params;
    const bill = await Bill.findById(billId);

    if (!bill) {
      return res.status(404).json({ error: "Invoice not found" });
    }
      const pdfBuffer = await generateInvoicePDF(bill);

    res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Error downloading invoice:", error);
    res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
};