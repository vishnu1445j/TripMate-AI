import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false,
  },
  currency: {
    type: String,
    default: 'INR',
  },
  phone: {
    type: String,
    default: '',
    trim: true,
  },
  homeCity: {
    type: String,
    default: 'Mumbai',
    trim: true,
  },
  travelStyle: {
    type: String,
    enum: ['Budget', 'Standard', 'Premium'],
    default: 'Standard',
  },
  preferredDiet: {
    type: String,
    default: 'All',
  },
  monthlyBudget: {
    type: Number,
    default: 50000,
  },
  homeAirport: {
    type: String,
    default: 'BOM',
  },
  avatar: {
    type: String,
    default: '',
  },
  recentSearches: [
    {
      from: String,
      destination: String,
      travelers: Number,
      budget: Number,
      searchedAt: { type: Date, default: Date.now }
    }
  ]
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
