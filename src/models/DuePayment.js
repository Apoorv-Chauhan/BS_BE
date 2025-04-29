import mongoose from 'mongoose';

const customerDueHistorySchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer', 
    required: true
  },
  totalDue: {
    type: Number,
    required: true
  },
  paidDue: {
    type: Number,
    required: true
  },
  pendingDue: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'credit_card', 'bank_transfer', 'mobile_payment'],
    required: true
  },
  lastPaymentDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['paid', 'unpaid', 'partial'],
    default: 'unpaid'
  }
}, {
  timestamps: true 
});

const DuePayment = mongoose.model('CustomerDueHistory', customerDueHistorySchema,'customer_due_history');

export default DuePayment;
