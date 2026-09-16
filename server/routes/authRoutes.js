import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'tripmate_super_secret_jwt_key_2026', {
    expiresIn: '30d'
  });
};

// Helper to format user response consistently
const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  homeCity: user.homeCity || 'Mumbai',
  travelStyle: user.travelStyle || 'Standard',
  preferredDiet: user.preferredDiet || 'All',
  currency: user.currency || 'INR',
  monthlyBudget: user.monthlyBudget || 50000,
  homeAirport: user.homeAirport || 'BOM',
  avatar: user.avatar || '',
  recentSearches: user.recentSearches || [],
  createdAt: user.createdAt,
});

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, homeCity, travelStyle, preferredDiet, currency, monthlyBudget } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      homeCity: homeCity || 'Mumbai',
      travelStyle: travelStyle || 'Standard',
      preferredDiet: preferredDiet || 'All',
      currency: currency || 'INR',
      monthlyBudget: monthlyBudget || 50000,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (req.body.name) user.name = req.body.name;
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (req.body.homeCity) user.homeCity = req.body.homeCity;
    if (req.body.travelStyle) user.travelStyle = req.body.travelStyle;
    if (req.body.preferredDiet) user.preferredDiet = req.body.preferredDiet;
    if (req.body.currency) user.currency = req.body.currency;
    if (req.body.monthlyBudget !== undefined) user.monthlyBudget = req.body.monthlyBudget;
    if (req.body.homeAirport) user.homeAirport = req.body.homeAirport;
    if (req.body.avatar !== undefined) user.avatar = req.body.avatar;

    const updatedUser = await user.save();

    res.json({
      success: true,
      user: formatUserResponse(updatedUser)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/recent-search
// @desc    Save user search history to profile
// @access  Private
router.post('/recent-search', protect, async (req, res) => {
  try {
    const { from, destination, travelers, budget } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.recentSearches.unshift({
      from,
      destination,
      travelers: Number(travelers) || 2,
      budget: Number(budget) || 20000,
      searchedAt: new Date()
    });

    // Keep last 10 searches
    if (user.recentSearches.length > 10) {
      user.recentSearches = user.recentSearches.slice(0, 10);
    }

    await user.save();
    res.json({ success: true, recentSearches: user.recentSearches });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
