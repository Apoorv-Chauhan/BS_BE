import mongoose from 'mongoose';

const VendorDueHistorySchema = new mongoose.Schema({
  billNo: {
    type: String,
    ref: 'bills'
  },
  vendorId: {
    type: String,
    ref: 'Vendor',
  },
  paidDue: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'online'],
    required: true
  },
  pendingDue: {
    type: Number,
    required: true
  },
  date:{
    type: Date,
    default: Date.now
  }
  
}, {
  timestamps: true 
});

const vendorDue = mongoose.model('VendorDueHistory', VendorDueHistorySchema,'Vendor_due_history');

export default vendorDue;
