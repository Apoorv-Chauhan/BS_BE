import mongoose from 'mongoose';


const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  email: { type: String, required: false },
  city: { type: String, required: false },
  gstNo: { type: String, required: false, default: 'Not Available' }, 
  address: { type: String, required: false },
  createdBy: { type: String, required: true },
  //userUuid: { type: String, required: true, unique: true } 
}, { timestamps: true });


const Customer = mongoose.model('Customer', customerSchema);

export default Customer;