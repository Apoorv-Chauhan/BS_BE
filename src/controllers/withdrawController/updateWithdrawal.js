import Withdraw from "../../models/WithdrawModel.js";


export const updateWithdrawal =async (req, res) =>{
  
        try{
            //Data coming from 
            const { id } = req.params;
            const { status }= req.body;
        
            //Finding withdrawal data
            const withdrawal1 = await Withdraw.findByID(id).populate("userID");   
           
            if(!withdrawal1) {
                return res.status(400).json({msg:"Withdrawal not Found"});
            }
            const user = withdrawal1.userID;

            //allow only superadmin can access the status
           if(status ==="approved") {
            if(req.user.role !=="admin") {
                return res.status(403).json({msg:"admin can give the approval"});
            }
            if(withdrawal1.status =="Reject") {
                return res.status(200).json({msg:"Rejected"});
            }
            if(withdrawal1.status !=="pending") {
                return res.status(400).json({msg:"only pending withdrawals can be approved"});
            }
            withdrawal1.status ="approved";
            await withdrawal1.save();
            return res.status(200).json({msg:"Approved successfully"});
           }
           if(status ==="Fullfill") {
            if(withdrawal1.status !=="approved") {
            return res.status(401).json({msg:"request should be approved"});
            }

            if(user.walletBalance < withdrawal1.amount){
                return res.status(401).json({msg:"Insufficient Balance"});
 
            }
            withdrawal1.beforewallet =user.walletBalance;
            user.walletBalance -=withdrawal1.amount;
            withdrawal1.afterwallet = user.walletBalance;
            withdrawal1.status ="Fullfill";
            
            await withdrawal1.save();
            
            return res.status(201).json({
            msg:"Withdrawal Fullfilled",
            beforewallet: withdrawal1.beforewallet,
            afterwallet : withdrawal1.afterwallet
           });
        }
    }catch(err){
        res.status(500).json({msg:"Something went Wrong"})    
    }
           
}        
       
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
