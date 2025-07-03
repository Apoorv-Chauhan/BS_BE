import mongoose from "mongoose";

const B2BSchema = new mongoose.Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
    prodcuct_id: {type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true},  
    quantity: {type: Number, default: 1},
    price: {type: Number, required: true},
    createdAt:{ type:mongoose.Schema.Types.ObjectId },
})
export const B2B = mongoose.model("B2B", B2BSchema)