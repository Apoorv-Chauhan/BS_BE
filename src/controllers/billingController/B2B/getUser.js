import User from "../../../models/User.js"

// get User for b2b
export const getB2bUser = async (req, res)=> {
    try {
        const { phoneNumber, GST } = req.body
        if (!phoneNumber && !GST) return res.status(400).json({ success: false,message: "Please provide either phone number or GST" })

        const user = await User.findOne({ $or: [{ phoneNumber }, { GST }] })

        if (!user) return res.status(404).json({ success: false,message: "User not found" })

        return res.status(200).json({ userId: user._id })
    } catch (error) {
        console.error("Error in get B2B user");
        res.status(500).json({ error: "Server Error" })
    }
}

