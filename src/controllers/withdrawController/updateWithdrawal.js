import withdrawal from "../../models/WithdrawModel.js";
import User from "../../models/User.js";

const updateWithdrawal = async (req, res) => {

    try {
        //Data coming from
        const { id } = req.params;
        const { amount,status } = req.body;
        
        if (!id || id.length !== 24) {
            // console.log("Invalid withdrawal ID:", id);
            return res.status(400).json({ msg: "Invalid Missing withdrawalId" })
        }

        const withdrawal1 = await withdrawal.findById(id).populate("userID");
        console.log("Withdrawal1:", withdrawal1);
        if (!withdrawal1) {
            return res.status(404).json({ msg: "Withdrawal not Found" });
        }

        const user =withdrawal1.userID;
        if(!user) {
            return res.status(404).json({msg:"User not found"});
        }
        if (status === "approved") {
            if (req.user.role !== "admin") {
                return res.status(403).json({ msg: "admin can only give the approval" });
            }
            if (withdrawal1.status !== "pending") {
                return res.status(400).json({ msg: "only pending withdrawals can be approved" });
            }
            withdrawal1.status = "approved";
            await withdrawal1.save();
            return res.status(200).json({ msg: "Approved Sucessfully" });
        }

        if (status === "fulfill") {
            if (withdrawal1.status !== "approved") {
                console.log(withdrawal.status)
                return res.status(401).json({ msg: "Request should be approved first" })
            }
           

            if ( user.wallet < amount) {
                console.log(user.wallet)
                return res.status(400).json({ msg: "Insufficient Balance" });
            }

             user.wallet -= amount;
             console.log("user before save:", user);
             withdrawal1.status = "fulfill";

            await user.save();
            await withdrawal1.save();

            return res.status(201).json({
                msg: "Withdrawal Fullfilled",
                userDetails: {
                    name:User.name,
                    email:User.email,
                    phone:User.phone,
                    userID:User._id,
                    withdrawalID: withdrawal1._id,
                    withdrawalAmount: withdrawal1.amount,
                    cureentBalance: User.wallet,
                    status: withdrawal1.status,
                    createdBy: withdrawal1.createdBy
                }
            });
        } else if (status === "Rejected") {
            withdrawal1.status = "Rejected";
            await withdrawal1.save();
            return res.status(200).json({msg:"Withdrawal Rejected"})
        }
        return res.status(400).json({msg:"Invalid status provided"})
    } catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Something went Wrong" })
    }
}

export default updateWithdrawal;


























