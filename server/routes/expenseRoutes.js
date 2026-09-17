import express from 'express';
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import Trip from '../models/Trip.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Boundary normalization helpers: retain strict database enums while accepting canonical user inputs
const VALID_CATEGORIES = ['Transportation', 'Accommodation', 'Food', 'Activities', 'Shopping', 'Misc'];
const VALID_PAYMENT_METHODS = ['Credit Card', 'Debit Card', 'UPI / GPay', 'Cash'];

function normalizeCategory(val) {
  if (!val) return null;
  const s = String(val).trim().toLowerCase();
  if (s === 'transportation' || s === 'transport' || s === 'transit') return 'Transportation';
  if (s === 'accommodation' || s === 'stay' || s === 'hotel') return 'Accommodation';
  if (s === 'food' || s === 'dining' || s === 'restaurant') return 'Food';
  if (s === 'activities' || s === 'activity' || s === 'sightseeing') return 'Activities';
  if (s === 'shopping') return 'Shopping';
  if (s === 'misc' || s === 'miscellaneous') return 'Misc';
  return null;
}

function normalizePaymentMethod(val) {
  if (!val) return 'UPI / GPay';
  const s = String(val).trim().toLowerCase();
  if (s === 'upi / gpay' || s === 'upi' || s === 'gpay') return 'UPI / GPay';
  if (s === 'credit card' || s === 'credit') return 'Credit Card';
  if (s === 'debit card' || s === 'debit') return 'Debit Card';
  if (s === 'cash') return 'Cash';
  // Do not guess on ambiguous strings like 'card'
  return null;
}

// @route   GET /api/expenses
// @desc    Get all expenses for user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const filter = { user: req.user.id };
    if (req.query.tripId && mongoose.isValidObjectId(req.query.tripId)) {
      filter.trip = req.query.tripId;
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    res.json({ success: true, count: expenses.length, expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/expenses
// @desc    Add a new expense
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const normalizedCategory = normalizeCategory(req.body.category);
    if (!normalizedCategory) {
      return res.status(400).json({
        success: false,
        message: `Invalid category '${req.body.category}'. Allowed: ${VALID_CATEGORIES.join(', ')}`,
      });
    }

    const normalizedPaymentMethod = normalizePaymentMethod(req.body.paymentMethod);
    if (!normalizedPaymentMethod) {
      return res.status(400).json({
        success: false,
        message: `Invalid payment method '${req.body.paymentMethod}'. Specify 'Credit Card', 'Debit Card', 'UPI / GPay', or 'Cash'`,
      });
    }

    const tripId = req.body.tripId || req.body.trip;
    const validTripId = mongoose.isValidObjectId(tripId) ? tripId : null;

    const expenseData = {
      ...req.body,
      user: req.user.id,
      trip: validTripId,
      category: normalizedCategory,
      paymentMethod: normalizedPaymentMethod,
      amount: parseFloat(req.body.amount) || 0,
    };

    const expense = await Expense.create(expenseData);

    // If attached to a valid trip, recalculate actualCost and category actual
    if (expense.trip) {
      const trip = await Trip.findById(expense.trip);
      if (trip && trip.user.toString() === req.user.id) {
        trip.actualCost = (trip.actualCost || 0) + expense.amount;
        const catKey = expense.category.toLowerCase();
        if (trip.categories && trip.categories[catKey]) {
          trip.categories[catKey].actual = (trip.categories[catKey].actual || 0) + expense.amount;
        }
        await trip.save();
      }
    }

    res.status(201).json({ success: true, expense });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update an expense and adjust trip actual costs
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this expense' });
    }

    const oldAmount = expense.amount;
    const oldCat = expense.category.toLowerCase();

    if (req.body.category !== undefined) {
      const normalizedCategory = normalizeCategory(req.body.category);
      if (!normalizedCategory) {
        return res.status(400).json({
          success: false,
          message: `Invalid category '${req.body.category}'. Allowed: ${VALID_CATEGORIES.join(', ')}`,
        });
      }
      expense.category = normalizedCategory;
    }

    if (req.body.paymentMethod !== undefined) {
      const normalizedPaymentMethod = normalizePaymentMethod(req.body.paymentMethod);
      if (!normalizedPaymentMethod) {
        return res.status(400).json({
          success: false,
          message: `Invalid payment method '${req.body.paymentMethod}'. Specify 'Credit Card', 'Debit Card', 'UPI / GPay', or 'Cash'`,
        });
      }
      expense.paymentMethod = normalizedPaymentMethod;
    }

    if (req.body.amount !== undefined) {
      expense.amount = parseFloat(req.body.amount) || 0;
    }
    if (req.body.date !== undefined) expense.date = req.body.date;
    if (req.body.note !== undefined) expense.note = req.body.note;
    if (req.body.tripName !== undefined) expense.tripName = req.body.tripName;

    await expense.save();

    // Adjust trip actual costs if attached
    if (expense.trip) {
      const trip = await Trip.findById(expense.trip);
      if (trip && trip.user.toString() === req.user.id) {
        const delta = expense.amount - oldAmount;
        trip.actualCost = Math.max(0, (trip.actualCost || 0) + delta);

        const newCat = expense.category.toLowerCase();
        if (oldCat === newCat) {
          if (trip.categories && trip.categories[newCat]) {
            trip.categories[newCat].actual = Math.max(0, (trip.categories[newCat].actual || 0) + delta);
          }
        } else {
          if (trip.categories && trip.categories[oldCat]) {
            trip.categories[oldCat].actual = Math.max(0, (trip.categories[oldCat].actual || 0) - oldAmount);
          }
          if (trip.categories && trip.categories[newCat]) {
            trip.categories[newCat].actual = (trip.categories[newCat].actual || 0) + expense.amount;
          }
        }
        await trip.save();
      }
    }

    res.json({ success: true, expense });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense and adjust trip actual costs
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this expense' });
    }

    // Adjust trip if attached
    if (expense.trip) {
      const trip = await Trip.findById(expense.trip);
      if (trip && trip.user.toString() === req.user.id) {
        trip.actualCost = Math.max(0, (trip.actualCost || 0) - expense.amount);
        const catKey = expense.category.toLowerCase();
        if (trip.categories && trip.categories[catKey]) {
          trip.categories[catKey].actual = Math.max(0, (trip.categories[catKey].actual || 0) - expense.amount);
        }
        await trip.save();
      }
    }

    await expense.deleteOne();
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
