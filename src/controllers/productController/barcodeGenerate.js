import bwipjs from "bwip-js";
import PDFDocument from "pdfkit";
import { Product } from "../../models/Product.js";
//import { Label } from "../../models/Product.js";

export const generateBarcode = async (req, res) => {
  try {
    const { identifier } = req.params;

    if (!identifier) {
      return res.status(400).json({
        success: false,
        message: "Identifier (Product Code or Name) is required",
      });
    }

    const product = await Product.findOne({
      $or: [{ product_code: identifier }, { pname: identifier }],
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const { barcode_symbology, product_code, pname, purchase_price } = product;

    if (!barcode_symbology) {
      return res.status(400).json({
        success: false,
        message: "Barcode symbology is not defined for the product",
      });
    }

    // Generate a high-resolution barcode
    const barcodeBuffer = await bwipjs.toBuffer({
      bcid: barcode_symbology,
      text: product_code,
      scale: 4, // Increased scale for higher resolution
      height: 30,
      includetext: false,
    });

    // Create a PDF document in memory
    const doc = new PDFDocument({ size: "A4", margin: 10 });

    // Set response headers for PDF download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename=${product_code}.pdf`);

    // Pipe the PDF document directly to the response
    doc.pipe(res);

    // Define label dimensions and properties
    const margin = 10;
    const labelWidth = 180;
    const labelHeight = 120;
    const pageWidth = 595;
    const pageHeight = 842;

    const availableWidth = pageWidth - 2 * margin;
    const availableHeight = pageHeight - 2 * margin;

    const cols = Math.floor(availableWidth / labelWidth);
    const rows = Math.floor(availableHeight / labelHeight);

    let x = margin;
    let y = margin;

    const addSpacingBetweenChars = (text, space = 1) =>
      text.split("").join(" ".repeat(space));

    for (let i = 0; i < cols * rows; i++) {
      doc.rect(x, y, labelWidth, labelHeight).fill("white");
      doc
        .fontSize(10)
        .fillColor("black")
        .font("Helvetica")
        .text(pname, x + 10, y + 23, {
          width: labelWidth - 20,
          align: "center",
        });
      doc
        .fontSize(10)
        .fillColor("black")
        .font("Helvetica")
        .text(`Rs. ${purchase_price}`, x + 10, y + 35, {
          width: labelWidth - 20,
          align: "center",
        });
      doc.image(barcodeBuffer, x + 20, y + 50, {
        width: 140,
        height: 40,
      });
      const spacedProductCode = addSpacingBetweenChars(product_code, 1);
      doc
        .fontSize(10)
        .fillColor("black")
        .font("Helvetica")
        .text(spacedProductCode, x + 10, y + 95, {
          width: labelWidth - 20,
          align: "center",
        });

      x += labelWidth;
      if (x + labelWidth > pageWidth - margin) {
        x = margin;
        y += labelHeight;
        if (y + labelHeight > pageHeight - margin) {
          doc.addPage();
          x = margin;
          y = margin;
        }
      }
    }

    doc.end(); // Finalize the PDF and send it to the client
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error generating barcode",
      error: error.message,
    });
  }
};
