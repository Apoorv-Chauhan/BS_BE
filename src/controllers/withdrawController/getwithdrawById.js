import withdrawal from "../../models/WithdrawModel.js";

const getWithdrawById = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, error: "Unauthorized: User not found" });
        }

        const getwithdrawal = await withdrawal.find({ createdBy: user._id} );
        
        if (!getwithdrawal) {
            return res.status(200).json({ success: false, messagge: "withdrawal not found" });
        }

        res.status(200).json({
            success: true,
            message: "withdraw retrieved successfully",
            withdrawal,
        });
    } catch (error) {
        console.error("Error retrieving withdraw by ID:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default getWithdrawById;
