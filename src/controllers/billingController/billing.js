import Bill from "../../models/Bill.js";
import { Product } from "../../models/Product.js";
import Customer from "../../models/Customer.js";
import { SalesReturn } from "../../models/SalesReturn.js";
import User from "../../models/User.js";
import pkg from "number-to-words";
import { generateInvoicePDF } from "./template/invoiceTemplate.js";
import { v4 as uuidv4 } from 'uuid';
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
import { getNextBillNumberWithRetry } from "./billNumberGenerator.js";


let customerid = 0;
let company_id = 0; let user_id = 0; let customerdatavalue = ''; let userinfo = ''; let customer_phone = ''; let company_logo = ''; let company_name = ''; let company_address = ''; let company_gst = ''; let Outstanding_Payable = ''; let Outstanding_Receivable = '';
export const getCustomerByPhone = async (req, res) => {
  try {
    const user1 = req.user;
    // console.log(user1);
    user_id = user1._id;
    const { phoneNumber } = req.params;
    const customercheck = await Customer.findOne({ phoneNumber: phoneNumber, createdBy: user1._id });
    if (!customercheck) {
      return res.status(404).json({ success: false, message: "Customer not found", user_id: user1._id, phoneNumber: phoneNumber });
    } else {
      customerid = customercheck._id;
      customer_phone = customercheck.customer_phone;
      const user = await User.findById(user_id);
      customerdatavalue = customercheck;
      userinfo = user;

      if (!user) {
        return res.status(404).json({ success: false, error: "User not found" });
      }
      company_name = user.companyName || "Unknown Company";
      company_address = user.address || "N/A";
      company_gst = user.GST || "N/A";
      company_logo = user.companyLogo || null;
      company_id = user._id;

      const findDueAmount = await Bill.findOne({
        $and: [{ customer_id: customerid }, { company_id: company_id }]
      })
        .sort({ created_at: -1 })
        .limit(1);
      res.status(200).json({ success: true, message: "Customer found", customer: customercheck, DueAmount: findDueAmount, company_id: company_id });
    }

  } catch (error) {
    console.error("Error fetching customer by phone:", error);
    res
      .status(500)
      .json({ error: "Internal Server Error", details: error.message });
  }
};


var billdata = '0';

