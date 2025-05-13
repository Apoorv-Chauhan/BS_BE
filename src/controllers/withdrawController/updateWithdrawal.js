import withdrawal from "../../models/WithdrawModel.js";
import User from "../../models/User.js";

const updateWithdrawal = async (req, res) => {

    try {
        //Data coming from 
        const { id } = req.params;
        const { status } = req.body;

        if (!id || id.length !== 24) {
           // console.log("Invalid withdrawal ID:", id);
            return res.status(400).json({ msg: "Invalid Missing withdrawalId" })
        }

        const withdrawal1 = await withdrawal.findById(id).populate("userID");
        if (!withdrawal1) {
            return res.status(400).json({ msg: "Withdrawal not Found" });
        }
         const User = withdrawal1.userID;

        if (status === "approved") {
            if (req.user.role !== "admin") {
                return res.status(403).json({ msg: "admin can only give the approval" });
            }
            if (withdrawal1.status === "Reject") {
                return res.status(400).json({ msg: "Rejected" });
            }
            if (withdrawal1.status !== "pending") {
                return res.status(400).json({ msg: "only pending withdrawals can be approved" });
            }
            withdrawal1.status = "approved";
            await withdrawal1.save();
            return res.status(200).json({msg:"Approved Sucessfully" });
        }

        if(status === "fulfill"){
            if(withdrawal1.status !=="approved"){
                console.log(withdrawal.status)
                return res.status(401).json({msg:"Request should be approved first"})
            }
                    const before =Number (User.walletBalance);
                    const amount =Number(withdrawal1.amount);
                    if(!before || !amount) {
                        return res.status({msg:"Invaild amount"});
                    }
            if (before < amount) {
            return res.status(401).json({ msg: "Insufficient Balance" });

        }
        const after =before - amount;


        withdrawal1.beforewallet = before;
         withdrawal1.afterwallet = User.after;           
            withdrawal1.status ="fulfill";
        User.walletBalance =after;
        console.log("withdrawal object:", withdrawal1);
        console.log("User wallet After:", Use)
            await User.save();
            await withdrawal1.save();

            return res.status(201).json({
            msg:"Withdrawal Fullfilled",
             userDetails:{
                name:User.name,
                email:User.email,
                phone:User.phone,
                userID:User._id,
                withdrawalID:withdrawal1._id,
                withdrawalAmount:withdrawal1.amount,
                beforewallet:withdrawal1.beforewallet,
                afterwallet:withdrawal1.afterwallet,
                status:withdrawal1.status
            }
             });
     } 
     }catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Something went Wrong" })
    }
}
export default updateWithdrawal;


























