import mongoose from 'mongoose';

const researchPlanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true,
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    default: null,
    index: true,
  },
  from: {
    type: String,
    required: true,
  },
  destination: {
    type: String,
    required: true,
  },
  budget: {
    type: Number,
    required: true,
  },
  travelers: {
    type: Number,
    default: 2,
  },
  travelStyle: {
    type: String,
    default: 'Standard',
  },
  startDate: String,
  endDate: String,
  interests: [String],
  researchData: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  selectedOptions: {
    transport: mongoose.Schema.Types.Mixed,
    hotel: mongoose.Schema.Types.Mixed,
    localTransport: mongoose.Schema.Types.Mixed,
    foodTier: String,
  },
}, {
  timestamps: true,
});

export default mongoose.model('ResearchPlan', researchPlanSchema);
