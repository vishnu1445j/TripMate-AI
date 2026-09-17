// TODO: remove after 2026-10-15 - Legacy research endpoints
// New implementations should use /api/trips/:tripId/research for trip-scoped plans.

import express from 'express';
import mongoose from 'mongoose';
import ResearchPlan from '../models/ResearchPlan.js';
import { validateRouteParams } from '../middleware/routeValidator.js';
import { optionalAuth, protect } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/research/save
// @desc    Save an AI-researched travel plan (legacy)
// @access  Public / Optional Auth
router.post('/save', optionalAuth, validateRouteParams, async (req, res) => {
  try {
    const {
      from,
      destination,
      budget,
      travelers,
      travelStyle,
      startDate,
      endDate,
      interests,
      researchData,
      selectedOptions,
      tripId,
    } = req.body;

    if (!from || !destination || !researchData) {
      return res.status(400).json({
        success: false,
        message: 'Origin (from), destination, and researchData are required',
      });
    }

    const validTripId = tripId && mongoose.isValidObjectId(tripId) ? tripId : null;

    const plan = await ResearchPlan.create({
      user: req.user ? req.user._id : null,
      trip: validTripId,
      from,
      destination,
      budget: parseFloat(budget) || 0,
      travelers: parseInt(travelers) || 2,
      travelStyle: travelStyle || 'Standard',
      startDate,
      endDate,
      interests: interests || [],
      researchData,
      selectedOptions: selectedOptions || {},
    });

    res.status(201).json({ success: true, plan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   GET /api/research/latest
// @desc    Get the latest generated research plan (legacy)
// @access  Public / Optional Auth
router.get('/latest', optionalAuth, async (req, res) => {
  try {
    const query = req.user ? { user: req.user._id } : {};
    const latest = await ResearchPlan.findOne(query).sort({ createdAt: -1 });
    if (!latest) {
      return res.status(404).json({ success: false, message: 'No research plans found' });
    }
    res.json({ success: true, plan: latest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/research/my-plans
// @desc    Get all research plans saved by authenticated user
// @access  Private
router.get('/my-plans', protect, async (req, res) => {
  try {
    const plans = await ResearchPlan.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: plans.length, plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
