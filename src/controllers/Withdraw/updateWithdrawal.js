import withdrawal from "../../models/WithdrawModel.js";
import User from "../../models/User.js";

//Updating withdrawal process
const updateWithdrawal = async (req, res) => {
    try {

        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized" });
        }

        const { id } = req.params;
        const { status } = req.body;

        if (!id || id.length !== 24) {
            return res.status(400).json({ msg: "Invalid or Missing withdrawal ID" });
        }

        const withdrawal1 = await withdrawal.findById(id);
        if (!withdrawal1) {
            return res.status(404).json({ msg: "Withdrawal not Found" });
        }
        const amountNum = withdrawal1.amount;

        // Before status apporve need to check this things
        if (status === "approved") {
            if (req.user.role !== "admin") {
                return res.status(403).json({ msg: "Only admin can approve withdrawals" });
            }

            if (withdrawal1.status !== "pending") {
                return res.status(400).json({ msg: "Only pending withdrawals can be approved" });
            }

            withdrawal1.status = "approved";
            await withdrawal1.save();

            return res.status(200).json({ msg: "Approved successfully" });
        }

       // To do fullfill need approval from admin first and check balance 
        if (status === "fulfill") {
            if (withdrawal1.status !== "approved") {
                return res.status(401).json({ msg: "Request should be approved first" });
            }
            console.log("Wallet:", user.wallet, typeof user.wallet);
            console.log("Requested amount:", amountNum, typeof amountNum);

             if (user.wallet < amountNum) {
                return res.status(400).json({ msg: "Insufficient Balance" });
            }

             const updatedBalance = user.wallet - amountNum;
                const updatedUser = await User.findByIdAndUpdate(
                user._id,
                { wallet: updatedBalance },
                { new: true }
            );

            withdrawal1.BalanceAmount = updatedBalance;
            withdrawal1.status = "fulfill";
            await withdrawal1.save();

            return res.status(200).json({
                message: "Withdrawal successful",
                name: withdrawal1.name,
                upi_id: withdrawal1.upi_id,
                withdrawnAmount: amountNum,
                updatedWallet: updatedUser.wallet
            });
        }
        //For Rejected  Process
        if (status === "Rejected") {
            withdrawal1.status = "Rejected";
            await withdrawal1.save();
            return res.status(200).json({ msg: "Withdrawal Rejected" });
        }

        return res.status(400).json({ msg: "Invalid status provided" });

    } catch (error) {
        console.error("Withdrawal Update Error:", error);
        return res.status(500).json({ msg: "Server error" });
    }
};



export default updateWithdrawal;












