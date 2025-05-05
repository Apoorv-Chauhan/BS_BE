import withdraw from "../../models/WithdrawModel.js";
import user from "../../models/User.js";
import User from "../../models/User.js";

const createwithdraw = async(req, res)=>{
    try{
     const user = req.user;
     
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }
        //Data from
        const {userID, name, upiID, balance } = req.body;
        //If existing user
        //const existingUser =await User.findOne({upiID});
        //if(existingUser) {
          // return res.status(400).json({msg:"User with this UPIID already exists"})
        //}
        // if new user
        const newUser = new withdraw({userID,name, upiID, balance, createdBy: req.user._id});
        await newUser.save();
        res.status(201).json({msg:"User Created successfully", user:newUser});

        //Upiid Validation
         const upiRegex = /^[\w.-]+@[\w]+$/;
         if (!upiRegex.test(upiID)) {
           return res.status(400).json({ msg: "Invalid UPI ID format" });
         }
    }catch(err){
        console.error("Error creating user:" ,err);
        res.status(500).json({msg:"Server error", error:err.message})
    }
};

export default createwithdraw;
       
       
       
       
       
       
       
       
    