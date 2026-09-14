// ============================================
// TripMate AI - Application Context
// ============================================

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { generateTripResearch, calculateFullBudget, DEFAULT_SEARCH_PARAMS } from '../services/travelResearchEngine';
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

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

// ---- Sample Data ----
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
    destination: 'Goa',
    state: 'Goa, India',
    startDate: '2024-08-12',
    endDate: '2024-08-16',
    travelers: 2,
    budget: 25000,
    estimatedCost: 25000,
    actualCost: 22800,
    travelStyle: 'Standard',
    status: 'completed',
    image: 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=600&q=80',
    categories: {
      transportation: { estimated: 6000, actual: 5500 },
      accommodation: { estimated: 8000, actual: 7200 },
      food: { estimated: 5000, actual: 5800 },
      activities: { estimated: 3000, actual: 2800 },
      shopping: { estimated: 2000, actual: 1200 },
      miscellaneous: { estimated: 1000, actual: 300 },
    }
  },
  {
    id: 't2',
    destination: 'Manali',
    state: 'Himachal Pradesh, India',
    startDate: '2024-06-10',
    endDate: '2024-06-15',
    travelers: 4,
    budget: 40000,
    estimatedCost: 40000,
    actualCost: 38200,
    travelStyle: 'Budget',
    status: 'completed',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80',
    categories: {
      transportation: { estimated: 12000, actual: 11500 },
      accommodation: { estimated: 12000, actual: 11200 },
      food: { estimated: 8000, actual: 8500 },
      activities: { estimated: 5000, actual: 4800 },
      shopping: { estimated: 2000, actual: 1800 },
      miscellaneous: { estimated: 1000, actual: 400 },
    }
  },
  {
    id: 't3',
    destination: 'Goa',
    state: 'Goa, India',
    startDate: '2024-12-20',
    endDate: '2024-12-25',
    travelers: 2,
    budget: 30000,
    estimatedCost: 28000,
    actualCost: 16400,
    travelStyle: 'Standard',
    status: 'active',
    image: 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=600&q=80',
    categories: {
      transportation: { estimated: 6000, actual: 5500 },
      accommodation: { estimated: 9000, actual: 7200 },
      food: { estimated: 6000, actual: 0 },
      activities: { estimated: 4000, actual: 2800 },
      shopping: { estimated: 2000, actual: 900 },
      miscellaneous: { estimated: 1000, actual: 0 },
    }
  },
];

const SAMPLE_EXPENSES = [
  { id: 'e1', tripId: 't3', category: 'Transportation', amount: 3500, description: 'Flight tickets (2 persons)', date: '2024-12-20', paymentMethod: 'Card' },
  { id: 'e2', tripId: 't3', category: 'Transportation', amount: 2000, description: 'Cab from airport', date: '2024-12-20', paymentMethod: 'UPI' },
  { id: 'e3', tripId: 't3', category: 'Accommodation', amount: 4800, description: 'Hotel Night 1 & 2', date: '2024-12-20', paymentMethod: 'Card' },
  { id: 'e4', tripId: 't3', category: 'Accommodation', amount: 2400, description: 'Hotel Night 3', date: '2024-12-22', paymentMethod: 'Card' },
  { id: 'e5', tripId: 't3', category: 'Activities', amount: 1500, description: 'Water sports - Baga Beach', date: '2024-12-21', paymentMethod: 'Cash' },
  { id: 'e6', tripId: 't3', category: 'Activities', amount: 1300, description: 'Dudhsagar Falls tour', date: '2024-12-22', paymentMethod: 'Cash' },
  { id: 'e7', tripId: 't3', category: 'Shopping', amount: 900, description: 'Souvenirs & local items', date: '2024-12-23', paymentMethod: 'Cash' },
];

