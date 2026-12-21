// ============================================
// TripMate AI - Application Context
// ============================================

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { generateTripResearch, calculateFullBudget, DEFAULT_SEARCH_PARAMS, cleanCityName } from '../services/travelResearchEngine';
import {
  authAPI,
  tripsAPI,
  expensesAPI,
  plansAPI,
  setUnauthorizedHandler
} from '../services/api';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

// Accurately compute trip duration in days from date strings (inclusive)
export function calculateDurationDays(startDate, endDate) {
  if (!startDate || !endDate) return null;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  const diffDays = Math.round((end - start) / 86400000) + 1;
  return Math.max(1, Math.min(30, diffDays));
}

const DESTINATIONS = [
  { id: 'd1', name: 'Bhavnagar', country: 'India', estimatedCost: 16000, duration: '3 Days', category: 'Heritage', rating: 4.8, description: 'Hilltop marble temples, royal palace heritage, Victoria Park bird sanctuary, and authentic Kathiyawadi cuisine.', bestTime: 'Oct – Mar', dailyCost: 2800, activities: ['Takhteshwar Temple', 'Victoria Park', 'Gaurishankar Lake', 'Nilambag Palace', 'Barton Library'], tips: ['Try authentic Bhavnagari Gathiya at Jani', 'Visit Takhteshwar Temple during sunset', 'Take the Ro-Pax ferry to connect from Surat'], image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80' },
  { id: 'd2', name: 'Mumbai', country: 'India', estimatedCost: 22000, duration: '4 Days', category: 'Metropolis', rating: 4.9, description: 'The City of Dreams — Victorian Gothic heritage, Queen\'s Necklace Marine Drive, buzzing art districts, and iconic street food.', bestTime: 'Nov – Feb', dailyCost: 4200, activities: ['Gateway of India', 'Marine Drive Sunset', 'CSMT UNESCO Station', 'Colaba Causeway', 'Bandra Promenades'], tips: ['Use local trains outside peak hours', 'Catch the sunset at Marine Drive', 'Try authentic Vada Pav and coastal seafood'], image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80' },
  { id: 'd3', name: 'Goa', country: 'India', estimatedCost: 18000, duration: '4 Days', category: 'Beach', rating: 4.8, description: 'Sun-kissed beaches, vibrant coastal shacks, Latin quarter villas, and Portuguese heritage.', bestTime: 'Nov – Mar', dailyCost: 3500, activities: ['Beach hopping', 'Water sports', 'Old Goa churches', 'Chapora Fort', 'Seafood dining'], tips: ['Rent a scooter for local transit', 'Visit North Goa for energy, South Goa for peace'], image: 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=600&q=80' },
  { id: 'd4', name: 'Jaipur', country: 'India', estimatedCost: 15000, duration: '4 Days', category: 'Cultural', rating: 4.7, description: 'The Pink City — majestic Amer Fort, Hawa Mahal, colorful bazaars, and royal Rajasthani dining.', bestTime: 'Oct – Mar', dailyCost: 3200, activities: ['Amer Fort', 'City Palace', 'Hawa Mahal', 'Nahargarh Sunset', 'Johari Bazaar'], tips: ['Bargain at local bazaars', 'Try Dal Baati Churma and Pyaaz Kachori'], image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=600&q=80' },
];

// Last six months of real spending, for the old charts.
function getMonthlySpending(expenses) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      month: date.toLocaleString('en-IN', { month: 'short' }),
      amount: expenses.filter((e) => e.date.startsWith(key)).reduce((sum, e) => sum + e.amount, 0),
    };
  });
}

