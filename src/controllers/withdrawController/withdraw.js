import withdraw from "../../models/WithdrawModel.js";
import user from "../../models/User.js";
import { error } from "server/router.js";
import User from "../../models/User.js";

const withdraw = async (req, res)=>{
    const {name, upiID, amount }= req.body;
    const user =req.user;
    console.log(user);
    if(!user){

        return res.status(400).json({ sucess:false, error:"Unauthorized: Login required"});
    }
    if(!userID || !name || !upiID || !amount){
        return res.status(400).json({msg:"All field required"});

    }
    if(amount< 100 || amount> 1000) {
        return res.status(400).json({msg:"Amount must be between 100 to 1000"});
    }
    const upiRegex = /^[\w.-]+@[\w]+$/;
    if (!upiRegex.test(upiID)) {
      return res.status(400).json({ msg: "Invalid UPI ID format" });
    }
    try {
        const user =await withdraw.findOne({userID:userID, name:name, upiID:upiID});
        if(!user)
            return res.status(400).json({msg:"User not Found"})
        if(user.balance <amount){
            return res.status(400).json({msg:"Insufficient balance"})
        }
        user.balance -=amount;
        await user.save();
        res.status(200).json({msg:"Withdraw successfull", reamainingBalance:user.balance});
    }catch(err){
        res.status(500).json({msg:"Server error", error:err.message});
    }
    };

    export default  withdraw;