const outOfStockItems = [];
const productNotFoundItems = [];
let totaldiscount = 0;
export const conformBill = async (req, res) => {
  const {
    discountAmount,
    totalItems,
    totalAmount,
    amountGiven,
    totalPaymentDue,
    todayPaymentDue,
    customer_number,
    customer_name,
    customer_email,
    customer_city,
    paymentMode
  } = req.body;
  const pdf = req.file;
  const items = JSON.parse(req.body.items);
  // const items = req.body.items;
  const user1 = req.user;
  // console.log(user1);
  user_id = user1._id;
  company_id = user_id;

  if (customerid == 0) {
    const customer = await Customer.findOne({
      $and: [{ phoneNumber: customer_number }, { createdBy: user_id }],
    });
    if (!customer) {
      const customerdata = new Customer({
        name: customer_name,
        phoneNumber: customer_number,
        email: customer_email,
        city: customer_city,
        createdBy: user_id,
        Outstanding_Payable: 0,
        Outstanding_Receivable: 0,
        totalSpend: 0,
        shopkeeperdue: 0,
      });

      await customerdata.save();
      const customerrec = await Customer.findOne({
        $and: [{ phoneNumber: customer_number }, { createdBy: user_id }],
      });

      customerdatavalue = customerrec;
      customerid = customerrec._id;

      const user = await User.findById(user_id);
      userinfo = user;
      if (!user) {
        return res
          .status(404)
          .json({ success: false, error: "User not found" });
      }
    }
  }
  let totalProfit = 0;
  for (const item of items) {
    const product = await Product.findOne({
      $and: [
        { createdBy: user_id },
        {
          $or: [{ product_code: item.product_code }, { pname: item.p_name }],
        },
      ],
    });

    if (!product) {
      productNotFoundItems.push({
        pname: item.p_name,
        pCode: item.product_code,
      });
      continue;
    }

   
     let actual =
       product.selling_price - product.purchase_price;
     let tot = item.qty * actual;
    let profit= tot -item.discountAmount;
    totalProfit = totalProfit + profit;

    let availablestock = product.stock - item.qty;
    product.stock = availablestock;
    await product.save();
  }

  //update product stock count
  const customerupdate = await Customer.findOne({
    $and: [{ phoneNumber: customer_number }, { createdBy: user_id }],
  });
  Outstanding_Payable = customerupdate.Outstanding_Payable;
  Outstanding_Receivable = customerupdate.Outstanding_Receivable;
  customerupdate.Outstanding_Payable =
    Number(todayPaymentDue) + Number(Outstanding_Payable);
  if (customerupdate.shopkeeperdue > 0) {
    customerupdate.shopkeeperdue =
      customerupdate.shopkeeperdue - customerupdate.Outstanding_Payable;
      if (customerupdate.shopkeeperdue == 0) {
        customerupdate.Outstanding_Payable = customerupdate.shopkeeperdue;
      }
    if (customerupdate.shopkeeperdue < 0) {
      customerupdate.Outstanding_Payable = -customerupdate.shopkeeperdue;
      customerupdate.shopkeeperdue = 0;
    }
  }
  customerupdate.Outstanding_Receivable =
    Number(Outstanding_Receivable) + Number(amountGiven);
  let totalSpend = customerupdate.totalSpend;
  customerupdate.totalSpend = Number(totalSpend) + Number(totalAmount);
  await customerupdate.save();
  if (!Array.isArray(items)) {
    return res
      .status(400)
      .json({ success: false, error: "Invalid items format" });
  }
  // Create the bill document
  const bill_no = await getNextBillNumberWithRetry("customer");
  const record = await new Bill({
    // bill_no:uuidv4(),
    bill_no,
    customer_id: customerid,
    customer_name: customerdatavalue.name,
    customer_number: customer_number,
    items: items,
    totalItems: totalItems,
    totalProfit: totalProfit,
    totalAmount: totalAmount,
    paidAmount: amountGiven,
    totalPaymentDue: totalPaymentDue,
    todayPaymentDue: todayPaymentDue,
    totalDiscount: discountAmount,
    company_id: company_id,
    paymentMode: paymentMode
  }).save();
  customerid = 0;
  billdata = record;
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "janethmario07@gmail.com",
      pass: "ukrlsxlprqwonqpw",
    },
  });
  console.log(pdf);
  const mailOptions = {
    from: "janethmario07@gmail.com",
    to: customerdatavalue.email,
    subject: "Here is your generated PDF1",
    text: "Please find attached the generated PDF.",
    // attachments: [
    //   {
    //     filename: 'Techjose Invoice.pdf',
    //     content: pdf,
    //     encoding: 'base64',
    //   },
    attachments: [
      {
        filename: "Techjose Invoice.pdf",
        content: pdf.buffer, // base64 string
        encoding: "base64",
        contentType: "application/pdf",
      },
    ],
    //],
  };
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.response);
  } catch (error) {
    console.error("Error sending email:", error);
    console.error("Error details:", error.stack);
  }
  await downloadInvoice(customerdatavalue.email, pdf);
  res.status(200).send({ success: true, message: record });
};

// let availablestock = 0;

export const razorpayWebhook = async (req, res) => {
  try {
    //console.log("Webhook received");
    const event = req.body;
    if (event.event === "payment_link.paid") {
      const paymentLink = event.payload.payment_link.entity;
      const bill_no = paymentLink.notes?.bill_no;
      if (!bill_no) {
        return res.status(400).json({ msg: "Bill not Found" });
      }

      const existingBill = await Bill.findOne({ bill_no });

      if (!existingBill) {
        return res.status(404).send({ message: "Bill not found" });
      }
      const paidAmount = paymentLink.amount_paid / 100;  // Razorpay amount to INR

      const currentDue = Number(existingBill.totalPaymentDue) || 0;
      const currentPaid = Number(existingBill.paidAmount) || 0;

      const newDue = Math.max(currentDue - paidAmount, 0);
      const newPaidAmount = currentPaid + paidAmount;

      const updated = await Bill.findOneAndUpdate(
        { bill_no },
        {
          paidAmount: newPaidAmount,
          totalPaymentDue: newDue,
          paymentStatus: newDue <= 0 ? "Paid" : "Partial",
          paymentId: paymentLink.id,
          paymentDate: new Date(paymentLink.created_at * 1000),
        },
        { new: true }
      );
      const formattedAmount = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
      }).format(updated.paidAmount);

      res.status(200).send({
        message: "Bill updated successfully",
        bill: {
          bill_no: updated.bill_no,
          paymentStatus: updated.paymentStatus,
          paidAmount: formattedAmount,
          paymentDate: updated.paymentDate
        }
      });
    } else {
      res.status(400).send({ message: "Unhandled event type" });
    }

  } catch (error) {
    console.log(error);
    res.status(500).send("Server Error");
  }
};


