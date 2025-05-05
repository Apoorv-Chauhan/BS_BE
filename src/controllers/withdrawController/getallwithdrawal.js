import withdraw from "../../models/WithdrawModel.js";

const getallwithdrawals = async (req, res)=>{
        //const userID = req.user?.userID;

  try {
    const withdrawals = await withdraw.find({ createdBy: req.user._id })
      .populate("createdBy", "userID name")
      

    res.status(200).json({ withdrawals:withdrawals});

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

export default getallwithdrawals;