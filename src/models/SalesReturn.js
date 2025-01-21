import mongoose from "mongoose";

const salesReturnSchema = new mongoose.Schema({
  billno: { type: String, required: true },
  bill_date: { type: Date, required: false },
  customer_name: { type: String, required: true },
  product: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, 
    name: { type: String, required: true },  
    code: { type: String, required: true },  
  },
  quantity: { type: Number, required: true },
  reason: { type: String, required: true },
});

export const SalesReturn = mongoose.model("SalesReturn", salesReturnSchema);
