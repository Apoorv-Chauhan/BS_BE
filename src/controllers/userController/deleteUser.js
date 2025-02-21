import User from "../../models/User.js";

const deleteUser = async (req, res) => {

    const {id} = req.body;
    console.log(id);

    await User.findByIdAndDelete(id)

}

export {
    deleteUser
}