let availablestock = 0;

export const SalesReturnbill = async (req, res) => {
  const { billno, totalItems, totalAmount, amountGiven, totalPaymentDue, todayPaymentDue, reason,paymentMode } = req.body;
  let { items } = req.body;
 const user1 = req.user;
  // console.log(user1);
  user_id = user1._id;
  const billdata = await Bill.findOne({
        $and: [{ bill_no: billno }]
      });
   

  const customerrec = await Customer.findOne({
  $and: [{ phoneNumber: billdata.customer_number }, { createdBy: user_id }],
});

if (!customerrec) {
  return res.status(401).json({ success: false, error: "Please Enter Correct Bill No" });
}     
      customerdatavalue = customerrec;
      customerid = customerrec._id;
  for (const item of items) {
    const product = await Product.findOne({
      $and: [
        { createdBy: user_id },
        {
          $or: [
            { product_code: item.product_code }
            , { pname: item.p_name }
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
    availablestock = (product.stock) + (item.qty);
    product.stock = availablestock;
    await product.save();

  }
  items.forEach(item => {
    if (item.gst === 0 || item.gst === null) {
      delete item.gst;
    }
  });

  items.forEach(item => {
    if (item.discountAmount === 0 || item.gst === null) {
      delete item.discountAmount;
    }
  });
  //update product stock count 
  const customerupdaterec = await Customer.findOne({
    $and: [{ phoneNumber: billdata.customer_number }, { createdBy: user_id }]
  });
  if (customerupdaterec) {
    Outstanding_Payable = customerupdaterec.Outstanding_Payable;
    Outstanding_Receivable = customerupdaterec.Outstanding_Receivable;
    customerupdaterec.Outstanding_Payable = Number(todayPaymentDue) - Number(Outstanding_Payable);
    customerupdaterec.Outstanding_Receivable = Number(Outstanding_Receivable) - Number(amountGiven);
    let totalSpend = customerupdaterec.totalSpend;
    customerupdaterec.totalSpend = Number(totalSpend) - Number(totalAmount);
    await customerupdaterec.save();
  }
  // Create the bill document    
  const record = await new SalesReturn({
    bill_no: billno,
    customer_id: customerid,
    items: items,
    totalItems: totalItems,
    totalAmount: totalAmount,
    paidAmount: amountGiven,
    totalPaymentDue: totalPaymentDue,
    todayPaymentDue: todayPaymentDue,
    company_id: user_id,
    reason: reason,
    customer_name: customerupdaterec.name,
    customer_number: customerupdaterec.phoneNumber,
    paymentStatus:paymentMode
  }).save();
  customerid = 0;
  res.status(200).send({ success: true, message: record });
}


export const getsalesreturns = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
    }

    let company_id = user._id;
    const { start, end } = req.params;
    const fromDate = new Date(start);
    const toDate = new Date(end);
    fromDate.setHours(0, 0, 0, 0);
    toDate.setHours(23, 59, 59, 999);
    const records = await SalesReturn.find({
      createdAt: { $gte: fromDate, $lte: toDate }, company_id: company_id
    });
    if (!records.length) {
      return res.status(200).json({
        success: true,
        message: "No Sales Return found for the selected date range.",
        records: [],
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Sales Return Records retrieved successfully",
        records,
      });
    }




  } catch (error) {
    console.error("Error retrieving Bill:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};

export const downloadInvoice = async (toemail, pdf) => {
  console.log(pdf);
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'janethmario07@gmail.com',
      pass: 'ukrlsxlprqwonqpw',
    },
  });

  const mailOptions = {
    from: 'janethmario07@gmail.com',
    to: toemail,
    subject: 'Here is your generated PDF1',
    text: 'Please find attached the generated PDF.',
    attachments: [
      {
        filename: 'Techjose Invoice.pdf',
        content: pdf.buffer,
        encoding: 'base64',
      },
    ],
  };
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
  } catch (error) {
    console.error('Error sending email:', error);
    console.error('Error details:', error.stack);
  }
};