import bcrypt from 'bcryptjs';
import ChatMessage from '../models/ChatMessage.js';
import Expense from '../models/Expense.js';
import Trip from '../models/Trip.js';
import User from '../models/User.js';
import { AppError, conflict, unauthorized } from '../lib/errors.js';

const DUPLICATE_KEY = 11000;
// Compared against when the email is unknown, so both cases take the same time.
const dummyHash = bcrypt.hashSync('no-such-user', 10);

export async function registerUser(input) {
  try {
    return await User.create(input);
  } catch (error) {
    if (error.code === DUPLICATE_KEY) {
      const message = 'An account with this email already exists.';
      throw conflict(message, { email: message });
    }
    throw error;
  }
}

export async function checkLogin({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  const matches = await bcrypt.compare(password, user?.password ?? dummyHash);
  if (!user || !matches) throw unauthorized('Email or password is incorrect.');
  return user;
}

// 400, not 401: the session is fine, so the app must not sign the user out.
async function confirmPassword(userId, password, field) {
  const user = await User.findById(userId).select('+password');
  if (!(await user.matchPassword(password))) {
    const message = 'Password is incorrect.';
    throw new AppError(400, message, { [field]: message });
  }
  return user;
}

export async function updateProfile(user, changes) {
  user.set(changes);
  return user.save();
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await confirmPassword(userId, currentPassword, 'currentPassword');
  user.password = newPassword;
  user.tokenVersion += 1;
  return user.save();
}

export async function deleteAccount(userId, password) {
  const user = await confirmPassword(userId, password, 'password');
  await ChatMessage.deleteMany({ user: user._id });
  await Expense.deleteMany({ user: user._id });
  await Trip.deleteMany({ user: user._id });
  await user.deleteOne();
}
