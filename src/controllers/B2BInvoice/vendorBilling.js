import User from "../../models/User.js";
import Vendor from "../../models/Vendor.js";
import Purchase  from "../../models/Purchase.js";
import PurchaseManual  from "../../models/PurchaseManual.js";
import purchasesReturn  from "../../models/PurchasesReturns.js";
import { Product } from "../../models/Product.js";
import { v4 as uuidv4 } from 'uuid';
import nodemailer from 'nodemailer';
import PurchasesReturn from "../../models/PurchasesReturns.js";
import { getNextBillNumberWithRetry } from "../BillGenerator/billNumberGenerator.js";
import mongoose from "mongoose";

let vendorid=0;
let Vendorrecordvalue;let userinfo='';
let company_id =0;let user_id=0;let company_logo='';let company_name='';let company_address='';let company_gst='';let customerdatavalue;
let currentdue=0;let vendorphone;let vendorUserID;
export const getVendorByPhone = async (req, res) => {
    try {
      const user1 = req.user;
      user_id=user1._id;
      const { phone } = req.params; 
      const Vendorrec = await Vendor.findOne({
        $and:[{ phone: phone },{ createdBy: user_id }]
      });
      if (!Vendorrec) {
        return res.status(404).json({ success: false,message: "Vendor not found" });
      }else{
        vendorid=Vendorrec._id;     
        vendorphone=Vendorrec.phone;  
        vendorUserID = Vendorrec.vendorUserID;
        Vendorrecordvalue=Vendorrec;
        const user = await User.findById(user_id);  
        userinfo=user;
        if (!user) {
          return res.status(404).json({ success: false,message: "User not found" });
        }
         company_name = user.companyName || "Unknown Company";
         company_address = user.address || "N/A";
         company_gst = user.GST || "N/A";
         company_logo = user.companyLogo || null;
         company_id = user._id;    

          currentdue=Vendorrec.Outstanding_Payable;
        res.status(200).json({ success: true,message: "Vendor found", currentdue:currentdue,Vendorrec:Vendorrec,company_id:company_id});
      }    
  
    } catch (error) {
      console.error("Error fetching vendor by phone:", error);
      res
        .status(500)
        .json({ error: "Internal Server Error", details: error.message });
    }
  };
  
  const productNotFoundItems = [];
  
  export const conformBill = async (req, res) => {

    const {status,totalItems,totalAmount, amountGiven, totalPaymentDue, todayPaymentDue,paytype} = req.body;
    //const items = JSON.parse(req.body.items);
    let items = req.body.items;  
    
    console.log(paytype);
    console.log(items);

    const user1 = req.user;
    const user_id = user1._id;
    const company_id=user_id;
    
    const pdf = req.file; 

    let totalProfit = 0;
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
       
      //  console.log(product);
       
  
       if (!product) {
         productNotFoundItems.push({
           pname: item.p_name,
           pCode: item.product_code,
         });
         continue;
        // return res.status(404).json({message:"No such product in database"})
       }


  //update product stock count 
      if(paytype == "Manual"){
        let actual =
          product.selling_price - product.purchase_price
        let tot = item.qty * actual;
        let profitamnt=tot-item.discountAmount
        totalProfit = totalProfit + profitamnt;
          let availablestock=(product.stock)-(item.qty);   
          product.stock = availablestock;
          await product.save();
      }
      // console.log(product);
      
      }
      items.forEach(item => {
        if (item.gst === 0 || item.gst === null) {
          delete item.gst;  // Removes the 'gst' field from that item
        }
      });

      items.forEach(item => {
        if (item.discountAmount === 0 || item.gst === null) {
          delete item.discountAmount;  // Removes the 'gst' field from that item
        }
      });
      // vendorphone=8754922353;
      //update product stock count 
      const Vendorrec = await Vendor.findOne({
        $and:[{ phone: vendorphone },{ createdBy: user_id }]
      });
      if (!Vendorrec) {
  return res.status(404).json({ msg: "Vendor not found with this phone number for this user" });
}
      vendorid = Vendorrec._id;
      Vendorrecordvalue = Vendorrec;
      // console.log(vendorphone);
      vendorUserID = Vendorrec.vendorUserID;
      if(paytype == "Manual"){
      
      let Outstanding_Payable=Vendorrec.Outstanding_Payable;
      let Outstanding_Receivable=Vendorrec.Outstanding_Receivable;
      vendorUserID = Vendorrec.vendorUserID;
          Vendorrec.Outstanding_Payable = Number(todayPaymentDue)+Number(Outstanding_Payable);  
          if (Vendorrec.shopkeeperdue > 0) {
            Vendorrec.shopkeeperdue =
              Vendorrec.shopkeeperdue - Vendorrec.Outstanding_Payable;
            if (Vendorrec.shopkeeperdue == 0) {
              Vendorrec.Outstanding_Payable =
                Vendorrec.shopkeeperdue;
            }
            if (Vendorrec.shopkeeperdue < 0) {
              Vendorrec.Outstanding_Payable =
                -Vendorrec.shopkeeperdue;
              Vendorrec.shopkeeperdue = 0;
            }
          }
          Vendorrec.Outstanding_Receivable = Number(Outstanding_Receivable)+Number(amountGiven);
          let totalSpend=Vendorrec.totalSpend;
          Vendorrec.totalSpend = Number(totalSpend)+Number(totalAmount);
      await Vendorrec.save();
    }
    // console.log(vendorUserID);
    // Create the bill document    
    const bill_no = await getNextBillNumberWithRetry("vendor");
    const record = await new Purchase({
      // bill_no: uuidv4(),
      bill_no,
      vendor_id: vendorid,
      vendorUserID: vendorUserID,
      items: items,
      totalItems: totalItems,
      totalAmount: totalAmount,
      paidAmount: amountGiven,
      totalProfit: totalProfit,
      totalPaymentDue: totalPaymentDue,
      todayPaymentDue: todayPaymentDue,
      company_id: company_id,
      status: status,
      paytype: paytype,
    }).save();    
      // console.log(record);
      vendorid=0;
         const transporter = nodemailer.createTransport({
            service: 'gmail', 
            auth: {
              user: 'janethmario07@gmail.com',
              pass: 'ukrlsxlprqwonqpw', 
            },
          });
        
            const mailOptions = {
              from: 'janethmario07@gmail.com', 
              to: Vendorrecordvalue.email, 
              subject: 'Here is your generated PDF2 vendor billing',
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
      res.status(200).send({success: true,message:record});
  }
  
    export const getautomaticrecordsPurchase = async (req, res) => {
      try {
          const user = req.user;
          if (!user) {
              return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
          }
  
          let company_id = user._id;console.log(company_id);

          const { start, end } = req.params; 
         
          const fromDate = new Date(start);
          const toDate = new Date(end);
          fromDate.setHours(0, 0, 0, 0);
          toDate.setHours(23, 59, 59, 999); 

          const records = await Purchase.find({
            createdAt: { $gte: fromDate, $lte: toDate },
            paytype: "automatic",
            company_id: company_id,
          });
          if (!records.length) {
              return res.status(404).json({ success: false, message: "No purchases found for this user"});
          }else{
              res.status(200).json({
                  success: true,
                  message: "purchases retrieved successfully",
                  records,
              });
          }
      } catch (error) {
          console.error("Error retrieving Bill:", error);
          res.status(500).json({ success: false, error: "Internal Server Error" });
      }

  };


    export const getmanualrecordsPurchase = async (req, res) => {
      try {
          const user = req.user;
          if (!user) {
              return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
          }
  
          let company_id = user._id;console.log(company_id);

          const { start, end } = req.params; 
         
          const fromDate = new Date(start);
          const toDate = new Date(end);
          fromDate.setHours(0, 0, 0, 0);
          toDate.setHours(23, 59, 59, 999); 

          const records = await Purchase.find({
            createdAt: { $gte: fromDate, $lte: toDate },
             //paytype: "manual",
             paytype: { $regex: /^manual$/i },
            company_id: company_id,
          });
          console.log("company_id",company_id);

          if (!records.length) {
           
              return res.status(404).json({ success: false, message: "No purchases found for this user"});
          }else{
              res.status(200).json({
                  success: true,
                  message: "purchases retrieved successfully",
                  records,
              });
          }
      } catch (error) {
          console.error("Error retrieving Bill:", error);
          res.status(500).json({ success: false, error: "Internal Server Error" });
      }

  };
    export const getautomaticrecordsPurchaseReturns = async (req, res) => {
        try {
            const user = req.user;
            if (!user) {
                return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
            }
    
            let company_id = user._id;console.log(company_id);
          const { start, end } = req.params; 
           
            const fromDate = new Date(start);
            const toDate = new Date(end);
            fromDate.setHours(0, 0, 0, 0);
            toDate.setHours(23, 59, 59, 999); 
            const records = await purchasesReturn.find({
              createdAt: { $gte: fromDate, $lte: toDate },
              // status: 0,
              paytype: { $regex: /^automatic$/i },
              company_id: company_id,
            });
            if (!records.length) {
                return res.status(404).json({ success: false, message: "No purchasesReturn found for this user"+records.length});
            }else{
                res.status(200).json({
                    success: true,
                    message: "purchasesReturns retrieved successfully",
                    records,
                });
            }
        } catch (error) {
            console.error("Error retrieving Bill:", error);
            res.status(500).json({ success: false, error: "Internal Server Error" });
        }
    };

    

      export const PurchaseReturnBill = async (req, res) => { 
        const {billno,totalItems,totalAmount, amountGiven, totalPaymentDue, todayPaymentDue,reason,paytype,vendorphone} = req.body;
        let {status}=req.body
        let items = req.body.items; 
        // let items = JSON.parse(req.body.items); 
        const user_id=req.user._id
        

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
          if(paytype=="Manual"){
              let availablestock=(product.stock)+(item.qty);   
              product.stock = availablestock;
              await product.save();
         }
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


          // vendorphone = 8754922353;
            //update product stock count 
            const Vendorrec = await Vendor.findOne({
              $and: [
                {
                  phone: vendorphone ,
                  createdBy: user_id,
                },
              ],
            });
            
            let vendorid = Vendorrec._id;
            let company_id = user_id;  
            vendorUserID = Vendorrec.vendorUserID;
            if(paytype=="Manual"){
              let Outstanding_Payable=Vendorrec.Outstanding_Payable;
              let Outstanding_Receivable=Vendorrec.Outstanding_Receivable;
              vendorUserID = Vendorrec.vendorUserID;
                  Vendorrec.Outstanding_Payable = Number(Outstanding_Payable)-Number(todayPaymentDue);
                  if(Vendorrec.Outstanding_Payable < 0){
                    Vendorrec.shopkeeperdue+= -Vendorrec.Outstanding_Payable
                    Vendorrec.Outstanding_Payable=0
                  }
                  Vendorrec.Outstanding_Receivable = Number(Outstanding_Receivable)-Number(amountGiven);
              let totalSpend=Vendorrec.totalSpend;
                  Vendorrec.totalSpend = Number(totalSpend)-Number(totalAmount);
              await Vendorrec.save();
            }
            if(paytype.toLowerCase() == "manual"){
              status=4
            }else{
              status=0
            }
       // } 
        // Create the bill document    
        const record = await new purchasesReturn({
          bill_no:billno, 
          vendor_id: vendorid,
          items: items,
          totalItems:totalItems,
          totalAmount:totalAmount,
          paidAmount:amountGiven,
          totalPaymentDue:totalPaymentDue,
          todayPaymentDue:todayPaymentDue,
          company_id: company_id,
          status:status,
          reason:reason,
          paytype:paytype,
          vendorUserID:vendorUserID
          }).save();    
          vendorid=0;          
          res.status(200).send({success: true,message:record});
          
      
      }  
