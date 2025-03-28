import mongoose from 'mongoose';
const { Schema } = mongoose;

const BillSchema = new Schema(
  {
    bill_no: { type: String, unique: true },
    bill_date: { type: Date, default: Date.now },
    company_id: { type: Schema.Types.ObjectId, ref: 'User' },
    company_logo: { type: String, default: null },
    company_name: { type: String },
    company_address: { type: String },
    company_gst: { type: String },
    
    customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
    customer_name: { type: String },
    customer_email: { type: String },
    customer_address: { type: String },
    customer_gstno: { type: String, default: "N/A" },

    items: [
      {
        p_name: { type: String },
        product_code: { type: String },
        qty: { type: Number },
        unitPrice: { type: Number },
        gst: { type: String },
        cgst: { type: String },
        sgst: { type: String },
        net: { type: Number },
        purchase_price: { type: Number, default: 0 },
        totalWithoutGST: { type: Number },
        perUnitGstAmount: { type: Number },
        totalGstAmount: { type: Number },
        basePrice: { type: Number },
        discount: { type: String },
        discountAmount: { type: Number },
        total: { type: Number },
        profit: { type: Number },
      },
    ],

    amount_in_words: { type: String },
    due_amount: { type: Number },

    total_profit: { type: Number, default: 0 },
    totalAmount: { type: Number },
    amountGiven: { type: Number },
    balanceAmount: { type: Number },
    totalPamentDue: { type: Number },
    todayPaymentDue: { type: Number },
    customer_id: { type: String },
    company_id: { type: String }
  },
  { timestamps: true, }
);

const Bill = mongoose.model('Bill', BillSchema);
export default  Bill;