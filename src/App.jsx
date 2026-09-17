import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import Toast from './components/Toast';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import TripPlanner from './pages/TripPlanner';
import Trips from './pages/Trips';
import Expenses from './pages/Expenses';
import BudgetCompare from './pages/BudgetCompare';
import Reports from './pages/Reports';
import AIAdvisor from './pages/AIAdvisor';
import Destinations from './pages/Destinations';
import Profile from './pages/Profile';
import { LoginPage, SignupPage } from './pages/Auth';
import TripResearch from './pages/TripResearch';
import TransportView from './pages/TransportView';
import HotelsView from './pages/HotelsView';
import AttractionsView from './pages/AttractionsView';
import ItineraryView from './pages/ItineraryView';
import BudgetView from './pages/BudgetView';

// Dashboard layout - uses sidebar on desktop, drawer + bottom nav on mobile
function DashboardLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Navbar isDashboard />
        <main style={{ minHeight: '100vh' }}>
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}

// Protected route
function ProtectedRoute({ children }) {
  const { isLoggedIn, isAuthLoading } = useApp();

  if (isAuthLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'var(--bg-primary, #0B1120)',
        color: 'var(--text-secondary, #94A3B8)',
        fontSize: '0.95rem',
        gap: '12px',
      }}>
        <div style={{
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          border: '3px solid rgba(59, 130, 246, 0.2)',
          borderTopColor: '#3B82F6',
          animation: 'spin 1s linear infinite'
        }} />
        <span>Verifying session...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return <DashboardLayout>{children}</DashboardLayout>;
}

function AppRoutes() {
  return (
    <>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected Dashboard & Research */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/plan" element={<ProtectedRoute><TripPlanner /></ProtectedRoute>} />
        <Route path="/research" element={<ProtectedRoute><TripResearch /></ProtectedRoute>} />
        <Route path="/transport" element={<ProtectedRoute><TransportView /></ProtectedRoute>} />
        <Route path="/hotels" element={<ProtectedRoute><HotelsView /></ProtectedRoute>} />
        <Route path="/attractions" element={<ProtectedRoute><AttractionsView /></ProtectedRoute>} />
        <Route path="/itinerary" element={<ProtectedRoute><ItineraryView /></ProtectedRoute>} />
        <Route path="/budget" element={<ProtectedRoute><BudgetView /></ProtectedRoute>} />
        <Route path="/trips" element={<ProtectedRoute><Trips /></ProtectedRoute>} />
        <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
        <Route path="/compare" element={<ProtectedRoute><BudgetCompare /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/ai" element={<ProtectedRoute><AIAdvisor /></ProtectedRoute>} />
        <Route path="/destinations" element={<ProtectedRoute><Destinations /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><Trips /></ProtectedRoute>} />
        <Route path="/plantrip" element={<Navigate to="/plan" replace />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
