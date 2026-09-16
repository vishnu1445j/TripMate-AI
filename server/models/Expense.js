import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    default: null,
  },
  tripName: {
    type: String,
    default: '',
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Transportation', 'Accommodation', 'Food', 'Activities', 'Shopping', 'Misc'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: 0,
  },
  date: {
    type: String,
    required: [true, 'Date is required'],
  },
  note: {
    type: String,
    default: '',
    trim: true,
  },
  paymentMethod: {
    type: String,
    enum: ['Credit Card', 'Debit Card', 'UPI / GPay', 'Cash'],
    default: 'UPI / GPay',
  }
}, {
  timestamps: true
});

export default mongoose.model('Expense', expenseSchema);
