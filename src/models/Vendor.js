import mongoose from "mongoose";
const { Schema } = mongoose;

const vendorSchema = new mongoose.Schema({
    name: {type: String, required: true},
    phone: {type:String, required: true},
    gstno: {type:String, required: true},
    email: {type:String, required: true},
    vendorUserID:{ type:String, required:true},
    totalSpend: {type: Number,required:false, default: 0},
    city: {type:String, required: false},
    Outstanding_Payable: {type:Number, required:false, default: 0},
    Outstanding_Receivable: {type:Number, required: false, default: 0},
    vendoruserid:{type: String, required: true},
    address: {type: String, required: false},
    userDetails:{
      _id:mongoose.Schema.Types.ObjectId,
      name:String,
      phone:String,
      email:String
    },
    company_id: { type: Schema.Types.ObjectId, ref: 'User' },
     createdBy: {
           type: mongoose.Schema.Types.ObjectId,
           ref: "User",
           required: true,
         },
}, {timestamps: true})

const Vendor = mongoose.model("Vendor", vendorSchema)
export default Vendor