// ---- Provider ----
export function AppProvider({ children }) {
  // Session starts completely unauthenticated with no leaked sample data
  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [destinations] = useState(DESTINATIONS);
  const monthlySpending = useMemo(() => getMonthlySpending(expenses), [expenses]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isCloudSyncing] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('tripmate_theme') || 'dark';
  });
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  // Central 401 Session Interceptor: wipe session state once and notify user
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setIsLoggedIn(false);
      setUser(null);
      setTrips([]);
      setExpenses([]);
      showToast('Your session expired. Please sign in again.', 'warning');
    });
  }, [showToast]);

  const loadUserData = useCallback(async () => {
    const [{ trips: savedTrips }, { expenses: savedExpenses }] = await Promise.all([
      tripsAPI.getTrips(),
      expensesAPI.getExpenses(),
    ]);
    setTrips(savedTrips);
    setExpenses(savedExpenses);

    // Bring back the plan of the trip that was saved last.
    const [latest] = [...savedTrips].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (!latest) return;
    const plan = await plansAPI.getForTrip(latest.id).catch(() => null);
    if (!plan?.researchData) return;
    setResearchParams(plan.params);
    setResearchData(plan.researchData);
    setSelectedTransport(plan.selected.transport);
    setSelectedHotel(plan.selected.hotel);
    setSelectedLocalTransport(plan.selected.localTransport);
    setSelectedFoodTier(plan.selected.foodTier);
    setSelectedAttractions(plan.selected.attractions);
    setCustomItinerary(plan.researchData.itineraryDays);
  }, []);

  // Check the session cookie on startup
  useEffect(() => {
    let isMounted = true;

    async function initApp() {
      try {
        const me = await authAPI.getMe();
        await loadUserData();
        if (!isMounted) return;
        setUser(me.user);
        setIsLoggedIn(true);
      } catch (err) {
        if (err.status !== 401) console.error('Could not load your account:', err.message);
      } finally {
        if (isMounted) setIsAuthLoading(false);
      }
    }

    initApp();
    return () => { isMounted = false; };
  }, [loadUserData]);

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

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }, []);

  // Every change goes to the server first, and the screen shows what was really saved.
  const refreshTrips = useCallback(async () => {
    setTrips((await tripsAPI.getTrips()).trips);
  }, []);

  const attempt = useCallback(async (action, successMessage) => {
    try {
      const result = await action();
      if (successMessage) showToast(successMessage, 'success');
      return result ?? true;
    } catch (err) {
      if (err.status !== 401) showToast(err.message, 'error');
      return null;
    }
  }, [showToast]);

  const addExpense = useCallback((data) => attempt(async () => {
    const { expense } = await expensesAPI.createExpense(data);
    setExpenses(prev => [expense, ...prev]);
    await refreshTrips();
    return expense;
  }, 'Expense added.'), [attempt, refreshTrips]);

  const updateExpense = useCallback((id, data) => attempt(async () => {
    const { expense } = await expensesAPI.updateExpense(id, data);
    setExpenses(prev => prev.map(e => e.id === id ? expense : e));
    await refreshTrips();
    return expense;
  }, 'Expense updated.'), [attempt, refreshTrips]);

  const deleteExpense = useCallback((id) => attempt(async () => {
    await expensesAPI.deleteExpense(id);
    setExpenses(prev => prev.filter(e => e.id !== id));
    await refreshTrips();
  }, 'Expense deleted.'), [attempt, refreshTrips]);

  const addTrip = useCallback((data) => attempt(async () => {
    const { trip } = await tripsAPI.createTrip(data);
    setTrips(prev => [trip, ...prev]);
    return trip;
  }, 'Trip added.'), [attempt]);

  const updateTrip = useCallback((id, data) => attempt(async () => {
    const { trip } = await tripsAPI.updateTrip(id, data);
    setTrips(prev => prev.map(t => t.id === id ? trip : t));
    return trip;
  }, 'Trip updated.'), [attempt]);

  const deleteTrip = useCallback((id) => attempt(async () => {
    await tripsAPI.deleteTrip(id);
    setTrips(prev => prev.filter(t => t.id !== id));
    setExpenses(prev => prev.filter(e => e.tripId !== id));
  }, 'Trip deleted.'), [attempt]);

  const enter = useCallback(async (authRequest, message) => {
    try {
      const res = await authRequest();
      await loadUserData();
      setUser(res.user);
      setIsLoggedIn(true);
      showToast(`${message}, ${res.user.name}!`, 'success');
      return { success: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { success: false, error: err.message };
    }
  }, [loadUserData, showToast]);

  const register = useCallback(({ name, email, password }) =>
    enter(() => authAPI.register({ name, email, password }), 'Welcome'), [enter]);

  const login = useCallback(({ email, password }) =>
    enter(() => authAPI.login({ email, password }), 'Welcome back'), [enter]);

  const loginGoogle = useCallback(async () => {
    const error = 'Google sign-in is not set up yet. Please use your email and password.';
    showToast(error, 'warning');
    return { success: false, error };
  }, [showToast]);

  const updateUser = useCallback((data) => attempt(async () => {
    const { user: saved } = await authAPI.updateProfile(data);
    setUser(saved);
    return saved;
  }, 'Profile updated.'), [attempt]);

  const clearSession = useCallback(() => {
    setIsLoggedIn(false);
    setUser(null);
    setTrips([]);
    setExpenses([]);
  }, []);

  const logout = useCallback(() => attempt(async () => {
    await authAPI.logout();
    clearSession();
  }, 'Signed out.'), [attempt, clearSession]);

  const deleteAccount = useCallback(async (password) => {
    try {
      await authAPI.deleteAccount(password);
      clearSession();
      showToast('Your account and all its data were deleted.', 'info');
      return { success: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { success: false, error: err.message, message: err.message };
    }
  }, [clearSession, showToast]);

  // Live Budget recalculation using authoritative duration from researchParams
  const budgetCalculations = useMemo(() => {
    if (!researchData) return null;
    // Missing duration is a bug to surface, not a number to guess — return null so UI shows "Recalculating…"
    const durationDays = Number(researchParams?.durationDays);
    if (!durationDays || durationDays < 1) return null;
    const days = durationDays;
    const nights = Math.max(1, days - 1);
    const travelers = Math.max(1, Number(researchParams?.travelers) || 1);
    const foodPlan = researchData.foodPlanner?.[selectedFoodTier] || researchData.foodPlanner?.Standard;
    if (!foodPlan) return null;
    const selectedAtts = (researchData.attractions || []).filter(a => selectedAttractions.includes(a.id));
    const activitiesCost = selectedAtts.reduce((sum, a) => sum + (Number(a.entryFee) || 0) * travelers, 0) + (selectedFoodTier === 'Budget' ? 500 : selectedFoodTier === 'Premium' ? 2500 : 1200);
    const shoppingBudget = selectedFoodTier === 'Budget' ? 800 : selectedFoodTier === 'Premium' ? 3500 : 1800;

    return calculateFullBudget({
      transport: selectedTransport,
      hotel: selectedHotel,
      localTransport: selectedLocalTransport,
      foodTotal: foodPlan.dailyPerPerson * days * travelers,
      activitiesCost,
      shoppingCost: shoppingBudget,
      travelers,
      days,
      nights,
      targetBudget: Number(researchParams?.budget) || 20000
    });
  }, [researchData, selectedTransport, selectedHotel, selectedLocalTransport, selectedFoodTier, selectedAttractions, researchParams]);

  // Execute fresh research strictly calculating accurate duration
  const runNewTripResearch = useCallback((params) => {
    const from = cleanCityName(params.from || params.origin);
    const destination = cleanCityName(params.destination || params.to);
    // Derive duration preferring date range when available, clamped to 30
    const derivedDays = (params.startDate && params.endDate)
      ? Math.round(
          (new Date(params.endDate) - new Date(params.startDate)) / 86400000
        ) + 1
      : null;
    const durationDays = Math.max(1, Math.min(30, derivedDays || Number(params.durationDays) || 1));

    const authoritativeParams = {
      ...params,
      durationDays,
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

    showToast(`AI Trip Research generated: ${from} ➔ ${destination} (${durationDays} Days)! ✨`, 'success');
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

  // Save the customized research as an active Trip in MongoDB with Server-Owned IDs
  const saveResearchAsTrip = useCallback(async () => {
    if (!researchData || !budgetCalculations) return null;

    const from = cleanCityName(researchParams.from || 'Mumbai');
    const destination = cleanCityName(researchParams.destination || 'Bhavnagar');
    const durationDays = calculateDurationDays(researchParams.startDate, researchParams.endDate);

    const tripPayload = {
      from,
      origin: from,
      destination,
      state: `${destination}, India`,
      startDate: researchParams.startDate,
      endDate: researchParams.endDate,
      durationDays,
      travelers: Number(researchParams.travelers) || 2,
      budget: Number(researchParams.budget) || 20000,
      estimatedCost: budgetCalculations.recommendedTotal,
      actualCost: 0,
      travelStyle: selectedFoodTier,
      status: 'active',
      image: selectedHotel?.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
      categories: {
        transportation: { estimated: budgetCalculations.categories.transportation + budgetCalculations.categories.localTransport, actual: 0 },
        accommodation: { estimated: budgetCalculations.categories.accommodation, actual: 0 },
        food: { estimated: budgetCalculations.categories.food, actual: 0 },
        activities: { estimated: budgetCalculations.categories.activities, actual: 0 },
        shopping: { estimated: budgetCalculations.categories.shopping, actual: 0 },
        miscellaneous: { estimated: budgetCalculations.categories.miscellaneous + budgetCalculations.categories.emergencyBuffer, actual: 0 }
      },
    };

    const trip = await addTrip(tripPayload);
    if (!trip) return null;
    // Planned transport is an estimate, not an expense: nothing has been paid yet.
    await attempt(() => plansAPI.saveForTrip(trip.id, {
      params: researchParams,
      researchData,
      selected: {
        transport: selectedTransport,
        hotel: selectedHotel,
        localTransport: selectedLocalTransport,
        foodTier: selectedFoodTier,
        attractions: selectedAttractions,
      },
    }));
    return trip;
  }, [researchData, budgetCalculations, researchParams, selectedTransport, selectedHotel, selectedLocalTransport, selectedFoodTier, selectedAttractions, addTrip, attempt]);

  // Dynamic AI Advisor instruction applier with correct math and null guards
  const applyAiAdvice = useCallback((instruction) => {
    if (!researchData) return '';
    const text = instruction.toLowerCase();
    const dest = cleanCityName(researchParams.destination) || 'Destination';
    const fromCity = cleanCityName(researchParams.from) || 'Origin';
    let reply = '';

    // Check attractions first so queries like "budget attractions" hit this branch
    if (text.includes('attractions') || text.includes('places') || text.includes('sightseeing')) {
      const recommendedAtts = (researchData.attractions || []).filter(a => a.aiRecommended).map(a => a.id);
      setSelectedAttractions(recommendedAtts);
      const topAttsList = (researchData.attractions || []).slice(0, 3).map(a => a.name).join(', ');
      reply = `🏛️ **Priority Sightseeing in ${dest}:**\nAdded top recommended landmarks into your itinerary: **${topAttsList}**.`;
    } else if (text.includes('hotel') && (text.includes('cheaper') || text.includes('budget') || text.includes('reduce'))) {
      const hotels = researchData.hotelOptions || [];
      if (hotels.length === 0) {
        reply = `🏨 No alternative accommodations found for ${dest}.`;
      } else {
        const cheapHotel = hotels.find(h => h.category === 'Budget') || hotels[0];
        const currentPrice = selectedHotel?.pricePerNight || 2800;
        const diff = currentPrice - cheapHotel.pricePerNight;
        setSelectedHotel(cheapHotel);
        const savingsText = diff > 0
          ? `This saves ₹${diff} per night!`
          : diff < 0
          ? `This costs ₹${Math.abs(diff)} more per night for upgraded comfort.`
          : `This is priced identically at ₹${cheapHotel.pricePerNight}/night.`;
        reply = `🏨 Switched your accommodation in **${dest}** to **${cheapHotel.name}** in ${cheapHotel.area} (₹${cheapHotel.pricePerNight}/night). ${savingsText}`;
      }
    } else if (text.includes('cut cost') || text.includes('reduce budget') || text.includes('frugal') || text.includes('budget')) {
      const trans = researchData.transportOptions || [];
      const hotels = researchData.hotelOptions || [];
      const trainOpt = trans.find(t => t.category === 'train') || trans[0];
      const cheapHotel = hotels.find(h => h.category === 'Budget') || hotels[0];
      const localTrans = (researchData.localTransportOptions || [])[0];

      if (trainOpt) setSelectedTransport(trainOpt);
      if (cheapHotel) setSelectedHotel(cheapHotel);
      if (localTrans) setSelectedLocalTransport(localTrans);
      setSelectedFoodTier('Budget');
      setResearchParams(prev => ({ ...prev, style: 'Budget' }));

      reply = `💰 **Budget Optimized for ${fromCity} ➔ ${dest}!**\n\n1. Transport set to **${trainOpt?.provider || 'Standard Rail'}** (${trainOpt?.classType || 'Class'}) at ₹${trainOpt?.totalPrice || 0} total.\n2. Switched stay to **${cheapHotel?.name || 'Budget Stay'}** at ₹${cheapHotel?.pricePerNight || 0}/night.\n3. Local transit locked to **${localTrans?.type || 'Transit'}**.\n4. Dining plan set to authentic **${researchData.foodPlanner?.Budget?.lunch?.title || 'Regional Dining'}**.\n\nYour recommended budget is aligned with maximum savings!`;
    } else if (text.includes('transport') || text.includes('flight') || text.includes('train') || text.includes('bus')) {
      const trans = researchData.transportOptions || [];
      const flight = trans.find(t => t.category === 'flight');
      const train = trans.find(t => t.category === 'train');
      const bus = trans.find(t => t.category === 'bus');
      reply = `🚆 **Transit Comparison for ${fromCity} ➔ ${dest}:**\n\n• **Fastest**: ${flight?.provider || 'Flight'} (${flight?.duration || 'N/A'}) — ₹${flight?.totalPrice || 0} total.\n• **Most Economical Rail**: ${train?.provider || 'Train'} (${train?.duration || 'N/A'}) — ₹${train?.totalPrice || 0} total.\n• **AC Sleeper Road**: ${bus?.provider || 'Bus'} (${bus?.duration || 'N/A'}) — ₹${bus?.totalPrice || 0} total.\n\nYou can select any option in the **Transport** tab!`;
    } else {
      reply = `I have researched your trip from **${fromCity}** to **${dest}**! You can customize your **Transport, Hotel Stays, Regional Dining, and Sightseeing** options, and I will continuously keep your itinerary and budget synchronized.`;
    }

    showToast('AI Advisor updated your plan!', 'success');
    return reply;
  }, [researchData, selectedHotel, researchParams, showToast]);

  const activeTrip = trips.find(t => t.status === 'active');

  // Memoize context value to prevent wasteful re-renders on toast updates
  const contextValue = useMemo(() => ({
    user, setUser, updateUser,
    trips, setTrips, addTrip, updateTrip, deleteTrip,
    expenses, addExpense, updateExpense, deleteExpense,
    destinations,
    monthlySpending,
    isLoggedIn, isAuthLoading, login, logout, deleteAccount, register, loginGoogle, isCloudSyncing,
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
  }), [
    user, updateUser,
    trips, addTrip, updateTrip, deleteTrip,
    expenses, addExpense, updateExpense, deleteExpense,
    destinations,
    monthlySpending,
    isLoggedIn, isAuthLoading, login, logout, deleteAccount, register, loginGoogle, isCloudSyncing,
    theme, toggleTheme,
    toasts, showToast, removeToast,
    sidebarOpen,
    activeTrip,
    researchParams,
    researchData,
    runNewTripResearch,
    selectedTransport, chooseTransport,
    selectedHotel, chooseHotel,
    selectedLocalTransport, chooseLocalTransport,
    selectedFoodTier, chooseFoodTier,
    selectedAttractions, toggleAttraction,
    customItinerary,
    budgetCalculations,
    saveResearchAsTrip,
    applyAiAdvice,
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export default AppContext;