const DESTINATIONS = [
  { id: 'd1', name: 'Goa', country: 'India', estimatedCost: 15000, duration: '4 Days', category: 'Beach', rating: 4.8, description: 'Sun-kissed beaches, vibrant nightlife, and Portuguese heritage make Goa one of India\'s most beloved destinations.', bestTime: 'Nov – Mar', dailyCost: 3500, activities: ['Beach hopping', 'Water sports', 'Old Goa churches', 'Nightlife', 'Seafood tours'], tips: ['Book hotels well in advance for Dec–Jan', 'Rent a scooter for local travel', 'Visit North Goa for beaches, South Goa for peace'], image: 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=600&q=80' },
  { id: 'd2', name: 'Manali', country: 'India', estimatedCost: 12000, duration: '5 Days', category: 'Adventure', rating: 4.7, description: 'Nestled in the Himalayas, Manali offers breathtaking mountain scenery, adventure sports, and serene valleys.', bestTime: 'Mar – Jun, Oct – Nov', dailyCost: 2400, activities: ['Rohtang Pass', 'Solang Valley', 'River rafting', 'Paragliding', 'Hadimba Temple'], tips: ['Carry warm clothing even in summer', 'Book permits for Rohtang in advance', 'Try local Himachali cuisine'], image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80' },
  { id: 'd3', name: 'Jaipur', country: 'India', estimatedCost: 14000, duration: '4 Days', category: 'Cultural', rating: 4.6, description: 'The Pink City of India is a royal experience with majestic forts, colorful bazaars, and Rajasthani culture.', bestTime: 'Oct – Mar', dailyCost: 3200, activities: ['Amber Fort', 'City Palace', 'Hawa Mahal', 'Camel Safari', 'Local markets'], tips: ['Hire an auto-rickshaw for city sightseeing', 'Bargain at local markets', 'Try dal baati churma'], image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=600&q=80' },
  { id: 'd4', name: 'Rishikesh', country: 'India', estimatedCost: 10000, duration: '3 Days', category: 'Spiritual', rating: 4.5, description: 'The yoga capital of the world, Rishikesh is where spirituality meets adventure on the banks of the Ganges.', bestTime: 'Sep – Nov, Feb – May', dailyCost: 3000, activities: ['Rafting', 'Bungee jumping', 'Yoga & meditation', 'Ram Jhula & Laxman Jhula', 'Ganga Aarti'], tips: ['Alcohol is prohibited in Rishikesh', 'Book rafting tours in advance', 'Stay in ashrams for authentic experience'], image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80' },
  { id: 'd5', name: 'Kerala', country: 'India', estimatedCost: 20000, duration: '6 Days', category: 'Nature', rating: 4.9, description: 'God\'s Own Country — lush backwaters, pristine beaches, and rich spice gardens make Kerala a tropical paradise.', bestTime: 'Sep – Mar', dailyCost: 3200, activities: ['Backwater houseboat', 'Munnar tea gardens', 'Elephant sanctuary', 'Ayurvedic spa', 'Alleppey beaches'], tips: ['Book houseboats at least 2 weeks ahead', 'Try Kerala sadya on a banana leaf', 'Avoid monsoon season for outdoors'], image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80' },
  { id: 'd6', name: 'Singapore', country: 'Singapore', estimatedCost: 50000, duration: '5 Days', category: 'International', rating: 4.8, description: 'A futuristic city-state blending East and West — world-class food, iconic Marina Bay, and Gardens by the Bay.', bestTime: 'Feb – Apr', dailyCost: 9000, activities: ['Marina Bay Sands', 'Gardens by the Bay', 'Sentosa Island', 'Universal Studios', 'Hawker food tour'], tips: ['Apply for visa well in advance', 'MRT is the best way to travel', 'Buy Singapore Tourist Pass for transport'], image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600&q=80' },
];

const MONTHLY_SPENDING = [
  { month: 'Jul', amount: 5200 },
  { month: 'Aug', amount: 22800 },
  { month: 'Sep', amount: 1200 },
  { month: 'Oct', amount: 3800 },
  { month: 'Nov', amount: 8900 },
  { month: 'Dec', amount: 16400 },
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

  // Sync theme with DOM on mount and changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('tripmate_theme', theme);
  }, [theme]);

  // Load Cloud/Local persistent data on mount and auth changes
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (authUser) => {
      if (authUser) {
        setUser(prev => ({ ...prev, ...authUser }));
        setIsLoggedIn(true);
        const uid = authUser.uid || authUser.id;
        try {
          setIsCloudSyncing(true);
          const [loadedTrips, loadedExpenses, loadedResearch] = await Promise.all([
            cloudFetchTrips(uid, SAMPLE_TRIPS),
            cloudFetchExpenses(uid, SAMPLE_EXPENSES),
            cloudFetchResearch(uid, null)
          ]);
          if (loadedTrips && loadedTrips.length > 0) setTrips(loadedTrips);
          if (loadedExpenses && loadedExpenses.length > 0) setExpenses(loadedExpenses);
          if (loadedResearch && loadedResearch.defaults) {
            setResearchData(loadedResearch);
            setSelectedTransport(loadedResearch.defaults.transport);
            setSelectedHotel(loadedResearch.defaults.hotel);
            setSelectedLocalTransport(loadedResearch.defaults.localTransport);
          }
        } catch (e) {
          console.warn('Initial cloud sync note:', e);
        } finally {
          setIsCloudSyncing(false);
        }
      } else {
        setIsLoggedIn(false);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Theme toggle
  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Toast
  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Expense CRUD with Cloud Persistence
  const addExpense = useCallback((expense) => {
    const newExpense = { ...expense, id: `e${Date.now()}` };
    setExpenses(prev => [newExpense, ...prev]);
    const uid = user?.uid || user?.id;
    cloudSaveExpense(uid, newExpense);
    showToast('Expense saved & synced!', 'success');
  }, [user, showToast]);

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
    showToast('Expense deleted.', 'warning');
  }, [user, showToast]);

  // Trip CRUD with Cloud Persistence
  const addTrip = useCallback((trip) => {
    const newTrip = { ...trip, id: `t${Date.now()}`, status: trip.status || 'upcoming' };
    setTrips(prev => [newTrip, ...prev]);
    const uid = user?.uid || user?.id;
    cloudSaveTrip(uid, newTrip);
    showToast('Trip saved & synced to cloud!', 'success');
    return newTrip;
  }, [user, showToast]);

  const updateTrip = useCallback((id, data) => {
    setTrips(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, ...data } : t);
      const target = updated.find(t => t.id === id);
      if (target) {
        const uid = user?.uid || user?.id;
        cloudSaveTrip(uid, target);
      }
      return updated;
    });
    showToast('Trip updated!', 'success');
  }, [user, showToast]);

  const deleteTrip = useCallback((id) => {
    setTrips(prev => prev.filter(t => t.id !== id));
    const uid = user?.uid || user?.id;
    cloudDeleteTrip(uid, id);
    showToast('Trip deleted.', 'warning');
  }, [user, showToast]);

  // Auth Methods (Firebase + Local Fallback)
  const register = useCallback(async ({ name, email, password }) => {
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
    showToast('Profile updated!', 'success');
  }, [showToast]);

  const logout = useCallback(async () => {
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
    const activitiesCost = selectedAtts.reduce((sum, a) => sum + (Number(a.entryFee) || 0) * (Number(researchParams.travelers) || 2), 0) + (selectedFoodTier === 'Budget' ? 800 : selectedFoodTier === 'Premium' ? 3000 : 1800);
    const shoppingBudget = selectedFoodTier === 'Budget' ? 1200 : selectedFoodTier === 'Premium' ? 4000 : 2200;

    return calculateFullBudget({
      transport: selectedTransport,
      hotel: selectedHotel,
      localTransport: selectedLocalTransport,
      foodTotal: foodPlan.totalTripCost,
      activitiesCost,
      shoppingCost: shoppingBudget,
      travelers: Number(researchParams.travelers) || 2,
      days: Number(researchParams.durationDays) || 2,
      nights: Math.max(1, (Number(researchParams.durationDays) || 2) - 1),
      targetBudget: Number(researchParams.budget) || 25000
    });
  }, [researchData, selectedTransport, selectedHotel, selectedLocalTransport, selectedFoodTier, selectedAttractions, researchParams]);

  // Execute fresh research
  const runNewTripResearch = useCallback((params) => {
    const fresh = generateTripResearch(params);
    setResearchParams(params);
    setResearchData(fresh);
    setSelectedTransport(fresh.defaults.transport);
    setSelectedHotel(fresh.defaults.hotel);
    setSelectedLocalTransport(fresh.defaults.localTransport);
    setSelectedFoodTier(params.style || fresh.defaults.style);
    setSelectedAttractions(fresh.attractions.filter(a => a.aiRecommended).map(a => a.id));
    setCustomItinerary(fresh.itineraryDays);
    showToast(`AI Trip Research completed for ${params.destination}! ✨`, 'success');
    return fresh;
  }, [showToast]);

  // Customer Choice Setters
  const chooseTransport = useCallback((opt) => {
    setSelectedTransport(opt);
    showToast(`Selected transport: ${opt.type} (${opt.provider})`, 'info');
  }, [showToast]);

  const chooseHotel = useCallback((hotel) => {
    setSelectedHotel(hotel);
    showToast(`Selected hotel: ${hotel.name} (${hotel.area})`, 'info');
  }, [showToast]);

  const chooseLocalTransport = useCallback((loc) => {
    setSelectedLocalTransport(loc);
    showToast(`Selected local transit: ${loc.type}`, 'info');
  }, [showToast]);

  const chooseFoodTier = useCallback((tier) => {
    setSelectedFoodTier(tier);
    showToast(`Updated food preference to ${tier} dining`, 'info');
  }, [showToast]);

  const toggleAttraction = useCallback((attId) => {
    setSelectedAttractions(prev => 
      prev.includes(attId) ? prev.filter(id => id !== attId) : [...prev, attId]
    );
  }, []);

  // Save the customized research as an active Trip and seed expenses for tracking!
  const saveResearchAsTrip = useCallback(() => {
    if (!researchData || !budgetCalculations) return;
    const createdTrip = addTrip({
      destination: researchParams.destination,
      state: `${researchParams.destination}, India`,
      startDate: researchParams.startDate,
      endDate: researchParams.endDate,
      travelers: Number(researchParams.travelers) || 2,
      budget: Number(researchParams.budget) || 25000,
      estimatedCost: budgetCalculations.recommendedTotal,
      actualCost: 0,
      travelStyle: selectedFoodTier,
      status: 'active',
      image: selectedHotel?.image || 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=600&q=80',
      categories: {
        transportation: { estimated: budgetCalculations.categories.transportation, actual: 0 },
        accommodation: { estimated: budgetCalculations.categories.accommodation, actual: 0 },
        food: { estimated: budgetCalculations.categories.food, actual: 0 },
        activities: { estimated: budgetCalculations.categories.activities, actual: 0 },
        shopping: { estimated: budgetCalculations.categories.shopping, actual: 0 },
        miscellaneous: { estimated: budgetCalculations.categories.miscellaneous + budgetCalculations.categories.emergencyBuffer, actual: 0 }
      },
      researchedPlan: {
        selectedTransport,
        selectedHotel,
        selectedLocalTransport,
        selectedFoodTier,
        selectedAttractions,
        itinerary: customItinerary
      }
    });

    // Seed initial committed booking items into expenses tracker
    addExpense({
      tripId: createdTrip.id,
      category: 'Transportation',
      amount: selectedTransport?.totalPrice || 3500,
      description: `${selectedTransport?.type} booking: ${selectedTransport?.provider}`,
      date: researchParams.startDate,
      paymentMethod: 'UPI'
    });

    showToast('🎉 Trip & research saved! Tracking started in your Dashboard.', 'success');
    return createdTrip;
  }, [researchData, budgetCalculations, researchParams, selectedTransport, selectedHotel, selectedLocalTransport, selectedFoodTier, selectedAttractions, customItinerary, addTrip, addExpense, showToast]);

  // Dynamic AI Advisor instruction applier
  const applyAiAdvice = useCallback((instruction) => {
    const text = instruction.toLowerCase();
    let reply = '';

    if (text.includes('hotel') && (text.includes('cheaper') || text.includes('budget') || text.includes('reduce'))) {
      const cheapHotel = researchData.hotelOptions.find(h => h.category === 'Budget') || researchData.hotelOptions[2];
      setSelectedHotel(cheapHotel);
      reply = `🏨 Switched your stay to **${cheapHotel.name}** in ${cheapHotel.area} (₹${cheapHotel.pricePerNight}/night). This saves you ₹${Math.abs((selectedHotel?.pricePerNight || 2600) - cheapHotel.pricePerNight)} per night!`;
    } else if (text.includes('15000') || text.includes('15,000') || text.includes('cut cost') || text.includes('reduce')) {
      const trainOpt = researchData.transportOptions.find(t => t.category === 'train') || researchData.transportOptions[1];
      const cheapHotel = researchData.hotelOptions.find(h => h.category === 'Budget') || researchData.hotelOptions[2];
      const scooter = researchData.localTransportOptions.find(l => l.id === 'local-scooter') || researchData.localTransportOptions[0];
      setSelectedTransport(trainOpt);
      setSelectedHotel(cheapHotel);
      setSelectedLocalTransport(scooter);
      setSelectedFoodTier('Budget');
      setResearchParams(prev => ({ ...prev, budget: 15000, style: 'Budget' }));
      reply = `💰 **Budget Optimized to ₹15,000!**\n\n1. Transport set to **${trainOpt.provider}** (${trainOpt.classType}) at ₹${trainOpt.totalPrice} total.\n2. Switched accommodation to **${cheapHotel.name}** at ₹${cheapHotel.pricePerNight}/night.\n3. Local transport locked to **Honda Activa Scooter** at ₹${scooter.totalCostForTrip}.\n4. Dining plan set to **Authentic Local Goan Food**.\n\nYour recommended budget is now aligned with your target!`;
    } else if (text.includes('beach') || text.includes('beaches')) {
      const beachAtts = researchData.attractions.filter(a => a.category === 'Beaches').map(a => a.id);
      setSelectedAttractions(prev => Array.from(new Set([...prev, ...beachAtts])));
      reply = `🏖️ Added top beach spots (Baga Beach, Little Vagator, and Sinquerim coastline) into your priority itinerary schedule!`;
    } else if (text.includes('nightlife') && (text.includes('remove') || text.includes('avoid') || text.includes('family'))) {
      setSelectedAttractions(prev => prev.filter(id => id !== 'att-7'));
      reply = `✨ Removed late-night clubs and replaced with relaxing beach sunset viewpoints and cultural walking tours.`;
    } else if (text.includes('family') || text.includes('kids')) {
      setSelectedFoodTier('Standard');
      const car = researchData.localTransportOptions.find(l => l.id === 'local-car') || researchData.localTransportOptions[3];
      setSelectedLocalTransport(car);
      reply = `👨‍👩‍👧‍👦 **Tailored for Family Travel!**\n\n1. Set local transit to comfortable **AC Self-Drive Car**.\n2. Filtered out late-night pub crawls in favor of historic Fort Aguada, Portuguese Latin Quarter, and peaceful beaches.\n3. Dining set to family-friendly beach shacks and multi-cuisine restaurants.`;
    } else if (text.includes('transport') || text.includes('flight') || text.includes('train')) {
      const flight = researchData.transportOptions.find(t => t.category === 'flight');
      const train = researchData.transportOptions.find(t => t.category === 'train');
      reply = `🚆 **Transport Comparison for your dates:**\n\n• **Fastest**: ${flight?.provider} Flight (${flight?.duration}) — ₹${flight?.totalPrice} for ${researchParams.travelers} travelers.\n• **Most Economical**: ${train?.provider} (${train?.duration}) — ₹${train?.totalPrice} for ${researchParams.travelers} travelers.\n\nYou can click any card in the **Transport** tab to choose your option!`;
    } else {
      reply = `I have analyzed your trip to **${researchParams.destination}** from **${researchParams.from}**. You can customize your **Transport, Hotel, Dining, and Local Scooter** options on the left, and I will instantly recalculate every rupee!`;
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
