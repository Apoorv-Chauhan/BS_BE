import withdrawal from "../../models/WithdrawModel.js";

const getAllWithdrawals = async (req, res)=>{
     

  try {
    const withdrawals = await withdrawal.find({ createdBy: req.user._id })
      .populate("createdBy", "userID name")
      

    res.status(200).json({ withdrawals:withdrawals});

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

export default getAllWithdrawals;