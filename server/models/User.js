import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { TRAVEL_STYLES } from '../lib/constants.js';
import { schemaOptions } from './toJSON.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    tokenVersion: { type: Number, default: 0 },
    phone: { type: String, default: '' },
    homeCity: { type: String, default: '' },
    travelStyle: { type: String, enum: TRAVEL_STYLES, default: 'Standard' },
  },
  schemaOptions('password', 'tokenVersion')
);

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('User', userSchema);
