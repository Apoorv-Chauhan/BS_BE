import User from "../../models/User.js";

const getAlluser = async (req, res) => {

    console.log("oo")
    try {
        const allUser = await User.find();
        console.log(allUser.length)
    
        res.status(200).json(allUser);
    } catch (error) {
        console.error("Error getting all user:", error);
    }
}

export default getAlluser;