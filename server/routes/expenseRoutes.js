import express from 'express';
import Expense from '../models/Expense.js';
import Trip from '../models/Trip.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/expenses
// @desc    Get all expenses for user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const filter = { user: req.user.id };
    if (req.query.tripId) {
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
    const expenseData = {
      ...req.body,
      user: req.user.id,
      amount: parseFloat(req.body.amount) || 0,
    };

    const expense = await Expense.create(expenseData);

    // If attached to a valid trip, recalculate actualCost and category actual
    if (expense.trip) {
      const trip = await Trip.findById(expense.trip);
      if (trip && trip.user.toString() === req.user.id) {
        trip.actualCost = (trip.actualCost || 0) + expense.amount;
        const catKey = expense.category?.toLowerCase();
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

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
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
        const catKey = expense.category?.toLowerCase();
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