export const updatePurchaseStatus = async (req, res) => {
  const { status, id } = req.body;
  let user_id=req.user._id
  // console.log(user_id);
  

  if (!status || !id) {
    return res.status(400).json({ 
      success: false, 
      message: "Please provide both 'status' and 'id'." 
    });
  }
  
  try {
    const updatedVendor = await Purchase.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
  
    if (!updatedVendor) {
    
      return res.status(404).json({ 
        success: false, 
        message: "Purchase record not found." 
      });
    }
  
         const statusNames={
    0:"Pending",
    1:"Approved",
    2:"sent",
    3:"Received",
    4:"Rejected"
  }

  if(updatedVendor.status == 2){
    let totalProfit = 0;
       for (const item of updatedVendor.items) {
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
  //update product stock count 
        let actual =
          Number(product.selling_price - product.purchase_price)
        let tot = Number(item.qty * actual);
        item.discountAmount=item.discountAmount ? item.discountAmount : 0;
        let profitamnt=Number(tot-Number(item.discountAmount))
        totalProfit = Number(totalProfit + profitamnt);
        updatedVendor.totalProfit=totalProfit;
        updatedVendor.paidAmount=updatedVendor.totalAmount;
          await updatedVendor.save()
          let availablestock=(product.stock)-(item.qty);   
          product.stock = availablestock;
          await product.save();
      }
          const Vendorrec = await Vendor.findOne({
            $and:[{ vendorUserID: updatedVendor.vendorUserID },{ createdBy: user_id }]
          });
          let Outstanding_Payable=Vendorrec.Outstanding_Payable;
          let Outstanding_Receivable=Vendorrec.Outstanding_Receivable;
          vendorUserID = Vendorrec.vendorUserID;
              Vendorrec.Outstanding_Payable = Number(updatedVendor.todayPaymentDue)+Number(Outstanding_Payable);  
              if (Vendorrec.shopkeeperdue > 0) {
                Vendorrec.shopkeeperdue =
                  Vendorrec.shopkeeperdue - Vendorrec.Outstanding_Payable;
                if (Vendorrec.shopkeeperdue == 0) {
                  Vendorrec.Outstanding_Payable =
                    Vendorrec.shopkeeperdue;
                }
                if (Vendorrec.shopkeeperdue < 0) {
                  Vendorrec.Outstanding_Payable =
                    -Vendorrec.shopkeeperdue;
                  Vendorrec.shopkeeperdue = 0;
                }
              }
              Vendorrec.Outstanding_Receivable = Number(Outstanding_Receivable)+Number(updatedVendor.paidAmount);
              let totalSpend=Vendorrec.totalSpend;
              Vendorrec.totalSpend = Number(totalSpend)+Number(updatedVendor.totalAmount);
              // Vendorrec.Outstanding_Receivable+=updatedVendor.totalAmount
          await Vendorrec.save();
}
if(updatedVendor.status==3){
  const productNotFoundItems=[]
  for(const item of updatedVendor.items){
    const receiveProducts = await Product.findOne({
      $and: [
        {
          $or: [{ product_code: item.product_code }, { pname: item.p_name }],
        },
      ],
    });
    // console.log(receiveProducts);
    if(receiveProducts){
      receiveProducts.stock+=item.qty
      receiveProducts.save()
    }
    
    if(!receiveProducts){
      productNotFoundItems.push(item)
    }
  }
  if(productNotFoundItems.length > 0){
    return res.status(201).json({message : "New products detected. Please add that manually",productNotFoundItems})
  }
}
if(updatedVendor.status==4){
  return res.status(400).json({
    success: true,
    message: "Purchase is rejected",
    data: updatedVendor,
  });
}
return res.status(200).json({
  success: true,
  message: "Purchase status Changed as "+statusNames[status]+" successfully.",
  data: updatedVendor
});

} catch (error) {
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating the vendor.",
      error: error.message
    });
  }
};

