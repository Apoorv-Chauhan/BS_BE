import mongoose from "mongoose";
const { Schema } = mongoose;

const withdrawSchema =new mongoose.Schema({
    userID: { type: Number, unique: true, required: true},
    name:{type:String, required:true},
    upiID:{type:String, required:true, unique:true},
    balance:{type:Number, default:1000},
    createdBy: {
               type: mongoose.Schema.Types.ObjectId,
               ref: "User",
               required: true,
             },
    }, {timestamps: true});

const withdraw =mongoose.model("withdraw", withdrawSchema);
export default withdraw;