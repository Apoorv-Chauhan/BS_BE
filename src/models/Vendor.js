import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema({
    name: {type: String, required: true},
    phone: {type:String, required: true},
    gstno: {type:String, required: false, default: "Not Available"},
    email: {type:String, required: false},
    billNo: {type: Number, required: false},
    totalSpend: {type: Number, required: false},
    status: {type: String, default: "Pending"},
    // city: {type:String, required: false},
    // totalDue: {type:Number, required:false, default: 0},
    // returnDue: {type:Number, required: false, default: 0},
    // address: {type: String, required: false},
    // totalAmount: {type:Number}
}, {timestamps: true})

const Vendor = mongoose.model("Vendor", vendorSchema)
export default Vendor