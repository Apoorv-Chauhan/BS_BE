import User from "../../models/User.js";
import bcrypt from "bcryptjs";

const EmailConfig = async (req, res) => {
    try {
      //  const { uuid } = req.user;
      const user1 = req.user;console.log(user1);
        const userid = req.user;

        const user = await User.findById(userid);
        if (!user) {
          return res.status(404).json({ success: false,error: "User not found" });
        }

        const { email, password } = req.body;
        if (!email || !password ) {
            return res.status(200).json({ success: false, message: "Please fill all required fields" });
        }
            user.authEmail = email;
            const hashedPassword = await bcrypt.hash(password, 12);            
            user.authPassword = hashedPassword;
            await user.save();

        res.status(200).json({
            success: true,
            message: "Authentications details updated successfully"
           // vendor: authfind,
        });
    } catch (error) {
        console.error("Error updating vendor:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export default EmailConfig;
