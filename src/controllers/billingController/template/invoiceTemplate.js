import PDFDocument from 'pdfkit';
import axios from 'axios';

const generateInvoicePDF = async (bill) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    const pdfChunks = [];
    doc.on('data', chunk => pdfChunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(pdfChunks)));
    doc.on('error', reject);

    axios({
      method: 'get',
      url: bill.company_logo,
      responseType: 'arraybuffer',
    })
      .then(response => {
        const imageBuffer = Buffer.from(response.data);

        // ** Draw full page outline **
        doc.rect(40, 40, 520, 750).stroke();

        // ** INVOICE Heading **
        doc.fontSize(18).font('Helvetica-Bold').text('INVOICE', { align: 'center' });
        doc.moveDown(1);

        // ** Company Details Section **
        doc.fontSize(14)
          .font('Helvetica-Bold')
          .text('Company Name: ', 50, 80, { continued: true })
          .font('Helvetica')
          .text(bill.company_name);

        doc.fontSize(12)
          .font('Helvetica-Bold')
          .text('Company Address: ', 50, 100, { continued: true })
          .font('Helvetica')
          .text(bill.company_address);

        doc.fontSize(12)
          .font('Helvetica-Bold')
          .text('GST No: ', 50, 120, { continued: true })
          .font('Helvetica')
          .text(bill.company_gst);

        // ** Add Company Logo in Right Side and adjust alignment **
        const logoWidth = 70; // Set the width of the logo
        const logoX = 450; // X position (right alignment with space)
        const logoY = 70;  // Y position (adjust to align with company details)

        // Ensure logo doesn't touch the margin
        doc.image(imageBuffer, logoX, logoY, { width: logoWidth });

        // ** Draw box around company details **
        doc.rect(40, 70, 520, 70).stroke();

        doc.moveDown(2);

        // ** Customer Details Section **
        doc.fontSize(12).font('Helvetica-Bold').text('Customer Details:', 50, 160, { underline: true });
        doc.font('Helvetica-Bold').text('Name: ', 50, 180, { continued: true }).font('Helvetica').text(bill.customer_name);
        doc.font('Helvetica-Bold').text('Email: ', 50, 200, { continued: true }).font('Helvetica').text(bill.customer_email);
        doc.font('Helvetica-Bold').text('Address: ', 50, 220, { continued: true }).font('Helvetica').text(bill.customer_address);
        doc.font('Helvetica-Bold').text('GST No: ', 50, 240, { continued: true }).font('Helvetica').text(bill.customer_gstno);

        // ** Draw box around customer details **
        doc.rect(40, 150, 520, 110).stroke();

        doc.moveDown();

        // ** Bill Details Section **
        doc.fontSize(12).font('Helvetica-Bold').text('Bill Details:', 50, 270, { underline: true });
        doc.font('Helvetica-Bold').text('Bill No: ', 50, 290, { continued: true }).font('Helvetica').text(bill.bill_no);
        doc.font('Helvetica-Bold').text('Date: ', 50, 310, { continued: true }).font('Helvetica').text(new Date(bill.bill_date).toLocaleDateString());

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
          doc.text(`${gstPercentage.toFixed(2)}%`, colX[3], y + 7, { width: colWidths[3], align: 'center' });
          doc.text(`${cgstPercentage.toFixed(2)}%`, colX[4], y + 7, { width: colWidths[4], align: 'center' });
          doc.text(`${sgstPercentage.toFixed(2)}%`, colX[5], y + 7, { width: colWidths[5], align: 'center' });
          doc.text(totalPrice.toFixed(2), colX[6], y + 7, { width: colWidths[6], align: 'right' });

          y += rowHeight;
        });

        // ** Draw bottom border **
        doc.rect(40, y, 520, rowHeight).stroke();
        doc.fontSize(11).font('Helvetica-Bold');
        doc.text('Grand Total: ', 400, y + 7, { continued: true }).font('Helvetica').text(`Rs.${bill.grand_total.toFixed(2)}`, { align: 'right' });

        const totalAmountInWords = (bill.amount_in_words || '').toUpperCase();
        doc.font('Helvetica-Bold').text('Amount in Words: ', 50, y + 30, { continued: true }).font('Helvetica').text(totalAmountInWords);

        doc.font('Helvetica-Bold').text('Total Profit: ', 400, y + 50, { continued: true }).font('Helvetica').text(`Rs.${bill.total_profit.toFixed(2)}`, { align: 'right' });

        doc.moveDown(3);

        // ** Footer Section - Adjust "Powered by Techjose" to the bottom center **
        const footerText = 'Powered by Techjose';
        const footerWidth = doc.widthOfString(footerText);
        const footerX = (doc.page.width - footerWidth) / 2;
        doc.fontSize(10).font('Helvetica').text(footerText, footerX, 770);

        doc.end();
      })
      .catch((error) => {
        reject(error);
      });
  });
};

export { generateInvoicePDF };