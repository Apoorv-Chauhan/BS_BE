import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    //customerId: {type: mongoose.Schema.Types.ObjectId, required: true},
    name: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    city: { type: String, trim: true },
    address: { type: String, trim: true },
    Outstanding_Payable: {type:Number, required:false, default: 0},
    Outstanding_Receivable: {type:Number, required: false, default: 0},
    totalSpend:{type:Number, required: false, default: 0},
     createdBy: {
       type: mongoose.Schema.Types.ObjectId,
       ref: "User",
       required: true,
     },
     shopkeeperdue:{type:Number,default:0}
  },
  { timestamps: true }
);
const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