export const getB2BPurchase=async (req,res)=>{
  try {
    const user=req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
    }    
    const { startDate,endDate } = req.params;
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
   
    const records = await Purchase.find({
      createdAt: { $gte: start, $lte: end },
      vendorUserID: user._id.toString(),
      paytype: "automatic",
    });
    if (!records.length) {
      return res
        .status(404)
        .json({
          success: false,
          message: "No Purchases found for this user during this period"
        });
    } 
  const statusNames={
    0:"Pending",
    1:"Approved",
    2:"sent",
    3:"Received",
    4:"Rejected"
  } 
  const updatedRecords=records.map((record)=>{
    const recordObject=record.toObject();
    recordObject.recordStatus = statusNames[record.status];
    return recordObject
  })

    if(records){
      return res
        .status(200)
        .json({
          success: true,
          message: "B2BPurchase retrieved successfully",
          updatedRecords
        });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({message:"Internal Server Error",success:false})
    
  }
}

export const getmanualrecordsPurchaseReturns = async (req, res) => {
 
  try {
    const user= req.user;
    
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
    }   
    let company_id = user._id;console.log(company_id);

    const { startDate, endDate } = req.params;

    console.log("Start Date:", startDate);
    console.log("End Date:", endDate);
    

     const start = new Date(startDate);
     const end = new Date(endDate);
     start.setHours(0, 0, 0, 0);
     end.setHours(23, 59, 59, 999);

     if (isNaN(start.getTime()) || isNaN(end.getTime())) {
  return res.status(400).json({ error: "Invalid start or end date" });
}

    const records = await purchasesReturn.find({
      createdAt: { $gte: start, $lte: end },
      status:1,
      company_id:company_id

    });
    if (!records.length) {
           return res
        .status(404)
        .json({
          success: false,
          message: "No Purchases Returned  for this user during this period"
        });
    } 
    if(records){
      return res
        .status(200)
        .json({
          success: true,
          message: "Purchases Return retrieved successfully",
          records
        });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({message:"Internal Server Error",success:false})
    
  }
};





  export const purchasemanual = async (req, res) => {

    
     try {
       
        const {vendorname,vendornumber,totalItems,totalAmount} = req.body;
    // const items = JSON.parse(req.body.items);
    let bulkProducts = req.body.items;  
    let totalProfit = 0;

        const user = req.user;
    
        if (!user) {
          return res.status(401).json({
            success: false,
            error: "Unauthorized: User not found",
          });
        }
    
        if (!Array.isArray(bulkProducts) || bulkProducts.length === 0) {
          return res.status(200).json({ success: false, error: "No products to upload." });
        }
    
        // ✅ Validator function
        function validateProduct(product) {
          const requiredFields = [
            "pname",
            "purchase_price",
            "selling_price",
            "gst_percent",
            "stock",
            "unit"
          ];
    
          const missingFields = requiredFields.filter((field) => !product[field]);
          return missingFields.length
            ? `Missing fields: ${missingFields.join(", ")}`
            : null;
        }
        const existingpnames = await Product.find({
          pname: { $in: bulkProducts.map((p) => p.pname) },
        }).distinct("pname");
    
        const validProducts = [];
        const invalidProducts = [];
        const errors = [];
        let pqty=0;
       
        for (let i = 0; i < bulkProducts.length; i++) {
          const product = bulkProducts[i];
    
          const error = validateProduct(product);
          if (error) {
            console.error("❌ Skipping product:", product.pname || "N/A", error);
            errors.push({ index: i, pname: product.pname || null, error });
            invalidProducts.push(product);
            continue;
          }
          if (existingpnames.includes(product.pname)) {  console.log('update');
            try {
              const existingProduct = await Product.findOne({ pname: product.pname });
    
              if (existingProduct) {
                const updatedProduct = await Product.findOneAndUpdate(
                  { _id: existingProduct._id },
                  { $inc: { stock: product.stock } },
                  { new: true }
                );
                pqty=pqty+product.stock;
                console.log(`✅ Product updated: ${updatedProduct.pname} with new quantity: ${updatedProduct.stock}`);
                validProducts.push(updatedProduct); // Add the updated product to validProducts
              }
            } catch (err) {
              console.error('❌ Error updating product:', product.pname, err.message);
              errors.push({ index: i, pname: product.pname, error: err.message });
              invalidProducts.push(product);
            }
            

            continue;
          }else{
          try {
            const productToInsert = { ...product };
            delete productToInsert._id;
    
            const newProduct = await Product.create(productToInsert); 
    
           console.log(`✅ New product inserted: ${product.pname}`);
            validProducts.push(newProduct);
     
          } catch (err) {
            console.error('❌ Error inserting product:', product.pname, err.message);
            errors.push({ index: i, pname: product.pname, error: err.message });
            invalidProducts.push(product);
          }
        }
    
      } 
        
    

     let company_id=user._id;
     const Vendorrecord = await Vendor.findOne();  console.log(Vendorrecord);
     let vendorUserID = Vendorrecord.vendorUserID;
      
    const bill_no = await getNextBillNumberWithRetry();
    const record = await new PurchaseManual({
      bill_no,
      vendorname:vendorname,
      vendornumber:vendornumber,
      vendorUserID: vendorUserID,
      items: bulkProducts,
      totalItems: totalItems,
      totalAmount: totalAmount,
      company_id: company_id,
      paytype:"manual"
    }).save();
        if (validProducts.length > 0) {
          return res.status(200).json({
            message: `✅ Inserted ${validProducts.length} product(s) successfully.` +
              (invalidProducts.length > 0 ? ` ❌ Skipped ${invalidProducts.length} invalid product(s).` : ""),
            errors: errors,
          });
        } else {
          return res.status(400).json({
            message: `⚠️ No valid products to insert.`,
            errors: errors,
          });
        }
      } catch (error) {
        console.error("💥 Error inserting products:", error);
        return res.status(500).json({
          success: false,
          message: "An error occurred during bulk upload.",
          error: error.message,
        });
      }
     

  }

