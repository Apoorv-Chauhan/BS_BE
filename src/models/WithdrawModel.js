import mongoose from "mongoose";
const { Schema } = mongoose;

const withdrawSchema =new mongoose.Schema({
    name:{type:String, required:true},
    upiID:{type:String, required:true, unique:true},
    userID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    wallet:{type:Number, default:1000},
    createdBy: {
               type: mongoose.Schema.Types.ObjectId,
               ref: "User",
               required: true,
             },
    }, {timestamps: true});

const Withdraw = mongoose.model("withdraw", withdrawSchema);


export default Withdraw