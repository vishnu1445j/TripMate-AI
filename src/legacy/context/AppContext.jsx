// ============================================
// TripMate AI - Application Context
// ============================================

import { useQuery } from '@tanstack/react-query';
import { expensesQuery } from '@/features/expenses/data';
import { tripsQuery } from '@/features/trips/data';
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  authAPI,
  tripFromApi,
  expenseFromApi,
  setUnauthorizedHandler
} from '../services/api';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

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
export function AppProvider({ children, session }) {
  const { user, onUserChange, onSignOut, onSessionExpired } = session;
  const isLoggedIn = Boolean(user);
  // The same cache as the new screens, so an expense added there shows up here at once.
  const { data: savedTrips, isLoading: tripsLoading } = useQuery({ ...tripsQuery, enabled: isLoggedIn });
  const { data: savedExpenses, isLoading: expensesLoading } = useQuery({ ...expensesQuery, enabled: isLoggedIn });
  const trips = useMemo(() => (savedTrips ?? []).map(tripFromApi), [savedTrips]);
  const expenses = useMemo(() => (savedExpenses ?? []).map(expenseFromApi), [savedExpenses]);
  const [destinations] = useState(DESTINATIONS);
  const monthlySpending = useMemo(() => getMonthlySpending(expenses), [expenses]);
  const [toasts, setToasts] = useState([]);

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

  useEffect(() => {
    setUnauthorizedHandler(onSessionExpired);
  }, [onSessionExpired]);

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

  const updateUser = useCallback((data) => attempt(async () => {
    const { user: saved } = await authAPI.updateProfile(data);
    onUserChange(saved);
    return saved;
  }, 'Profile updated.'), [attempt, onUserChange]);

  const logout = onSignOut;

  const deleteAccount = useCallback(async (password) => {
    try {
      await authAPI.deleteAccount(password);
      onUserChange(null);
      return { success: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { success: false, error: err.message, message: err.message };
    }
  }, [onUserChange, showToast]);

  const activeTrip = trips.find(t => t.status === 'active');

  // Memoize context value to prevent wasteful re-renders on toast updates
  const contextValue = useMemo(() => ({
    user, updateUser,
    trips, expenses,
    destinations,
    monthlySpending,
    isLoggedIn, logout, deleteAccount,
    toasts, showToast, removeToast,
    activeTrip,
  }), [
    user, updateUser,
    trips, expenses,
    destinations,
    monthlySpending,
    isLoggedIn, logout, deleteAccount,
    toasts, showToast, removeToast,
    activeTrip,
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {tripsLoading || expensesLoading ? <p role="status" style={{ padding: 24 }}>Loading your trips…</p> : children}
    </AppContext.Provider>
  );
}

export default AppContext;
