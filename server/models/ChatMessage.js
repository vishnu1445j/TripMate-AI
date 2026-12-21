import mongoose from 'mongoose';
import { schemaOptions } from './toJSON.js';

const chatMessageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true },
  },
  schemaOptions('user', 'trip')
);

chatMessageSchema.index({ user: 1, trip: 1, _id: 1 });

export default mongoose.model('ChatMessage', chatMessageSchema);
