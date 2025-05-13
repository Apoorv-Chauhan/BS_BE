import mongoose from "mongoose";
const { Schema } = mongoose;

const withdrawSchema =new mongoose.Schema({
      userID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    name: { type: String, required: true },
    upid: { type: String, required: true },
    role:{type:String, enum:["User","superadmin","admin"],default:"User"},
    wallet: {type:Number, default:1000},
    beforewallet :{type:Number},
    afterwallet:{type:Number},
    status:{ type:String, enum:["pending", "approved", "Rejected", "fulfill"], default:"pending"},
    createdBy: {
               type: mongoose.Schema.Types.ObjectId,
               ref: "User",
               required: true,
             },
    }, {timestamps: true});

const withdrawal = mongoose.model("withdraw", withdrawSchema);


export default withdrawal;