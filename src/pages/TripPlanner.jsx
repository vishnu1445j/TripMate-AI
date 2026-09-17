import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles, MapPin, Calendar, Users, Wallet, Check,
  Navigation
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitialTripDates, cleanCityName } from '../services/travelResearchEngine';
import { userSearchAPI } from '../services/api';

const INTERESTS = ['Beaches', 'Forts & History', 'Food & Cafes', 'Nature & Lakes', 'Temples & Culture', 'Local Markets', 'Photography', 'Nightlife'];
const TRAVEL_STYLES = [
  { id: 'Budget', label: 'Budget', desc: 'Hostels / clean stays, sleeper rail/bus, local street eateries' },
  { id: 'Standard', label: 'Standard', desc: 'Boutique hotels with pool, 3AC/flights, popular regional diners' },
  { id: 'Premium', label: 'Premium', desc: 'Luxury heritage resorts, direct flights, chef-led fine dining' }
];

const RESEARCH_STEPS = [
  'Analyzing your travel route & authoritative locations...',
  '✓ Comparing bus schedules (Bharat, Eagle, Zingbus & VRL AC Sleeper)',
  '✓ Comparing train schedules (IRCTC Superfast Express routes)',
  '✓ Comparing flights & feeder air connectivity',
  '✓ Researching verified hotel areas & boutique stays',
  '✓ Finding verified hotel stays with live amenities',
  '✓ Researching famous places & historic attractions',
  '✓ Planning local transit (Auto-rickshaws vs Private Cabs)',
  '✓ Estimating authentic food & regional dining budgets',
  '✓ Estimating shopping & traditional craft markets',
  '✓ Optimizing day-by-day hourly micro-itinerary',
  '✓ Calculating complete budget with safety buffer'
];

