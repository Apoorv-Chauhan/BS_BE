import PDFDocument from 'pdfkit';
import nodemailer from 'nodemailer';
import pkg from "number-to-words";

const { toWords } = pkg;

import { PassThrough } from 'stream';  // ES module imports


const generateInvoicePDF = async (bill,userinfo,customerdatavalue) => {

//const downloadInvoice = async (bill) => {
  return new Promise((resolve, reject) => {
   
    customerdatavalue=customerdatavalue;
  const pdfStream = generatePDF(bill,userinfo,customerdatavalue);
  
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
      to: customerdatavalue.email, 
      subject: 'Here is your generated PDF',
      text: 'Please find attached the generated PDF.',
      attachments: [
        {
          filename: 'Techjose Invoice.pdf', 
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
    
  });
};


    // Create the PDF in memory
const generatePDF = (bill,userinfo,customerdatavalue) => {
const doc = new PDFDocument({ size: 'A4', margin: 50 });

  const bufferStream = new PassThrough(); // Create a PassThrough stream
  bufferStream._read = () => {}; // No-op
  // Pipe PDFKit document output into the PassThrough stream
  doc.pipe(bufferStream);
  doc.fontSize(18).font('Helvetica-Bold').text('INVOICE', { align: 'center' });
  doc.moveDown(1);

  // ** Company Details Section **
  doc.fontSize(14)
    .font('Helvetica-Bold')
    .text('Company Name: ', 50, 80, { continued: true })
    .font('Helvetica')
    .text(userinfo.companyName);

  doc.fontSize(12)
    .font('Helvetica-Bold')
    .text('Company Address: ', 50, 100, { continued: true })
    .font('Helvetica')
    .text(userinfo.address);

  doc.fontSize(12)
    .font('Helvetica-Bold')
    .text('GST No: ', 50, 120, { continued: true })
    .font('Helvetica')
    .text(userinfo.GST);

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
  doc.font('Helvetica-Bold').text('Email: ', 50, 200, { continued: true }).font('Helvetica').text(customerdatavalue.email);
  doc.font('Helvetica-Bold').text('Address: ', 50, 220, { continued: true }).font('Helvetica').text(customerdatavalue.address);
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
  const footerText = 'Powered by Techjose';
  const footerWidth = doc.widthOfString(footerText);
  const footerX = (doc.page.width - footerWidth) / 2;
  doc.fontSize(10).font('Helvetica').text(footerText, footerX, 770);
  doc.end();
  return bufferStream;
};


export { generateInvoicePDF };