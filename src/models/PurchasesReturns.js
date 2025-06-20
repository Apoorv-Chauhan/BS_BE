import mongoose from 'mongoose';
const { Schema } = mongoose;

const PurchasesReturnSchema = new Schema(
  {
    bill_no: { type: String},
    company_id: { type: Schema.Types.ObjectId, ref: 'User' },
    vendor_id: { type: Schema.Types.ObjectId, ref: 'Customer' },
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
    status:{type: Number},
    reason:{ type: String},
    paytype:{type:String},
    vendorUserID:{type:String}
  },
  { timestamps: true, }
);

const PurchasesReturn = mongoose.model('PurchasesReturn',PurchasesReturnSchema);
export default  PurchasesReturn;