export default function TripPlanner() {
  const navigate = useNavigate();
  const location = useLocation();
  const { runNewTripResearch, showToast } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const initialDates = getInitialTripDates(2);

  const [form, setForm] = useState({
    from: 'Mumbai',
    destination: 'Bhavnagar',
    startDate: initialDates.startDate,
    endDate: initialDates.endDate,
    durationDays: 2,
    travelers: 2,
    budget: 20000,
    style: 'Standard',
    interests: ['Forts & History', 'Food & Cafes', 'Temples & Culture', 'Nature & Lakes']
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const destParam = params.get('destination') || location.state?.destination;
    const budgetParam = params.get('budget') || location.state?.budget;
    const fromParam = params.get('from') || location.state?.from;

    if (destParam || budgetParam || fromParam) {
      setForm(prev => ({
        ...prev,
        ...(destParam ? { destination: cleanCityName(destParam) } : {}),
        ...(budgetParam ? { budget: Number(budgetParam) } : {}),
        ...(fromParam ? { from: cleanCityName(fromParam) } : {})
      }));
    }
  }, [location]);

  const [isResearching, setIsResearching] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const toggleInterest = (interest) => {
    setForm(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setForm(prev => {
      let newEnd = prev.endDate;
      if (!newEnd || newEnd < newStart) {
        const d = new Date(newStart);
        d.setDate(d.getDate() + Math.max(0, (Number(prev.durationDays) || 1) - 1));
        newEnd = d.toISOString().split('T')[0];
      }
      return { ...prev, startDate: newStart, endDate: newEnd };
    });
  };

  const handleDurationChange = (e) => {
    // Raise duration cap to 30 days
    const days = Math.max(1, Math.min(30, parseInt(e.target.value) || 1));
    setForm(prev => {
      let newEnd = prev.endDate;
      if (prev.startDate) {
        const d = new Date(prev.startDate);
        d.setDate(d.getDate() + Math.max(0, days - 1));
        newEnd = d.toISOString().split('T')[0];
      }
      return { ...prev, durationDays: days, endDate: newEnd };
    });
  };

  const handleStartResearch = async (e) => {
    e.preventDefault();

    const fromTrimmed = form.from.trim();
    const destTrimmed = form.destination.trim();

    if (!fromTrimmed || !destTrimmed) {
      showToast('Please enter both origin and destination.', 'warning');
      return;
    }

    // Case-insensitive exact matching validation
    if (fromTrimmed.toLowerCase() === destTrimmed.toLowerCase()) {
      showToast(`Departure origin (${fromTrimmed}) and destination cannot be the same city.`, 'warning');
      return;
    }

    if (form.startDate < todayStr) {
      showToast('Start date must be today or a future date.', 'warning');
      return;
    }

    setIsResearching(true);
    setCompletedSteps([]);
    setCurrentStepIndex(0);

    // Multi-step loading experience
    for (let i = 0; i < RESEARCH_STEPS.length; i++) {
      setCurrentStepIndex(i);
      await new Promise(r => setTimeout(r, 220));
      setCompletedSteps(prev => [...prev, i]);
    }

    await new Promise(r => setTimeout(r, 250));

    // Execute research in AppContext with authoritative origin and destination
    runNewTripResearch({
      from: fromTrimmed,
      origin: fromTrimmed,
      destination: destTrimmed,
      to: destTrimmed,
      startDate: form.startDate,
      endDate: form.endDate,
      durationDays: Number(form.durationDays) || 1,
      travelers: Number(form.travelers) || 2,
      budget: Number(form.budget) || 20000,
      style: form.style,
      interests: form.interests
    });

    // Log search to user profile in MongoDB
    userSearchAPI.saveRecentSearch({
      from: fromTrimmed,
      destination: destTrimmed,
      travelers: Number(form.travelers) || 2,
      budget: Number(form.budget) || 20000
    }).catch(() => {});

    setIsResearching(false);
    navigate('/research');
  };

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1040, paddingBottom: 88 }}>
      {/* Header */}
      <div style={{ marginBottom: 28, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', background: 'var(--primary-light)', borderRadius: 999, fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginBottom: 12 }}>
          <Sparkles size={14} /> AI-Powered Live Travel Research Engine
        </div>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 'clamp(24px, 3.5vw, 34px)', fontWeight: 800, margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
          Plan & Research Your Next Trip
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 640, margin: '0 auto' }}>
          TripMate AI generates real-time transit options, verified hotel areas, authentic regional cuisines, and custom hour-by-hour itineraries tailored strictly to your route.
        </p>
      </div>

      {/* Main Research Form Card */}
      <div className="card planner-main-card" style={{ padding: 28, borderRadius: 24, boxShadow: '0 10px 30px -10px rgba(0,0,0,0.08)', marginBottom: 32 }}>
        <form onSubmit={handleStartResearch}>
          {/* Row 1: Origin & Destination */}
          <div className="planner-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>
                <Navigation size={15} color="var(--primary)" /> Departure From (Origin)
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Mumbai, Ahmedabad, Delhi"
                value={form.from}
                onChange={e => setForm({ ...form, from: e.target.value })}
                required
                style={{ padding: '12px 14px', borderRadius: 12 }}
              />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                Your departure city for flight, train & bus comparisons
              </span>
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>
                <MapPin size={15} color="#ef4444" /> Destination
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Bhavnagar, Goa, Jaipur, Mumbai"
                value={form.destination}
                onChange={e => setForm({ ...form, destination: e.target.value })}
                required
                style={{ padding: '12px 14px', borderRadius: 12 }}
              />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                We'll research verified stays, attractions & local food
              </span>
            </div>
          </div>

          {/* Row 2: Dates, Duration, Travelers, Budget */}
          <div className="planner-row-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 22 }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                <Calendar size={14} color="var(--primary)" /> Start Date
              </label>
              <input
                type="date"
                className="form-control"
                min={todayStr}
                value={form.startDate}
                onChange={handleStartDateChange}
                required
                style={{ borderRadius: 10, padding: '10px 12px' }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                <Calendar size={14} color="var(--primary)" /> Duration (Days)
              </label>
              <input
                type="number"
                min="1"
                max="14"
                className="form-control"
                value={form.durationDays}
                onChange={handleDurationChange}
                required
                style={{ borderRadius: 10, padding: '10px 12px' }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                <Users size={14} color="var(--primary)" /> Travelers
              </label>
              <input
                type="number"
                min="1"
                max="12"
                className="form-control"
                value={form.travelers}
                onChange={e => setForm({ ...form, travelers: Math.max(1, parseInt(e.target.value) || 1) })}
                required
                style={{ borderRadius: 10, padding: '10px 12px' }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                <Wallet size={14} color="#10b981" /> Target Budget (₹)
              </label>
              <input
                type="number"
                step="500"
                className="form-control"
                value={form.budget}
                onChange={e => setForm({ ...form, budget: Math.max(1000, parseInt(e.target.value) || 1000) })}
                placeholder="20000"
                required
                style={{ borderRadius: 10, padding: '10px 12px' }}
              />
            </div>
          </div>

          {/* Row 3: Travel Style Picker */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, display: 'block' }}>
              Select Travel Style
            </label>
            <div className="planner-styles-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {TRAVEL_STYLES.map(st => {
                const isSelected = form.style === st.id;
                return (
                  <div
                    key={st.id}
                    onClick={() => setForm({ ...form, style: st.id })}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 12,
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                      background: isSelected ? 'var(--primary-light)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontWeight: 800, fontSize: 15, color: isSelected ? 'var(--primary)' : 'var(--text-primary)' }}>
                        {st.label}
                      </span>
                      {isSelected && <Check size={16} color="var(--primary)" />}
                    </div>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {st.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 4: Interest Tags */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, display: 'block' }}>
              Trip Interests (Personalize sights & dining)
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {INTERESTS.map(int => {
                const isSelected = form.interests.includes(int);
                return (
                  <button
                    key={int}
                    type="button"
                    onClick={() => toggleInterest(int)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 600,
                      border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
                      background: isSelected ? 'var(--primary)' : 'var(--bg-surface)',
                      color: isSelected ? 'white' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                  >
                    {isSelected ? '✓ ' : '+ '} {int}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isResearching}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: 14,
              border: 'none',
              background: 'linear-gradient(135deg, #0284C7 0%, #075985 60%, #0B132B 100%)',
              color: 'white',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 16,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              cursor: isResearching ? 'not-allowed' : 'pointer',
              boxShadow: '0 8px 24px -4px rgba(2, 132, 199, 0.4), 0 0 16px rgba(6, 182, 212, 0.2)',
              transition: 'all 0.15s'
            }}
          >
            <Sparkles size={18} /> Research My Trip ✨
          </button>
        </form>
      </div>

      {/* Pop-up / Overlay for AI Research Loading */}
      {isResearching && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20
        }}>
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: 24,
            padding: 36,
            maxWidth: 520,
            width: '100%',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            border: '1px solid var(--border)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--primary-light)', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, marginBottom: 12 }}>
                ✈
              </div>
              <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 22, fontWeight: 800, margin: '0 0 6px 0' }}>
                Researching: {form.from} ➔ {form.destination}...
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Aggregating authoritative transit schedules, stays, attractions & dining
              </p>
            </div>

            {/* Checklist items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto', paddingRight: 6 }}>
              {RESEARCH_STEPS.map((step, idx) => {
                const isDone = completedSteps.includes(idx);
                const isCurrent = currentStepIndex === idx;

                return (
                  <div
                    key={step}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 12px',
                      borderRadius: 10,
                      background: isCurrent ? 'var(--primary-light)' : isDone ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                      color: isCurrent ? 'var(--primary)' : isDone ? '#10b981' : 'var(--text-muted)',
                      fontSize: 13,
                      fontWeight: isCurrent || isDone ? 700 : 400,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <span style={{ width: 18, textAlign: 'center', fontSize: 14 }}>
                      {isDone ? '✓' : isCurrent ? '⏳' : '○'}
                    </span>
                    <span>{step}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 900px) {
          .planner-row-4 {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 768px) {
          .planner-main-card {
            padding: 16px !important;
          }
          .planner-row-2 {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          .planner-styles-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 480px) {
          .planner-row-4 {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
