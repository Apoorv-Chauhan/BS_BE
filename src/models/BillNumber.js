import mongoose from "mongoose";

const BillCounterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    prefix: { type: String, required: true, default: "AA" },
    number: { type: Number, required: true, default: 0 },
  },
  {
    collection: "billNumber", 
  }
);

const BillCounter = mongoose.model("BillCounter", BillCounterSchema);

export default BillCounter;
