import mongoose from "mongoose";

const BillSchema = new mongoose.Schema({
    bill_no: { type: String, unique: true, required: true, index: true }, 
    bill_date: { type: Date, default: Date.now },
    company_logo: { type: String },
    company_name: { type: String, required: true },
    company_address: { type: String },
    company_gst: { type: String },


    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    customer_name: { type: String, required: true },
    customer_phno: { type: String },
    customer_email: { type: String },
    customer_address: { type: String, required: true },
    customer_gstno: { type: String },

    // Bill Line Items
    items: [
      {
        sno: { type: Number }, 
        p_name: { type: String, required: true },
        product_code: { type: String, required: true },
        qty: { type: Number, required: true },
        discount: { type: Number, default: 0 },
        unitPrice: { type: Number, required: true },
        gst: { type: Number, required: true },
        cgst: { type: Number, required: true },
        sgst: { type: Number, required: true },
        net: { type: Number, required: true },
        total: { type: Number, required: true },

        // References to other collections
        brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
        category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
        unit: { type: mongoose.Schema.Types.ObjectId, ref: 'Unit' },
      }
    ],

    grand_total: { type: Number, required: true },
    amount_in_words: { type: String, required: true },
    total_profit: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

export const Bill = mongoose.model("Bill", BillSchema);