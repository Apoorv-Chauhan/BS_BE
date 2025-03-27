import { Bill } from "../../models/Bill.js";
import { Product } from "../../models/Product.js";
import Customer from "../../models/Customer.js";
import User from "../../models/User.js";
import pkg from "number-to-words";
import { generateInvoicePDF } from "./template/invoiceTemplate.js";
import { v4 as uuidv4 } from 'uuid';

const { toWords } = pkg;

export const getCustomerByPhone1 = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const customer = await Customer.findOne({ phoneNumber });

    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.status(200).json({ message: "Customer found", customer });
  } catch (error) {
    console.error("Error fetching customer by phone:", error);
    res
      .status(500)
      .json({ error: "Internal Server Error", details: error.message });
  }
};

// export const createBill = async (req, res) => {
//   try {
//     const { customer_phone, items } = req.body;

//     if (!items || items.length === 0) {
//       return res.status(400).json({ error: "No items provided for billing" });
//     }

//     const customer = await Customer.findOne({ phoneNumber: customer_phone });

//     if (!customer) {
//       return res.status(404).json({ error: "Customer not found" });
//     }

//     // Fetch company details from User model
//     const user = await User.findById(req.user._id); // Fetch authenticated user

//     if (!user) {
//       return res.status(404).json({ error: "User not found" });
//     }
//     //console.log(user);

//     const company_name = user.companyName || "Unknown Company";
//     const company_address = user.address || "N/A";
//     const company_gst = user.GST || "N/A";
//     const company_logo = user.companyLogo || null;

//     const firstProduct = await Product.findOne({
//       $or: [
//         { product_code: items[0].pnameOrCode },
//         { pname: items[0].pnameOrCode },
//       ],
//     });

//     if (!firstProduct) {
//       return res.status(404).json({ error: "First product not found" });
//     }

//     const bill_no = BILL-${new Date().getTime()};
//     const billItems = [];

//     // Process each bill item
//     for (const item of items) {
//       const product = await Product.findOne({
//         $or: [{ product_code: item.pnameOrCode }, { pname: item.pnameOrCode }],
//       });

//       if (!product) {
//         return res.status(404).json({ error: "Product not found" });
//       }

//       const itemDetails = {
//         p_name: product.pname,
//         product_code: product.product_code,
//         qty: item.qty,
//         unitPrice: product.selling_price,
//         gst: product.gst_percent,
//         cgst: product.gst_percent / 2,
//         sgst: product.gst_percent / 2,
//         net:
//           product.selling_price * item.qty +
//           (product.selling_price * item.qty * product.gst_percent) / 100,
//         total:
//           product.selling_price * item.qty +
//           (product.selling_price * item.qty * product.gst_percent) / 100,
//         purchase_price: product.purchase_price || 0,
//       };

//       billItems.push(itemDetails);
//     }

//     // Calculate the grand total and total profit
//     const grand_total = billItems.reduce((sum, item) => sum + item.total, 0);
//     const amount_in_words = toWords(grand_total);

//     const total_profit = billItems.reduce((sum, item) => {
//       const unitPrice = item.unitPrice || 0;
//       const purchasePrice = item.purchase_price || 0;
//       return sum + item.qty * (unitPrice - purchasePrice);
//     }, 0);

//     // Create the bill document
//     const newBill = new Bill({
//       bill_no,
//       bill_date: new Date(),
//       company_logo,
//       company_name,
//       company_address,
//       company_gst,
//       customer: customer._id,
//       customer_name: customer.name,
//       customer_email: customer.email,
//       customer_address: customer.address,
//       customer_gstno: customer.gstNo || "N/A",
//       items: billItems,
//       grand_total,
//       amount_in_words,
//       total_profit: isNaN(total_profit) ? 0 : total_profit,
//     });

//     const savedBill = await newBill.save();

//     res.status(201).json({
//       message: "Bill created successfully",
//       bill: savedBill,
//       invoice_url: /download-invoice/${savedBill._id},
//     });
//   } catch (error) {
//     console.error("Error creating bill:", error);
//     res.status(500).json({
//       error: "Internal Server Error",
//       details: error.message,
//     });
//   }
// };

// Download Invoice

