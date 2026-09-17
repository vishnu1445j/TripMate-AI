import express from 'express';
import Trip from '../models/Trip.js';
import ResearchPlan from '../models/ResearchPlan.js';
import { protect } from '../middleware/auth.js';
import { validateRouteParams } from '../middleware/routeValidator.js';

const router = express.Router();

// @route   GET /api/trips
// @desc    Get all trips for user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, count: trips.length, trips });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/trips/:id
// @desc    Get a single trip by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this trip' });
    }

    res.json({ success: true, trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/trips
// @desc    Create a new trip
// @access  Private
router.post('/', protect, validateRouteParams, async (req, res) => {
  try {
    const tripData = {
      ...req.body,
      user: req.user.id,
      from: req.body.origin || req.body.from,
      origin: req.body.origin || req.body.from,
      destination: req.body.destination,
    };
    const trip = await Trip.create(tripData);
    res.status(201).json({ success: true, trip });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/trips/:id
// @desc    Update a trip
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this trip' });
    }

    trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, trip });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/trips/:id
// @desc    Delete a trip and cascade associated research plan
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this trip' });
    }

    // Cascade delete any research plan attached specifically to this trip
    await ResearchPlan.deleteMany({ trip: req.params.id });

    await trip.deleteOne();
    res.json({ success: true, message: 'Trip deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/trips/:tripId/research
// @desc    Get the research plan associated with this trip
// @access  Private
router.get('/:tripId/research', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this trip' });
    }

    const plan = await ResearchPlan.findOne({ trip: req.params.tripId, user: req.user.id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'No research plan found for this trip' });
    }

    res.json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/trips/:tripId/research
// @desc    Save/update the research plan for this trip (strictly checking trip ownership)
// @access  Private
router.post('/:tripId/research', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify research on this trip' });
    }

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
    } = req.body;

    const plan = await ResearchPlan.findOneAndUpdate(
      { trip: req.params.tripId, user: req.user.id },
      {
        user: req.user.id,
        trip: req.params.tripId,
        from: from || trip.from,
        destination: destination || trip.destination,
        budget: parseFloat(budget) || trip.budget || 0,
        travelers: parseInt(travelers) || trip.travelers || 2,
        travelStyle: travelStyle || trip.travelStyle || 'Standard',
        startDate: startDate || trip.startDate,
        endDate: endDate || trip.endDate,
        interests: interests || [],
        researchData,
        selectedOptions: selectedOptions || {},
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ success: true, plan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

export default router;
