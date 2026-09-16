// ============================================
// TripMate AI - Application Context
// ============================================

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { generateTripResearch, calculateFullBudget, DEFAULT_SEARCH_PARAMS, cleanCityName } from '../services/travelResearchEngine';
import {
  registerWithEmail,
  loginWithEmail,
  loginWithGoogle,
  logoutUser,
  subscribeToAuth,
  cloudSaveTrip,
  cloudFetchTrips,
  cloudDeleteTrip,
  cloudSaveExpense,
  cloudFetchExpenses,
  cloudDeleteExpense,
  cloudSaveResearch,
  cloudFetchResearch,
  isLiveFirebaseConfig
} from '../services/firebase';
import {
  authAPI,
  tripsAPI,
  expensesAPI,
  researchAPI,
  checkBackendHealth
} from '../services/api';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

// ---- Initial Sample Data ----
const SAMPLE_USER = {
  id: 'u1',
  name: 'Arjun Sharma',
  email: 'arjun@example.com',
  avatar: null,
  currency: '₹',
  travelStyle: 'Standard',
  memberSince: '2024-01-15',
};

const SAMPLE_TRIPS = [
  {
    id: 't1',
    from: 'Mumbai',
    destination: 'Bhavnagar',
    state: 'Gujarat, India',
    startDate: '2026-09-20',
    endDate: '2026-09-22',
    travelers: 2,
    budget: 20000,
    estimatedCost: 18500,
    actualCost: 16800,
    travelStyle: 'Standard',
    status: 'completed',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80',
    categories: {
      transportation: { estimated: 5500, actual: 5200 },
      accommodation: { estimated: 6000, actual: 5600 },
      food: { estimated: 4000, actual: 3800 },
      activities: { estimated: 1500, actual: 1200 },
      shopping: { estimated: 1500, actual: 1000 },
      miscellaneous: { estimated: 500, actual: 200 },
    }
  },
  {
    id: 't2',
    from: 'Bhavnagar',
    destination: 'Mumbai',
    state: 'Maharashtra, India',
    startDate: '2026-10-15',
    endDate: '2026-10-18',
    travelers: 2,
    budget: 25000,
    estimatedCost: 24000,
    actualCost: 12000,
    travelStyle: 'Standard',
    status: 'active',
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80',
    categories: {
      transportation: { estimated: 6000, actual: 4800 },
      accommodation: { estimated: 9000, actual: 7200 },
      food: { estimated: 5000, actual: 0 },
      activities: { estimated: 2500, actual: 0 },
      shopping: { estimated: 1500, actual: 0 },
      miscellaneous: { estimated: 1000, actual: 0 },
    }
  },
];

const SAMPLE_EXPENSES = [
  { id: 'e1', tripId: 't2', category: 'Transportation', amount: 2300, description: 'Train Superfast 12972 BVC-BDTS 3AC', date: '2026-10-15', paymentMethod: 'UPI' },
  { id: 'e2', tripId: 't2', category: 'Accommodation', amount: 7200, description: 'Residency Hotel South Mumbai (2 nights)', date: '2026-10-16', paymentMethod: 'Card' },
  { id: 'e3', tripId: 't2', category: 'Transportation', amount: 2500, description: 'Local AC Cab Booking', date: '2026-10-16', paymentMethod: 'UPI' },
];