let newBill = null;
export const createBill = async (req, res) => {
  try {
    const { customer_phone, items, name, email,city } = req.body;

    // Check if items array is not empty
    if (!items || items.length === 0) {
      return res.status(400).json({ error: "No items provided for billing" });
    }
    for (let i = 0; i < items.length; i++) {
      if (!items[i].qty || items[i].qty <= 0 || Number.isNaN(items[i].qty)) {
        return res.status(400).json({ error: "Quantity should be greater than 0 for item " + items[i].pname });
      }
    }
    
    

    if (!customer_phone) {
      return res.status(400).json({ error: "Customer phone number is required" });
    }
    // Check if the customer exists
  
    // Fetch company details from the authenticated user's profile
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // console.log("User:", user);

    const company_name = user.companyName || "Unknown Company";
    const company_address = user.address || "N/A";
    const company_gst = user.GST || "N/A";
    const company_logo = user.companyLogo || null;
    const company_id = user._id;

    // console.log("Company details:", company_name, company_address, company_gst);

    // Find the first product from the list of items
    // const firstProduct = await Product.findOne({
    //   $or: [
    //     { pname: items.pname },
    //     { product_code: items.pCode }
    //   ],
    // });

    // if (!firstProduct) {
    //   return res.status(404).json({ error: "First product not found" });
    // }

    // Generate a unique bill number
    // const bill_no = BILL-${new Date().getTime()};
    const billItems = [];
    const outOfStockItems = [];
    const productNotFoundItems = [];

    // Process each bill item
    for (const item of items) {

      // console.log(item.pname)
      // const product = await Product.findOne({
      //   $or: [{ product_code: item.pCode }, { pname: item.pname }],
      // });

      // console.log("====================",product.discount)

      const product = await Product.findOne({
        $and: [
          { createdBy: req.user._id },
          {
            $or: [
              { product_code: item.pCode },
              { pname: item.pname }
            ]
          }
        ]
      });

      if (!product) {
        productNotFoundItems.push({
          pname: item.pname,
          pCode: item.pCode,
        });
        continue;
      }

      if (product.stock < item.qty) {
        outOfStockItems.push({
          pname: product.pname,
          pCode: product.product_code,
          stock: product.stock,
          qty: item.qty,
        });
        continue
      }

      const itemDetails = {
        p_name: product.pname,
        product_code: product.product_code,
        qty: item.qty,
        unitPrice: product.selling_price ,
        gst: product.gst_percent+ " %",
        cgst: product.gst_percent / 2 + " %",
        sgst: product.gst_percent / 2 + " %",
        // net:
        //   product.selling_price * item.qty +
        //   (product.selling_price * item.qty * product.gst_percent) / 100,
        net: product.selling_price * item.qty,
        // total:
        //   product.selling_price * item.qty +
        //   (product.selling_price * item.qty * product.gst_percent) / 100,
        // total: product.selling_price * item.qty,
        purchase_price: product.purchase_price || 0,
        totalWithoutGST: product.selling_price * item.qty * (1-(product.gst_percent/100)),
        // selling_price: product.selling_price * item.qty,
        perUnitGstAmount: product.selling_price * item.qty * (product.gst_percent / 100) / item.qty,
        totalGstAmount: product.selling_price * item.qty * (product.gst_percent / 100),
        
        basePrice: product.purchase_price * item.qty,
        discount: product.discount + " %",
        discountAmount: product.selling_price * item.qty * (product.discount / 100),
        total: (product.selling_price * item.qty) - ( product.selling_price * item.qty * (product.discount / 100) ),
        

      };

      billItems.push(itemDetails);
    }


    console.log(billItems)

    // Calculate the grand total and total profit
    // const grand_total = billItems.reduce((sum, item) => sum + item.total, 0);

    

    const { addBasePrice, grand_total} = billItems.reduce((totals, item) => {
      totals.addBasePrice += item.basePrice;
      totals.grand_total += item.total;
      return totals;
    }, { addBasePrice: 0, grand_total: 0 ,selling_price: 0});
    console.log("grand_total: ", grand_total);
    console.log("addBasePrice: ", addBasePrice);
    // // Assuming toWords is implemented elsewhere
    const amount_in_words = toWords(grand_total);
    console.log("amount_in_words: ", amount_in_words);

    // const total_profit = selling_price - addBasePrice;
    // console.log("total_profit: ", total_profit);

    // const total_profit = billItems.reduce((sum, item) => {
    //   const unitPrice = item.unitPrice || 0;
    //   console.log("unitPrice: ", unitPrice);
    //   const purchasePrice = item.purchase_price || 0;
    //   console.log("purchasePrice: ", purchasePrice);
    //   return sum + item.qty * (unitPrice - purchasePrice);
    // }, 0);

    // const addBasePrice = billItems.reduce((sum, item) => sum + item.basePrice, 0);
    
    const findDueAmount = await Bill.find({
      $and:[{ customer: customer._id },{ company_id: company_id }]
    })
    .sort({ created_at: -1 })
    .limit(1);
    console.log("findDueAmount: ", findDueAmount);

    // Create the bill document
     newBill = {
      // bill_no,
      bill_date: new Date(),
      company_id,
      company_logo,
      company_name,
      company_address,
      company_gst,
      customer: customer._id,
      customer_name: customer.name,
      customer_email: customer.email,
      customer_address: customer.address,
      customer_gstno: customer.gstNo || "N/A",
      items: billItems,
      grand_total,
      amount_in_words,
      due_amount: findDueAmount.length > 0 ? findDueAmount[0].due_amount : 0,
      // total_profit: isNaN(total_profit) ? 0 : total_profit,
    };

    // // Save the bill to the database
    // const savedBill = await newBill.save();

    // // Return success response with the bill and invoice download URL
    res.status(201).json({
      message: "Bill created successfully",
      bill: newBill,
      outOfStock: outOfStockItems,
      productNotFound: productNotFoundItems,
      // invoice_url: /download-invoice/${savedBill._id},
    });
  } catch (error) {
    console.error("Error creating bill:", error);
    res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
};

export const conformBill1 = async (req, res) => {
//  console.log("newBill",newBill.items.length)
const { totalAmount, amountGiven, balanceAmount, totalPamentDue, todayPaymentDue } = req.body;

if (newBill !== null) {
  
  const billItems = []

    for (let i = 0; i < newBill.items.length; i++) {
      // console.log("------------",newBill.items[i])
      const itemDetails = {
        p_name: newBill.items[i].p_name,
        product_code: newBill.items[i].product_code,
        qty: newBill.items[i].qty,
        unitPrice: newBill.items[i].unitPrice,
        gst: newBill.items[i].gst,
        cgst: newBill.items[i].cgst,
        sgst: newBill.items[i].sgst,
        
        net: newBill.items[i].net,
        
        purchase_price: newBill.items[i].purchase_price || 0,
        totalWithoutGST: newBill.items[i].totalWithoutGST,
        perUnitGstAmount: newBill.items[i].perUnitGstAmount,
        totalGstAmount: newBill.items[i].totalGstAmount,
        
        basePrice: newBill.items[i].basePrice,
        discount: newBill.items[i].discount,
        discountAmount: newBill.items[i].discountAmount,
        total: newBill.items[i].total,
        profit: newBill.items[i].net - newBill.items[i].basePrice - newBill.items[i].discountAmount - newBill.items[i].totalGstAmount,
        

      };

      billItems.push(itemDetails);
    
      
    }

    const {grandTotal,totalProfit} = billItems.reduce((totals, item) => {
      totals.profits += item.profit; 
      totals.total += item.total
      return totals; // Return the updated totals object
    }, { profits: 0 });

    
  
  console.log("billItems",billItems)
  const bill_no = uuidv4();
  const a = await new Bill({
        bill_no, 
        company_logo: newBill.company_logo,
        company_name: newBill.company_name,
        company_address: newBill.company_address,
        company_gst: newBill.company_gst,
    
        
        customer_id: newBill.customer,
        customer_name: newBill.customer_name,
        customer_phno: newBill.customer_phno,
        customer_email: newBill.customer_email,
        customer_address: newBill.customer_address,
        customer_gstno: newBill.customer_gstno,
        items: billItems,
        total_profit : totalProfit,
        totalAmount,
        amountGiven,
        balanceAmount,
        totalPamentDue,
        todayPaymentDue
        
    
  }).save()

  
  
   res.status(200).json(a)
  //  newBill = null;
}

}

/*  Altered Code Start  */
let customerid=0;
let company_id =0;let user_id=0;let company_logo='';let company_name='';let company_address='';let company_gst='';let customerdatavalue;
export const getCustomerByPhone2= async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const customer = await Customer.findOne({ phoneNumber });
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.status(200).json({ message: "Customer found", customer });
  } catch (error) {
    console.error("Error fetching customer by phone:", error);
    res
      .status(500)
      .json({ error: "Internal Server Error", details: error.message });
  }
};
export const getCustomerByPhone = async (req, res) => {
  try {
    const { phoneNumber , userid} = req.params; const customercheck = await Customer.findOne({ phoneNumber });
    if (!customercheck) {
      return res.status(404).json({ error: "Customer not found" });
    }else{
      customerid=customercheck._id;customername=customercheck.name;
      const user = await User.findById(userid);
     user_id=userid;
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
  var customerid=0;var user_id='67c4ac093bbb9c60f0c01172';
  const { totalProfit,totalAmount, amountGiven, balanceAmount, totalPamentDue, todayPaymentDue,customer_phone, items, name, email,city} = req.body;
  if(customerid==0){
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
       company_name = user.companyName || "Unknown Company";
       company_address = user.address || "N/A";
       company_gst = user.GST || "N/A";
       company_logo = user.companyLogo || null;
       company_id = user._id;
    }
  }

   // Check if items array is not empty
   if (!items || items.length === 0) {
    return res.status(400).json({ error: "No items provided for billing" });
  }
  for (let i = 0; i < items.length; i++) {
    if (!items[i].qty || items[i].qty <= 0 || Number.isNaN(items[i].qty)) {
      return res.status(400).json({ error: "Quantity should be greater than 0 for item " + items[i].pname });
    }
  }




   const billItems = [];
   const outOfStockItems = [];
   const productNotFoundItems = [];

   // Process each bill item
   for (const item of items) {
     const product = await Product.findOne({
       $and: [
         { createdBy: user_id },
         {
           $or: [
             { product_code: item.pCode },
             { pname: item.pname }
           ]
         }
       ]
     });

     if (!product) {
       productNotFoundItems.push({
         pname: item.pname,
         pCode: item.pCode,
       });
       continue;
     }

     if (product.stock < item.qty) {
       outOfStockItems.push({
         pname: product.pname,
         pCode: product.product_code,
         stock: product.stock,
         qty: item.qty,
       });
       continue
     }
     const itemDetails = {
       p_name: product.pname,
       product_code: product.product_code,
       qty: item.qty,
       unitPrice: product.selling_price ,
       gst: product.gst_percent+ " %",
       cgst: product.gst_percent / 2 + " %",
       sgst: product.gst_percent / 2 + " %",
       net: product.selling_price * item.qty,
       purchase_price: product.purchase_price || 0,
       totalWithoutGST: product.selling_price * item.qty * (1-(product.gst_percent/100)),
       perUnitGstAmount: product.selling_price * item.qty * (product.gst_percent / 100) / item.qty,
       totalGstAmount: product.selling_price * item.qty * (product.gst_percent / 100),       
       basePrice: product.purchase_price * item.qty,
       discount: product.discount + " %",
       discountAmount: product.selling_price * item.qty * (product.discount / 100),
       total: (product.selling_price * item.qty) - ( product.selling_price * item.qty * (product.discount / 100) ),
     };

     billItems.push(itemDetails);
    }


     // Create the bill document    
    const record = await new Bill({
          bill_no:uuidv4(), 
          company_logo: company_logo,
          company_name: company_name,
          company_address: company_address,
          company_gst: company_gst, 
          customer_id: customerid,
          customer_name: customerdatavalue.name,
          customer_phno: customer_phone,
          customer_email: customerdatavalue.email,
          customer_address: customerdatavalue.address,
          customer_gstno: customerdatavalue.gstNo || "N/A",
          items: billItems,
          total_profit : totalProfit || 0,
          totalAmount,
          amountGiven,
          balanceAmount,
          totalPamentDue,
          todayPaymentDue,
          company_id: company_id          
      
    }).save();    
     res.status(200).json(record);    
   
}

/*  Altered Code End  */









// export const downloadInvoice = async (req, res) => {
//   try {
//     const { billId } = req.params;
//     const bill = await Bill.findById(billId);

//     if (!bill) {
//       return res.status(404).json({ error: "Invoice not found" });
//     }

//     // Set response headers for PDF download
//     res.setHeader("Content-Type", "application/pdf");
//     res.setHeader(
//       "Content-Disposition",
//       attachment; filename="invoice-${bill.bill_no}.pdf"
//     );

//     const pdfBuffer = await generateInvoicePDF(bill);

//     res.status(200).send(pdfBuffer);
//   } catch (error) {
//     console.error("Error downloading invoice:", error);
//     res.status(500).json({
//       error: "Internal Server Error",
//       details: error.message,
//     });
//   }
// };