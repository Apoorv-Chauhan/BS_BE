import mongoose from "mongoose";
const { Schema } = mongoose;

const salesReturnSchema = new mongoose.Schema({

    bill_no: { type: String, required: true },
    company_id: { type: Schema.Types.ObjectId, ref: 'User' },
    customer_id: { type: Schema.Types.ObjectId, ref: 'Customer' },
    items: [
      {
        p_name: { type: String },
        product_code: { type: String },
        qty: { type: Number },
        unitPrice: { type: Number },
        net: { type: Number },
        gst: { type: String },
        discountAmount: { type: Number },
        total: { type: Number },
        profit: { type: Number },
      },
    ],
    totalItems:{type: Number},
    amount_in_words: { type: String },
    paidAmount: { type: Number },
    totalProfit: { type: Number, default: 0 },
    totalAmount: { type: Number },
    todayPaymentDue: { type: Number },
    totalPaymentDue: { type: Number },
    totalDiscount:{ type: Number },
    reason: { type: String},
    customer_name:{ type: String },
    customer_number:{ type: String },
    paymentStatus:{ type: String },
  },
  { timestamps: true, }
);

export const SalesReturn = mongoose.model("SalesReturn", salesReturnSchema);
