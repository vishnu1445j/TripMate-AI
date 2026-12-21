import mongoose from 'mongoose';
import { CATEGORIES, PAYMENT_METHODS } from '../lib/constants.js';
import { schemaOptions } from './toJSON.js';

const options = schemaOptions('user');
const baseTransform = options.toJSON.transform;
options.toJSON.transform = (doc, ret) => {
  baseTransform(doc, ret);
  ret.tripId = ret.trip ? String(ret.trip) : null;
  delete ret.trip;
  return ret;
};

const expenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', default: null },
    description: { type: String, required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: String, required: true }, // YYYY-MM-DD
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: 'upi' },
  },
  options
);

expenseSchema.index({ user: 1, trip: 1, date: -1 });

export default mongoose.model('Expense', expenseSchema);
