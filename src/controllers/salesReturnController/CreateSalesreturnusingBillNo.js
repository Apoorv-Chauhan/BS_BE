// import Bill from ("../../models/Bill");
// import { SalesReturn } from "../../models/SalesReturn";


// const getSalesReturnByBill =async (req, res)=>{
//     try{
//         const { bill_no } =req.params;
        
//         const bill =await Bill.findOne({ bill_no});
//         if(!bill) {
//             return res.status(404).json({msg:"Bill not found"});
//         }
//         const returns =await SalesReturn.find({ billNumber });

//         const result =bill.products.map(product =>{
//             const matchedReturn = returns.find(r =>r.product_name ===product.product_name);
//             return {
//                 customer_name:bill.customer_name,
//                 phoneNumber:bill.phoneNumber,
//                 product_name:product.product_name,
//                 price:product.price,
                
//             };
//         });
//         res.status(200).json({msg:"result"})
//     }catch(error){
//     return res.status(500).json({msg:"error.message"})
//     }
// }




export default getSalesReturnByBill;