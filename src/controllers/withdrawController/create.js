import withdrawal from "../../models/WithdrawModel.js";
import User from "../../models/User.js";

const createwithdraw = async(req, res)=>{
   
     try{
     const user = req.user;
       //Data from
       const { name, upiID, amount } = req.body;
         
       if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        //Upiid Validation
        const upiRegex = /^[\w.-]+@[\w]+$/;
        if (!upiRegex.test(upiID)) {
          return res.status(400).json({ msg: "Invalid UPIID format" });
        }
       
        if(!upiID) {
          return res.status(400).json({msg:"Upid required"})
        }
        // if new user
        const newWithdrawal = new withdrawal({ 
          name:name,
          upid:upiID,
          amount:amount,
          userID:req.user._id,
          createdBy:req.user._id 
          });
        await newWithdrawal.save();
        res.status(201).json({msg:"User Created successfully", newWithdrawal});

        
    }catch(err){
        console.error("Error creating user:" ,err.message);
        res.status(500).json({msg:"Server error", error:err.message})
    }
};

export default createwithdraw;
       
       
       
       
       
       
       
       
    