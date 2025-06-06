import mongoose from 'mongoose';
const { Schema } = mongoose;

const BillSchema = new Schema(
  {
    bill_no: { type: String, unique: true },
    company_id: { type: Schema.Types.ObjectId, ref: 'User' },
    customer_id: { type: Schema.Types.ObjectId, ref: 'Customer' },
    customer_name: {  type: String },
    customer_number: {  type: String },
    customer_email: {  type: String },
    customer_city: {  type: String },
    items: [
      {
        p_name: { type: String },
        product_code: { type: String },
        qty: { type: Number },
        unitPrice: { type: Number },
        net: { type: Number },
        gst: { type: Number },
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
    paymentStatus: { type: String, default: "Unpaid" },
    createdAt: {
    type: Date,
    default: Date.now
  }
  },
  { timestamps: true, }
);

const Bill = mongoose.model('Bill',BillSchema);
export default  Bill;