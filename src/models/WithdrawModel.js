import mongoose from "mongoose";
const { Schema } = mongoose;

const withdrawSchema =new mongoose.Schema({
    
    name: { type: String, required: true },
    upid: { type: String, required: true },
    userID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    wallet:{ type:Number, default:0},
    role:{type:String, enum:["User","superadmin","admin"],default:"User"},
    status:{ type:String, enum:["pending", "approved", "Rejected", "Fullfill"], default:"pending"},
    createdBy: {
               type: mongoose.Schema.Types.ObjectId,
               ref: "User",
               required: true,
             },
    }, {timestamps: true});

const Withdraw = mongoose.model("withdraw", withdrawSchema);


export default Withdraw