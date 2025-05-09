import mongoose from 'mongoose';

const customerDueHistorySchema = new mongoose.Schema({
  billNo: {
    type:mongoose.Schema.Types.ObjectId,
    ref: 'bills'
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
  },
  paidDue: {
    type: Number,
    required: true
  },
  lastPaymentDate: {
    type: Date,
    default: Date.now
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
  
}, {
  timestamps: true 
});

const DuePayment = mongoose.model('CustomerDueHistory', customerDueHistorySchema,'customer_due_history');

export default DuePayment;