const DESTINATIONS = [
  { id: 'd1', name: 'Bhavnagar', country: 'India', estimatedCost: 16000, duration: '3 Days', category: 'Heritage', rating: 4.8, description: 'Hilltop marble temples, royal palace heritage, Victoria Park bird sanctuary, and authentic Kathiyawadi cuisine.', bestTime: 'Oct – Mar', dailyCost: 2800, activities: ['Takhteshwar Temple', 'Victoria Park', 'Gaurishankar Lake', 'Nilambag Palace', 'Barton Library'], tips: ['Try authentic Bhavnagari Gathiya at Jani', 'Visit Takhteshwar Temple during sunset', 'Take the Ro-Pax ferry to connect from Surat'], image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80' },
  { id: 'd2', name: 'Mumbai', country: 'India', estimatedCost: 22000, duration: '4 Days', category: 'Metropolis', rating: 4.9, description: 'The City of Dreams — Victorian Gothic heritage, Queen\'s Necklace Marine Drive, buzzing art districts, and iconic street food.', bestTime: 'Nov – Feb', dailyCost: 4200, activities: ['Gateway of India', 'Marine Drive Sunset', 'CSMT UNESCO Station', 'Colaba Causeway', 'Bandra Promenades'], tips: ['Use local trains outside peak hours', 'Catch the sunset at Marine Drive', 'Try authentic Vada Pav and coastal seafood'], image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80' },
  { id: 'd3', name: 'Goa', country: 'India', estimatedCost: 18000, duration: '4 Days', category: 'Beach', rating: 4.8, description: 'Sun-kissed beaches, vibrant coastal shacks, Latin quarter villas, and Portuguese heritage.', bestTime: 'Nov – Mar', dailyCost: 3500, activities: ['Beach hopping', 'Water sports', 'Old Goa churches', 'Chapora Fort', 'Seafood dining'], tips: ['Rent a scooter for local transit', 'Visit North Goa for energy, South Goa for peace'], image: 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=600&q=80' },
  { id: 'd4', name: 'Jaipur', country: 'India', estimatedCost: 15000, duration: '4 Days', category: 'Cultural', rating: 4.7, description: 'The Pink City — majestic Amer Fort, Hawa Mahal, colorful bazaars, and royal Rajasthani dining.', bestTime: 'Oct – Mar', dailyCost: 3200, activities: ['Amer Fort', 'City Palace', 'Hawa Mahal', 'Nahargarh Sunset', 'Johari Bazaar'], tips: ['Bargain at local bazaars', 'Try Dal Baati Churma and Pyaaz Kachori'], image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=600&q=80' },
];

const MONTHLY_SPENDING = [
  { month: 'Apr', amount: 5200 },
  { month: 'May', amount: 16800 },
  { month: 'Jun', amount: 4200 },
  { month: 'Jul', amount: 8900 },
  { month: 'Aug', amount: 14500 },
  { month: 'Sep', amount: 18500 },
];

// ---- Provider ----
export function AppProvider({ children }) {
  const [user, setUser] = useState(SAMPLE_USER);
  const [trips, setTrips] = useState(SAMPLE_TRIPS);
  const [expenses, setExpenses] = useState(SAMPLE_EXPENSES);
  const [destinations] = useState(DESTINATIONS);
  const [monthlySpending] = useState(MONTHLY_SPENDING);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('tripmate_theme') || 'dark';
  });
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ online: false, database: 'disconnected' });

  // Probe Node.js + MongoDB Backend health on mount & load initial data
  useEffect(() => {
    checkBackendHealth().then(async status => {
      setBackendStatus(status);
      if (status.online) {
        console.log('[TripMate AI] Node.js Express + MongoDB Backend is online! 🍃', status);

        const token = localStorage.getItem('tripmate_jwt_token');
        if (token) {
          try {
            const me = await authAPI.getMe();
            if (me && me.user) {
              setUser(prev => ({ ...prev, ...me.user }));
              setIsLoggedIn(true);

              // Load trips and expenses directly from MongoDB!
              const [dbTrips, dbExpenses, latestResearch] = await Promise.all([
                tripsAPI.getTrips().catch(() => null),
                expensesAPI.getExpenses().catch(() => null),
                researchAPI.getLatestPlan().catch(() => null)
              ]);

              if (dbTrips && dbTrips.trips && dbTrips.trips.length > 0) {
                setTrips(dbTrips.trips);
              }
              if (dbExpenses && dbExpenses.expenses && dbExpenses.expenses.length > 0) {
                setExpenses(dbExpenses.expenses);
              }
              if (latestResearch && latestResearch.plan && latestResearch.plan.researchData) {
                const lp = latestResearch.plan;
                setResearchParams({
                  from: lp.from,
                  destination: lp.destination,
                  startDate: lp.startDate,
                  endDate: lp.endDate,
                  travelers: lp.travelers,
                  budget: lp.budget,
                  style: lp.travelStyle,
                  interests: lp.interests
                });
                setResearchData(lp.researchData);
              }
            }
          } catch (e) {
            console.warn('[TripMate Auth Note] Stored token expired or invalid:', e.message);
          }
        }
      }
    });
  }, []);

  // Sync theme with DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('tripmate_theme', theme);
  }, [theme]);

  // Toast System
  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4200);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }, []);

  // Expense CRUD with Cloud & MongoDB Persistence
  const addExpense = useCallback((expense) => {
    const newExp = {
      ...expense,
      id: expense.id || `e${Date.now()}`,
      date: expense.date || new Date().toISOString().split('T')[0]
    };
    setExpenses(prev => [newExp, ...prev]);

    const uid = user?.uid || user?.id;
    cloudSaveExpense(uid, newExp);
    expensesAPI.createExpense(newExp).catch(() => {});
    return newExp;
  }, [user]);

  const updateExpense = useCallback((id, data) => {
    setExpenses(prev => {
      const updated = prev.map(e => e.id === id ? { ...e, ...data } : e);
      const target = updated.find(e => e.id === id);
      if (target) {
        const uid = user?.uid || user?.id;
        cloudSaveExpense(uid, target);
      }
      return updated;
    });
    showToast('Expense updated!', 'success');
  }, [user, showToast]);

  const deleteExpense = useCallback((id) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    const uid = user?.uid || user?.id;
    cloudDeleteExpense(uid, id);
    expensesAPI.deleteExpense(id).catch(() => {});
    showToast('Expense deleted.', 'warning');
  }, [user, showToast]);

  // Trip CRUD with Cloud & MongoDB Persistence
  const addTrip = useCallback((trip) => {
    const newTrip = {
      ...trip,
      id: trip.id || `t${Date.now()}`,
      status: trip.status || 'upcoming',
      from: cleanCityName(trip.from || trip.origin || 'Mumbai'),
      destination: cleanCityName(trip.destination || 'Bhavnagar'),
      origin: cleanCityName(trip.from || trip.origin || 'Mumbai')
    };
    setTrips(prev => [newTrip, ...prev]);

    const uid = user?.uid || user?.id;
    cloudSaveTrip(uid, newTrip);
    tripsAPI.createTrip(newTrip).catch(() => {});
    return newTrip;
  }, [user]);

  const updateTrip = useCallback((id, data) => {
    setTrips(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, ...data } : t);
      const target = updated.find(t => t.id === id);
      if (target) {
        const uid = user?.uid || user?.id;
        cloudSaveTrip(uid, target);
        tripsAPI.updateTrip(id, target).catch(() => {});
      }
      return updated;
    });
    showToast('Trip updated!', 'success');
  }, [user, showToast]);

  const deleteTrip = useCallback((id) => {
    setTrips(prev => prev.filter(t => t.id !== id));
    const uid = user?.uid || user?.id;
    cloudDeleteTrip(uid, id);
    tripsAPI.deleteTrip(id).catch(() => {});
    showToast('Trip deleted.', 'warning');
  }, [user, showToast]);

  // Auth Methods (Prioritizes MongoDB with resilient local sync)
  const register = useCallback(async ({ name, email, password }) => {
    try {
      const res = await authAPI.register({ name, email, password });
      if (res && res.user) {
        setUser(prev => ({ ...prev, ...res.user }));
        setIsLoggedIn(true);
        showToast(`Account created! Welcome, ${res.user.name || 'Traveler'}! 🚀`, 'success');
        registerWithEmail(name, email, password).catch(() => {});
        return { success: true };
      }
    } catch (err) {
      console.warn('MongoDB register fallback:', err.message);
    }

    const result = await registerWithEmail(name, email, password);
    if (result.error) {
      showToast(result.error, 'error');
      return { success: false, error: result.error };
    }
    setUser(prev => ({ ...prev, ...result.user }));
    setIsLoggedIn(true);
    showToast(`Account created! Welcome, ${result.user.name || 'Traveler'}! 🚀`, 'success');
    return { success: true };
  }, [showToast]);

  const login = useCallback(async (credentials) => {
    const { email, password, name } = credentials;
    if (password) {
      try {
        const res = await authAPI.login({ email, password });
        if (res && res.user) {
          setUser(prev => ({ ...prev, ...res.user }));
          setIsLoggedIn(true);
          showToast(`Welcome back, ${res.user.name || 'Traveler'}! 👋`, 'success');

          // Load user's live trips & expenses from MongoDB
          try {
            const [dbTrips, dbExpenses] = await Promise.all([
              tripsAPI.getTrips().catch(() => null),
              expensesAPI.getExpenses().catch(() => null)
            ]);
            if (dbTrips?.trips?.length > 0) setTrips(dbTrips.trips);
            if (dbExpenses?.expenses?.length > 0) setExpenses(dbExpenses.expenses);
          } catch (e) {
            console.warn('Data fetch note:', e);
          }
          return { success: true };
        }
      } catch (err) {
        console.warn('MongoDB login fallback:', err.message);
      }

      const result = await loginWithEmail(email, password);
      if (result.error) {
        showToast(result.error, 'error');
        return { success: false, error: result.error };
      }
      setUser(prev => ({ ...prev, ...result.user }));
      setIsLoggedIn(true);
      showToast(`Welcome back, ${result.user.name || 'Traveler'}! 👋`, 'success');
      return { success: true };
    }

    setUser(prev => ({ ...prev, email: email || prev.email, name: name || prev.name }));
    setIsLoggedIn(true);
    showToast(`Welcome back, ${name || 'Traveler'}! 👋`, 'success');
    return { success: true };
  }, [showToast]);

  const loginGoogle = useCallback(async () => {
    const result = await loginWithGoogle();
    if (result.error) {
      showToast(result.error, 'error');
      return { success: false, error: result.error };
    }
    setUser(prev => ({ ...prev, ...result.user }));
    setIsLoggedIn(true);
    showToast(`Signed in with Google! Welcome, ${result.user.name}! ✨`, 'success');
    return { success: true };
  }, [showToast]);

  const updateUser = useCallback((data) => {
    setUser(prev => ({ ...prev, ...data }));
    authAPI.updateProfile(data).catch(() => {});
    showToast('Profile updated!', 'success');
  }, [showToast]);

  const logout = useCallback(async () => {
    authAPI.logout();
    await logoutUser();
    setIsLoggedIn(false);
    showToast('Logged out successfully.', 'info');
  }, [showToast]);

  // ---- AI Travel Research & Customer Choices State ----
  const [researchParams, setResearchParams] = useState(DEFAULT_SEARCH_PARAMS);
  const [researchData, setResearchData] = useState(() => generateTripResearch(DEFAULT_SEARCH_PARAMS));

  const [selectedTransport, setSelectedTransport] = useState(() => researchData.defaults.transport);
  const [selectedHotel, setSelectedHotel] = useState(() => researchData.defaults.hotel);
  const [selectedLocalTransport, setSelectedLocalTransport] = useState(() => researchData.defaults.localTransport);
  const [selectedFoodTier, setSelectedFoodTier] = useState(() => researchData.defaults.style);
  const [selectedAttractions, setSelectedAttractions] = useState(() =>
    researchData.attractions.filter(a => a.aiRecommended).map(a => a.id)
  );
  const [customItinerary, setCustomItinerary] = useState(() => researchData.itineraryDays);

  // Live Budget recalculation based on customer's exact choices
  const budgetCalculations = useMemo(() => {
    if (!researchData) return null;
    const foodPlan = researchData.foodPlanner[selectedFoodTier] || researchData.foodPlanner.Standard;
    const selectedAtts = researchData.attractions.filter(a => selectedAttractions.includes(a.id));
    const activitiesCost = selectedAtts.reduce((sum, a) => sum + (Number(a.entryFee) || 0) * (Number(researchParams.travelers) || 2), 0) + (selectedFoodTier === 'Budget' ? 500 : selectedFoodTier === 'Premium' ? 2500 : 1200);
    const shoppingBudget = selectedFoodTier === 'Budget' ? 800 : selectedFoodTier === 'Premium' ? 3500 : 1800;

    return calculateFullBudget({
      transport: selectedTransport,
      hotel: selectedHotel,
      localTransport: selectedLocalTransport,
      foodTotal: foodPlan.dailyPerPerson * (Number(researchParams.durationDays) || 2) * (Number(researchParams.travelers) || 2),
      activitiesCost,
      shoppingCost: shoppingBudget,
      travelers: Number(researchParams.travelers) || 2,
      days: Number(researchParams.durationDays) || 2,
      nights: Math.max(1, (Number(researchParams.durationDays) || 2) - 1),
      targetBudget: Number(researchParams.budget) || 20000
    });
  }, [researchData, selectedTransport, selectedHotel, selectedLocalTransport, selectedFoodTier, selectedAttractions, researchParams]);

  // Execute fresh research strictly respecting authoritative origin and destination
  const runNewTripResearch = useCallback((params) => {
    const from = cleanCityName(params.from || params.origin);
    const destination = cleanCityName(params.destination || params.to);

    const authoritativeParams = {
      ...params,
      from,
      origin: from,
      destination,
      to: destination
    };

    const fresh = generateTripResearch(authoritativeParams);
    setResearchParams(authoritativeParams);
    setResearchData(fresh);
    setSelectedTransport(fresh.defaults.transport);
    setSelectedHotel(fresh.defaults.hotel);
    setSelectedLocalTransport(fresh.defaults.localTransport);
    setSelectedFoodTier(params.style || fresh.defaults.style);
    setSelectedAttractions(fresh.attractions.filter(a => a.aiRecommended).map(a => a.id));
    setCustomItinerary(fresh.itineraryDays);

    showToast(`AI Trip Research generated: ${from} ➔ ${destination}! ✨`, 'success');
    return fresh;
  }, [showToast]);

  // Customer Choice Setters
  const chooseTransport = useCallback((opt) => {
    setSelectedTransport(opt);
    showToast(`Selected transport: ${opt.type} (${opt.provider})`, 'info');
  }, [showToast]);

  const chooseHotel = useCallback((hotel) => {
    setSelectedHotel(hotel);
    showToast(`Selected stay: ${hotel.name} (${hotel.area})`, 'info');
  }, [showToast]);

  const chooseLocalTransport = useCallback((loc) => {
    setSelectedLocalTransport(loc);
    showToast(`Selected local transit: ${loc.type}`, 'info');
  }, [showToast]);

  const chooseFoodTier = useCallback((tier) => {
    setSelectedFoodTier(tier);
    showToast(`Updated dining preference to ${tier}`, 'info');
  }, [showToast]);

  const toggleAttraction = useCallback((attId) => {
    setSelectedAttractions(prev =>
      prev.includes(attId) ? prev.filter(id => id !== attId) : [...prev, attId]
    );
  }, []);

  // Save the customized research as an active Trip in MongoDB and start tracking!
  const saveResearchAsTrip = useCallback(() => {
    if (!researchData || !budgetCalculations) return;

    const from = cleanCityName(researchParams.from || 'Mumbai');
    const destination = cleanCityName(researchParams.destination || 'Bhavnagar');

    const createdTrip = addTrip({
      from,
      origin: from,
      destination,
      state: `${destination}, India`,
      startDate: researchParams.startDate,
      endDate: researchParams.endDate,
      travelers: Number(researchParams.travelers) || 2,
      budget: Number(researchParams.budget) || 20000,
      estimatedCost: budgetCalculations.recommendedTotal,
      actualCost: 0,
      travelStyle: selectedFoodTier,
      status: 'active',
      image: selectedHotel?.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
      categories: {
        transportation: { estimated: budgetCalculations.categories.transportation, actual: 0 },
        accommodation: { estimated: budgetCalculations.categories.accommodation, actual: 0 },
        food: { estimated: budgetCalculations.categories.food, actual: 0 },
        activities: { estimated: budgetCalculations.categories.activities, actual: 0 },
        shopping: { estimated: budgetCalculations.categories.shopping, actual: 0 },
        miscellaneous: { estimated: budgetCalculations.categories.miscellaneous + budgetCalculations.categories.emergencyBuffer, actual: 0 }
      },
      researchedPlan: {
        from,
        destination,
        selectedTransport,
        selectedHotel,
        selectedLocalTransport,
        selectedFoodTier,
        selectedAttractions,
        itinerary: customItinerary
      }
    });

    // Seed initial transport commitment into expenses
    addExpense({
      tripId: createdTrip.id,
      category: 'Transportation',
      amount: selectedTransport?.totalPrice || 2500,
      description: `${selectedTransport?.type || 'Transit'}: ${selectedTransport?.provider || 'Booking'} (${from} ➔ ${destination})`,
      date: researchParams.startDate,
      paymentMethod: 'UPI'
    });

    // Persist full research data payload to MongoDB
    researchAPI.savePlan({
      from,
      origin: from,
      destination,
      to: destination,
      budget: researchParams.budget,
      travelers: researchParams.travelers,
      travelStyle: selectedFoodTier,
      startDate: researchParams.startDate,
      endDate: researchParams.endDate,
      interests: researchParams.interests,
      researchData,
      selectedOptions: {
        transport: selectedTransport,
        hotel: selectedHotel,
        localTransport: selectedLocalTransport,
        foodTier: selectedFoodTier,
      }
    }).catch(e => console.warn('[MongoDB Save Note]:', e.message));

    showToast(`🎉 Trip from ${from} to ${destination} saved to MongoDB! Tracking active.`, 'success');
    return createdTrip;
  }, [researchData, budgetCalculations, researchParams, selectedTransport, selectedHotel, selectedLocalTransport, selectedFoodTier, selectedAttractions, customItinerary, addTrip, addExpense, showToast]);

  // Dynamic AI Advisor instruction applier (Zero hallucinated locations)
  const applyAiAdvice = useCallback((instruction) => {
    const text = instruction.toLowerCase();
    const dest = cleanCityName(researchParams.destination) || 'Destination';
    const fromCity = cleanCityName(researchParams.from) || 'Origin';
    let reply = '';

    if (text.includes('hotel') && (text.includes('cheaper') || text.includes('budget') || text.includes('reduce'))) {
      const cheapHotel = researchData.hotelOptions.find(h => h.category === 'Budget') || researchData.hotelOptions[0];
      setSelectedHotel(cheapHotel);
      reply = `🏨 Switched your accommodation in **${dest}** to **${cheapHotel.name}** in ${cheapHotel.area} (₹${cheapHotel.pricePerNight}/night). This saves ₹${Math.abs((selectedHotel?.pricePerNight || 2800) - cheapHotel.pricePerNight)} per night!`;
    } else if (text.includes('cut cost') || text.includes('reduce budget') || text.includes('frugal') || text.includes('budget')) {
      const trainOpt = researchData.transportOptions.find(t => t.category === 'train') || researchData.transportOptions[1];
      const cheapHotel = researchData.hotelOptions.find(h => h.category === 'Budget') || researchData.hotelOptions[0];
      const localTrans = researchData.localTransportOptions[0];
      setSelectedTransport(trainOpt);
      setSelectedHotel(cheapHotel);
      setSelectedLocalTransport(localTrans);
      setSelectedFoodTier('Budget');
      setResearchParams(prev => ({ ...prev, style: 'Budget' }));
      reply = `💰 **Budget Optimized for ${fromCity} ➔ ${dest}!**\n\n1. Transport set to **${trainOpt.provider}** (${trainOpt.classType}) at ₹${trainOpt.totalPrice} total.\n2. Switched stay to **${cheapHotel.name}** at ₹${cheapHotel.pricePerNight}/night.\n3. Local transit locked to **${localTrans.type}**.\n4. Dining plan set to authentic **${researchData.foodPlanner?.Budget?.lunch?.title || 'Regional Dining'}**.\n\nYour recommended budget is aligned with maximum savings!`;
    } else if (text.includes('attractions') || text.includes('places') || text.includes('sightseeing')) {
      const recommendedAtts = researchData.attractions.filter(a => a.aiRecommended).map(a => a.id);
      setSelectedAttractions(recommendedAtts);
      const topAttsList = researchData.attractions.slice(0, 3).map(a => a.name).join(', ');
      reply = `🏛️ **Priority Sightseeing in ${dest}:**\nAdded top recommended landmarks into your itinerary: **${topAttsList}**.`;
    } else if (text.includes('transport') || text.includes('flight') || text.includes('train') || text.includes('bus')) {
      const flight = researchData.transportOptions.find(t => t.category === 'flight');
      const train = researchData.transportOptions.find(t => t.category === 'train');
      const bus = researchData.transportOptions.find(t => t.category === 'bus');
      reply = `🚆 **Transit Comparison for ${fromCity} ➔ ${dest}:**\n\n• **Fastest**: ${flight?.provider} (${flight?.duration}) — ₹${flight?.totalPrice} total.\n• **Most Economical Rail**: ${train?.provider} (${train?.duration}) — ₹${train?.totalPrice} total.\n• **AC Sleeper Road**: ${bus?.provider} (${bus?.duration}) — ₹${bus?.totalPrice} total.\n\nYou can select any option in the **Transport** tab!`;
    } else {
      reply = `I have researched your trip from **${fromCity}** to **${dest}**! You can customize your **Transport, Hotel Stays, Regional Dining, and Sightseeing** options, and I will continuously keep your itinerary and budget synchronized in real-time.`;
    }

    showToast('AI Advisor updated your plan!', 'success');
    return reply;
  }, [researchData, selectedHotel, researchParams, showToast]);

  const activeTrip = trips.find(t => t.status === 'active');

  return (
    <AppContext.Provider value={{
      user, setUser, updateUser,
      trips, setTrips, addTrip, updateTrip, deleteTrip,
      expenses, addExpense, updateExpense, deleteExpense,
      destinations,
      monthlySpending,
      isLoggedIn, login, logout, register, loginGoogle, isCloudSyncing,
      backendStatus,
      theme, toggleTheme,
      toasts, showToast, removeToast,
      sidebarOpen, setSidebarOpen,
      activeTrip,
      // Travel Research & Choices
      researchParams, setResearchParams,
      researchData, setResearchData,
      runNewTripResearch,
      selectedTransport, chooseTransport,
      selectedHotel, chooseHotel,
      selectedLocalTransport, chooseLocalTransport,
      selectedFoodTier, chooseFoodTier,
      selectedAttractions, toggleAttraction,
      customItinerary, setCustomItinerary,
      budgetCalculations,
      saveResearchAsTrip,
      applyAiAdvice,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export default AppContext;