export const updatePurchaseReturnStatus = async (req, res) => {
  const { status, id } = req.body;
  let user_id = req.user._id;
  // console.log(user_id);

  if (!status || !id) {
    return res.status(400).json({
      success: false,
      message: "Please provide both 'status' and 'id'.",
    });
  }

  try {
    const updatedVendor = await PurchasesReturn.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedVendor) {
      return res.status(404).json({
        success: false,
        message: "Purchase Return record not found.",
      });
    }

    const statusNames = {
      0: "Pending",
      1: "Approved",
      2: "sent",
      3: "Received",
      4: "Rejected",
    };

    if (updatedVendor.status == 3) {
      for (const item of updatedVendor.items) {
        const product = await Product.findOne({
          $and: [
            { createdBy: user_id },
            {
              $or: [
                { product_code: item.product_code },
                { pname: item.p_name },
              ],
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
        

        let availablestock = product.stock + item.qty;
        product.stock = availablestock;
        await product.save();
      }
      const Vendorrec = await Vendor.findOne({
        $and: [
          { vendorUserID: updatedVendor.vendorUserID },
          { createdBy: user_id },
        ],
      });
      let Outstanding_Payable = Vendorrec.Outstanding_Payable;
      let Outstanding_Receivable = Vendorrec.Outstanding_Receivable;
      vendorUserID = Vendorrec.vendorUserID;
      Vendorrec.Outstanding_Payable =
      Number(Outstanding_Payable) - Number(updatedVendor.todayPaymentDue)  ;
        if (Vendorrec.Outstanding_Payable < 0) {
          Vendorrec.shopkeeperdue += -Vendorrec.Outstanding_Payable;
          Vendorrec.Outstanding_Payable = 0;
        }
      
      Vendorrec.Outstanding_Receivable =
        Number(Outstanding_Receivable) - Number(updatedVendor.paidAmount);
      let totalSpend = Vendorrec.totalSpend;
      Vendorrec.totalSpend =
        Number(totalSpend) - Number(updatedVendor.totalAmount);
      // Vendorrec.Outstanding_Receivable+=updatedVendor.totalAmount
      await Vendorrec.save();
    }
    if (updatedVendor.status == 2) {
      const productNotFoundItems = [];
      for (const item of updatedVendor.items) {
        const dispatchProducts = await Product.findOne({
          $and: [
            {
              $or: [
                { product_code: item.product_code },
                { pname: item.p_name },
              ],
            },
          ],
        });
        // console.log(receiveProducts);
        if (dispatchProducts) {
          dispatchProducts.stock -= item.qty;
          dispatchProducts.save();
        }

        if (!dispatchProducts) {
          productNotFoundItems.push(item);
        }
      }
      if (productNotFoundItems.length > 0) {
        return res
          .status(201)
          .json({
            message: "New products detected. Please dispatch that manually",
            productNotFoundItems,
          });
      }
    }
    if (updatedVendor.status == 4) {
      return res.status(400).json({
        success: true,
        message: "Purchase Return Bill is rejected",
        data: updatedVendor,
      });
    }
    return res.status(200).json({
      success: true,
      message:
        "Purchase Return status Changed as " + statusNames[status] + " successfully.",
      data: updatedVendor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating the vendor.",
      error: error.message,
    });
  }
};

  
    export const getpurchasemanualrecords = async (req, res) => {
      try {
          const user = req.user;
          if (!user) {
              return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
          }
  
          let company_id = user._id;
          const { start, end } = req.params; 
          const startDate = new Date(start);
          const endDate = new Date(end);

          if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ success: false, message: "Invalid date format. Use YYYY-MM-DD." });
    }

          // fromDate.setHours(0, 0, 0, 0);
           endDate.setHours(23, 59, 59, 999); 
          
          const records = await PurchaseManual.find({
            createdAt: { $gte: startDate, $lte:endDate },
            company_id: company_id,
          });
          if (!records.length) {
            console.log(records);
              return res.status(404).json({ success: false, message: "No Manual purchase found for this user"});
          }else{
              res.status(200).json({
                  success: true,
                  message: "Manual purchases retrieved successfully",
                  records,
              });
          }
      } catch (error) {
          console.error("Error retrieving Bill:", error);
          res.status(500).json({ success: false, error: "Internal Server Error" });
      }

  };
