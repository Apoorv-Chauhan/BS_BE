import mongoose from "mongoose";

const { Schema } = mongoose;


const Quantity = new mongoose.Schema({
    name: {type: String, required: true },
    items: { type:[Object], required: true },
    totalqty: { type: Number, required: true },
    totalitem: { type: Number, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true }
}, { timestamps: true });

const QuantityManagement = mongoose.model("QuantityManagement", Quantity);


export default QuantityManagement;