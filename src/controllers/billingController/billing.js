import { Bill } from '../../models/Bill.js';
import { Product } from '../../models/Product.js';
import Customer from '../../models/Customer.js';
import User from '../../models/User.js';  
import pkg from 'number-to-words';
import { generateInvoicePDF } from './template/invoiceTemplate.js';

const { toWords } = pkg;

export const getCustomerByPhone = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const customer = await Customer.findOne({ phoneNumber });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.status(200).json({ message: 'Customer found', customer });
  } catch (error) {
    console.error('Error fetching customer by phone:', error);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
};

export const createBill = async (req, res) => {
  try {
    const { customer_phone, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'No items provided for billing' });
    }


    const customer = await Customer.findOne({ phoneNumber: customer_phone });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

   // Fetch company details from User model
const user = await User.findById(req.user._id); // Fetch authenticated user

if (!user) {
  return res.status(404).json({ error: "User not found" });
}
//console.log(user); 

const company_name = user.companyName || "Unknown Company";
const company_address = user.address || "N/A";  
const company_gst = user.GST || "N/A";  
const company_logo = user.companyLogo || null;  



    const firstProduct = await Product.findOne({
      $or: [{ product_code: items[0].pnameOrCode }, { pname: items[0].pnameOrCode }]
    });

    if (!firstProduct) {
      return res.status(404).json({ error: 'First product not found' });
    }

    const bill_no = `BILL-${new Date().getTime()}`;
    const billItems = [];

    // Process each bill item
    for (const item of items) {
      const product = await Product.findOne({
        $or: [{ product_code: item.pnameOrCode }, { pname: item.pnameOrCode }]
      });

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const itemDetails = {
        p_name: product.pname,
        product_code: product.product_code,
        qty: item.qty,
        unitPrice: product.selling_price,
        gst: product.gst_percent,
        cgst: product.gst_percent / 2,
        sgst: product.gst_percent / 2,
        net: (product.selling_price * item.qty) + ((product.selling_price * item.qty * product.gst_percent) / 100),
        total: (product.selling_price * item.qty) + ((product.selling_price * item.qty * product.gst_percent) / 100),
        purchase_price: product.purchase_price || 0,
      };

      billItems.push(itemDetails);
    }

    // Calculate the grand total and total profit
    const grand_total = billItems.reduce((sum, item) => sum + item.total, 0);
    const amount_in_words = toWords(grand_total);

    const total_profit = billItems.reduce((sum, item) => {
      const unitPrice = item.unitPrice || 0;
      const purchasePrice = item.purchase_price || 0;
      return sum + (item.qty * (unitPrice - purchasePrice));
    }, 0);

    // Create the bill document
    const newBill = new Bill({
      bill_no,
      bill_date: new Date(),
      company_logo,  
      company_name,  
      company_address,  
      company_gst,  
      customer: customer._id,  
      customer_name: customer.name,
      customer_email: customer.email,
      customer_address: customer.address,
      customer_gstno: customer.gstNo || 'N/A',  
      items: billItems,
      grand_total,
      amount_in_words,
      total_profit: isNaN(total_profit) ? 0 : total_profit,
    });


    const savedBill = await newBill.save();

    res.status(201).json({
      message: 'Bill created successfully',
      bill: savedBill,
      invoice_url: `/download-invoice/${savedBill._id}`,
    });

  } catch (error) {
    console.error('Error creating bill:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      details: error.message,
    });
  }
};


// Download Invoice
export const downloadInvoice = async (req, res) => {
  try {
    const { billId } = req.params;
    const bill = await Bill.findById(billId);

    if (!bill) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${bill.bill_no}.pdf"`);


    const pdfBuffer = await generateInvoicePDF(bill);

    res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error('Error downloading invoice:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      details: error.message,
    });
  }
};