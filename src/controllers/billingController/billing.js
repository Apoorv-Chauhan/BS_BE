import Bill  from "../../models/Bill.js";
import { Product } from "../../models/Product.js";
import Customer from "../../models/Customer.js";
import User from "../../models/User.js";
import pkg from "number-to-words";
import { generateInvoicePDF } from "./template/invoiceTemplate.js";
import { v4 as uuidv4 } from 'uuid';
import PDFDocument from 'pdfkit';
import nodemailer from 'nodemailer';
//import { Readable } from 'stream';
import axios from 'axios';
import fs from 'fs';  // Using ES module import
const { toWords } = pkg;

import { PassThrough } from 'stream';  // ES module imports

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

export const generateinvoicepdf = async (req, res) => {
  
  const pdfStream = generatePDF();
  const transporter = nodemailer.createTransport({
    service: 'gmail', 
    auth: {
      user: 'janethmario07@gmail.com',
      pass: 'ukrlsxlprqwonqpw', 
    },
  });

  pdfStream.on('finish', async () => {
    const mailOptions = {
      from: 'janethmario07@gmail.com', 
      to: 'janethfrancis07@gmail.com', 
      subject: 'Here is your generated PDF',
      text: 'Please find attached the generated PDF.',
      attachments: [
        {
          filename: 'generated.pdf', 
          content: pdfStream, 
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
  });
  pdfStream.on('error', (err) => {
    console.error('Error in stream:', err);
  });


           
    };

    // Create the PDF in memory
const generatePDF = () => {
// Create an in-memory stream to pipe the PDF output to
const doc = new PDFDocument();
  const bufferStream = new PassThrough(); // Create a PassThrough stream
  bufferStream._read = () => {}; // No-op
  let bill=billdata;
  // Pipe PDFKit document output into the PassThrough stream
  doc.pipe(bufferStream);
  doc.fontSize(18).font('Helvetica-Bold').text('INVOICE', { align: 'center' });
  doc.moveDown(1);

  // ** Company Details Section **
  doc.fontSize(14)
    .font('Helvetica-Bold')
    .text('Company Name: ', 50, 80, { continued: true })
    .font('Helvetica')
    .text(company_name);

  doc.fontSize(12)
    .font('Helvetica-Bold')
    .text('Company Address: ', 50, 100, { continued: true })
    .font('Helvetica')
    .text(company_address);

  doc.fontSize(12)
    .font('Helvetica-Bold')
    .text('GST No: ', 50, 120, { continued: true })
    .font('Helvetica')
    .text(company_gst);

  // ** Add Company Logo in Right Side and adjust alignment **
  const logoWidth = 70; // Set the width of the logo
  const logoX = 450; // X position (right alignment with space)
  const logoY = 70;  // Y position (adjust to align with company details)

  // Ensure logo doesn't touch the margin
  //doc.image(imageBuffer, logoX, logoY, { width: logoWidth });

  // ** Draw box around company details **
  doc.rect(40, 70, 520, 70).stroke();

  doc.moveDown(2);

  // ** Customer Details Section **
  doc.fontSize(12).font('Helvetica-Bold').text('Customer Details:', 50, 160, { underline: true });
  doc.font('Helvetica-Bold').text('Name: ', 50, 180, { continued: true }).font('Helvetica').text(bill.customer_name);
  doc.font('Helvetica-Bold').text('Email: ', 50, 200, { continued: true }).font('Helvetica').text(bill.customer_email);
  doc.font('Helvetica-Bold').text('Address: ', 50, 220, { continued: true }).font('Helvetica').text(bill.customer_address);
  //doc.font('Helvetica-Bold').text('GST No: ', 50, 240, { continued: true }).font('Helvetica').text(bill.customer_gstno);

  // ** Draw box around customer details **
  doc.rect(40, 150, 520, 110).stroke();

  doc.moveDown();

  // ** Bill Details Section **
  doc.fontSize(12).font('Helvetica-Bold').text('Bill Details:', 50, 270, { underline: true });
  doc.font('Helvetica-Bold').text('Bill No: ', 50, 290, { continued: true }).font('Helvetica').text(bill.bill_no);
  doc.font('Helvetica-Bold').text('Date: ', 50, 310, { continued: true }).font('Helvetica').text(new Date(bill.createdAt).toLocaleDateString());

  // ** Draw box around bill details **
  doc.rect(40, 260, 520, 60).stroke();

  doc.moveDown();

  // ** Table Section - Headers **
  const tableTop = 340;
  const rowHeight = 25;
  const colX = [50, 180, 230, 300, 370, 420, 470];
  const colWidths = [130, 50, 70, 70, 50, 50, 80];

  doc.fontSize(11).font('Helvetica-Bold');

  // ** Draw table header borders **
  doc.rect(40, tableTop, 520, rowHeight).stroke();
  doc.text('Product Name', colX[0], tableTop + 7, { width: colWidths[0], align: 'left' });
  doc.text('Qty', colX[1], tableTop + 7, { width: colWidths[1], align: 'center' });
  doc.text('Unit Price', colX[2], tableTop + 7, { width: colWidths[2], align: 'center' });
  doc.text('GST (%)', colX[3], tableTop + 7, { width: colWidths[3], align: 'center' });
  doc.text('CGST', colX[4], tableTop + 7, { width: colWidths[4], align: 'center' });
  doc.text('SGST', colX[5], tableTop + 7, { width: colWidths[5], align: 'center' });
  doc.text('Total', colX[6], tableTop + 7, { width: colWidths[6], align: 'right' });

  // ** Table Rows **
  let y = tableTop + rowHeight;
  doc.fontSize(10).font('Helvetica');

  bill.items.forEach((item) => {
    const totalPrice = item.unitPrice * item.qty;
    const gstPercentage = item.gst;
    const cgstPercentage = gstPercentage / 2;
    const sgstPercentage = gstPercentage / 2;

    // ** Draw row border **
    doc.rect(40, y, 520, rowHeight).stroke();

    doc.text(item.p_name, colX[0], y + 7, { width: colWidths[0], align: 'left' });
    doc.text(item.qty.toString(), colX[1], y + 7, { width: colWidths[1], align: 'center' });
    doc.text(item.unitPrice.toFixed(2), colX[2], y + 7, { width: colWidths[2], align: 'center' });
   // doc.text(`${gstPercentage.toFixed(2)}%`, colX[3], y + 7, { width: colWidths[3], align: 'center' });
   // doc.text(`${cgstPercentage.toFixed(2)}%`, colX[4], y + 7, { width: colWidths[4], align: 'center' });
   // doc.text(`${sgstPercentage.toFixed(2)}%`, colX[5], y + 7, { width: colWidths[5], align: 'center' });
    doc.text(totalPrice.toFixed(2), colX[6], y + 7, { width: colWidths[6], align: 'right' });

    y += rowHeight;
  });

  // ** Draw bottom border **
  doc.rect(40, y, 520, rowHeight).stroke();
  doc.fontSize(11).font('Helvetica-Bold');
  doc.text('Grand Total: ', 400, y + 7, { continued: true }).font('Helvetica').text(`Rs.${bill.totalAmount.toFixed(2)}`, { align: 'right' });
  const integerPart = Math.floor(bill.totalAmount);
  const integerWords = toWords(integerPart);
  const totalAmountInWords = (integerWords || '').toUpperCase();
  doc.font('Helvetica-Bold').text('Amount in Words: ', 50, y + 30, { continued: true }).font('Helvetica').text(totalAmountInWords);

  doc.font('Helvetica-Bold').text('Total Profit: ', 400, y + 50, { continued: true }).font('Helvetica').text(`Rs.${bill.totalProfit.toFixed(2)}`, { align: 'right' });

  doc.moveDown(3);

  // ** Footer Section - Adjust "Powered by Techjose" to the bottom center **
  const footerText = 'Powered by Techjose';
  const footerWidth = doc.widthOfString(footerText);
  const footerX = (doc.page.width - footerWidth) / 2;
  doc.fontSize(10).font('Helvetica').text(footerText, footerX, 770);

  // Finalize PDF
  doc.end();

  // Finalize the PDF
  //bufferStream.push(doc);
  //bufferStream.push(doc.output());
  // Log to confirm the stream is readable
  // bufferStream.on('data', (chunk) => {
  //   console.log('Data chunk received');
  // });

  // bufferStream.on('finish', () => {
  //   console.log('PDF finished writing to stream');
  // });

  // Check if it's a readable stream
  //console.log(bufferStream instanceof Readable);  // Should print true


  // Return the stream
  return bufferStream;
};

// Send the email with the PDF as an attachment
const sendEmailWithPDF = async () => {
 
};


var billdata='0';

const outOfStockItems = [];
const productNotFoundItems = [];
export const conformBill = async (req, res) => {
  const { discountAmount,totalItems,totalAmount, amountGiven, totalPaymentDue, todayPaymentDue,customer_number, items, customer_name, customer_email,customer_city} = req.body;
  if(customerid==0){
    console.log(customerid)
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
    generateinvoicepdf(record);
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
    //  let actual=product.selling_price-product.purchase_price-product.discount / 100;
    //  let profitamnt=qtydata * actual;
    //  total_profit=total_profit+profitamnt;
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



// export const getsalerecord = async (req, res) => {
//   try {
//     const user = req.user;
//     const userrec = await User.findById(user);
//     if (!userrec) {
//       return res.status(404).json({ error: "User not found" });
//     }
//     company_id = userrec._id;
//     const { fromDate,toDate } = req.params; 

//     const startDate = new Date(fromDate);
//     const endDate = new Date(toDate);
//     const records = await Bill.find({
//         createdAt: { $gte: startDate, $lte: endDate } , company_id:company_id
//     }).toArray();

//     res.status(200).json(records);   

//   } catch (error) {
//     console.error("Error fetching customer by phone:", error);
//     res
//       .status(500)
//       .json({ error: "Internal Server Error", details: error.message });
//   }
// };
