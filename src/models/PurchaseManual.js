import mongoose from 'mongoose';
const { Schema } = mongoose;

const PurchaseManualSchema = new Schema(
  {
    bill_no: { type: String, unique: true },
    company_id: { type: Schema.Types.ObjectId, ref: 'User' },
    vendor_id: { type: String, ref: 'Vendor' },
    items: [
      {
        p_name: { type: String },
        product_code: { type: String },
        qty: { type: Number },
        unitPrice: { type: Number },
        net: { type: Number },
        gst: { type: String },
        discountAmount: { type: Number },
        total: { type: Number }
      },
    ],
    totalItems:{type: Number},
    amount_in_words: { type: String },
    paidAmount: { type: Number },
    totalAmount: { type: Number },
    todayPaymentDue: { type: Number },
    totalPaymentDue: { type: Number },
    totalProfit: { type: Number, default: 0 },
    status:{type: Number},
    paytype:{type: String},
    vendorUserID:{type: String} 
  },
  { timestamps: true, }
);

const PurchaseManual = mongoose.model('PurchaseManual',PurchaseManualSchema);
export default  PurchaseManual;