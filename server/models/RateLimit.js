import mongoose from 'mongoose';

/** How often someone did something lately. MongoDB removes a row when its time is over. */
const rateLimitSchema = new mongoose.Schema({
  _id: String,
  hits: { type: Number, required: true },
  resetTime: { type: Date, required: true, expires: 0 },
});

export default mongoose.model('RateLimit', rateLimitSchema);
