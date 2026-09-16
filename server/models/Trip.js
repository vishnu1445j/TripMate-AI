import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  estimated: { type: Number, default: 0 },
  actual: { type: Number, default: 0 }
}, { _id: false });

const tripSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  from: {
    type: String,
    trim: true,
    default: '',
  },
  origin: {
    type: String,
    trim: true,
    default: '',
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true,
  },
  state: {
    type: String,
    default: '',
  },
  startDate: {
    type: String,
    required: [true, 'Start date is required'],
  },
  endDate: {
    type: String,
    required: [true, 'End date is required'],
  },
  travelers: {
    type: Number,
    default: 1,
    min: 1,
  },
  budget: {
    type: Number,
    required: [true, 'Budget is required'],
    default: 0,
  },
  estimatedCost: {
    type: Number,
    default: 0,
  },
  actualCost: {
    type: Number,
    default: 0,
  },
  travelStyle: {
    type: String,
    default: 'Standard',
  },
  status: {
    type: String,
    enum: ['upcoming', 'active', 'completed', 'cancelled'],
    default: 'upcoming',
  },
  image: {
    type: String,
    default: '',
  },
  categories: {
    transportation: { type: categorySchema, default: () => ({ estimated: 0, actual: 0 }) },
    accommodation: { type: categorySchema, default: () => ({ estimated: 0, actual: 0 }) },
    food: { type: categorySchema, default: () => ({ estimated: 0, actual: 0 }) },
    activities: { type: categorySchema, default: () => ({ estimated: 0, actual: 0 }) },
    shopping: { type: categorySchema, default: () => ({ estimated: 0, actual: 0 }) },
    miscellaneous: { type: categorySchema, default: () => ({ estimated: 0, actual: 0 }) },
    misc: { type: categorySchema, default: () => ({ estimated: 0, actual: 0 }) },
  },
  researchedPlan: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  }
}, {
  timestamps: true
});

export default mongoose.model('Trip', tripSchema);
