import mongoose from 'mongoose';
import { CATEGORIES, TRAVEL_STYLES, TRIP_STATUSES } from '../lib/constants.js';
import { schemaOptions } from './toJSON.js';

const estimates = Object.fromEntries(CATEGORIES.map((key) => [key, { type: Number, default: 0, min: 0 }]));

/** What was spent is not stored here. It is always added up from the expenses. */
const tripSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    startDate: { type: String, required: true }, // YYYY-MM-DD: a calendar day, with no time zone
    endDate: { type: String, required: true },
    travelers: { type: Number, default: 1, min: 1 },
    budget: { type: Number, required: true, min: 0 },
    travelStyle: { type: String, enum: TRAVEL_STYLES, default: 'Standard' },
    interests: { type: [String], default: [] },
    status: { type: String, enum: TRIP_STATUSES, default: 'upcoming' },
    image: { type: String, default: '' },
    estimates,
    plan: { type: mongoose.Schema.Types.Mixed, select: false },
  },
  { ...schemaOptions('user', 'plan'), minimize: false }
);

tripSchema.index({ user: 1, startDate: -1 });

export default mongoose.model('Trip', tripSchema);
