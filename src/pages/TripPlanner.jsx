import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles, MapPin, Calendar, Users, Wallet, Check,
  Navigation, Utensils, Shield, ArrowRight, Plane
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const INTERESTS = ['Beaches', 'Forts & History', 'Water Sports', 'Food & Cafes', 'Nightlife', 'Local Markets', 'Photography', 'Nature'];
const TRAVEL_STYLES = [
  { id: 'Budget', label: 'Budget', desc: 'Hostels, sleeper/bus, local street eats' },
  { id: 'Standard', label: 'Standard', desc: 'Boutique hotels with pool, 3AC/flight, beach shacks' },
  { id: 'Premium', label: 'Premium', desc: 'Luxury resorts, direct flights, cliffside fine dining' }
];

const RESEARCH_STEPS = [
  'Analyzing your trip parameters...',
  '✓ Researching transportation options',
  '✓ Comparing bus options (Zingbus & VRL)',
  '✓ Comparing train options (IRCTC Superfast)',
  '✓ Comparing flights (IndiGo & Air India)',
  '✓ Checking hotel areas (Baga, Calangute, Vagator, Panaji)',
  '✓ Finding verified hotel stays',
  '✓ Researching famous places & attractions',
  '✓ Planning local transport (Scooter vs Taxi)',
  '✓ Estimating food & dining costs',
  '✓ Estimating shopping & market budgets',
  '✓ Optimizing day-by-day hourly itinerary',
  '✓ Calculating complete budget with safety buffer'
];

export default function TripPlanner() {
  const navigate = useNavigate();
  const location = useLocation();
  const { runNewTripResearch, showToast } = useApp();

  const [form, setForm] = useState({
    from: 'Bhavnagar, Gujarat',
    destination: 'Goa',
    startDate: '2025-03-20',
    endDate: '2025-03-22',
    durationDays: 2,
    travelers: 2,
    budget: 25000,
    style: 'Standard',
    interests: ['Beaches', 'Forts & History', 'Water Sports', 'Food & Cafes']
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const destParam = params.get('destination') || location.state?.destination;
    const budgetParam = params.get('budget') || location.state?.budget;
    const fromParam = params.get('from') || location.state?.from;
    
    if (destParam || budgetParam || fromParam) {
      setForm(prev => ({
        ...prev,
        ...(destParam ? { destination: destParam } : {}),
        ...(budgetParam ? { budget: Number(budgetParam) } : {}),
        ...(fromParam ? { from: fromParam } : {})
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

  const handleStartResearch = async (e) => {
    e.preventDefault();

    if (!form.from.trim() || !form.destination.trim()) {
      showToast('Please enter origin and destination.', 'warning');
      return;
    }

    setIsResearching(true);
    setCompletedSteps([]);
    setCurrentStepIndex(0);

    // Multi-step loading experience
    for (let i = 0; i < RESEARCH_STEPS.length; i++) {
      setCurrentStepIndex(i);
      await new Promise(r => setTimeout(r, 260));
      setCompletedSteps(prev => [...prev, i]);
    }

    await new Promise(r => setTimeout(r, 350));

    // Execute research in AppContext
    runNewTripResearch({
      from: form.from,
      destination: form.destination,
      startDate: form.startDate,
      endDate: form.endDate,
      durationDays: Number(form.durationDays) || 2,
      travelers: Number(form.travelers) || 2,
      budget: Number(form.budget) || 25000,
      style: form.style,
      interests: form.interests
    });

    setIsResearching(false);
    navigate('/research');
  };

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1040 }}>
      {/* Header */}
      <div style={{ marginBottom: 28, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', background: 'var(--primary-light)', borderRadius: 999, fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginBottom: 12 }}>
          <Sparkles size={14} /> AI-Powered Travel Research Engine
        </div>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 32, fontWeight: 800, margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
          Plan & Research Your Next Adventure
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 640, margin: '0 auto' }}>
          TripMate AI goes beyond basic math — we research flights, trains, hotel areas, hidden attractions, scooter rentals, and hourly itineraries tailored to your budget.
        </p>
      </div>

      {/* Main Research Form Card */}
      <div className="card" style={{ padding: 32, borderRadius: 24, boxShadow: '0 10px 30px -10px rgba(0,0,0,0.08)', marginBottom: 32 }}>
        <form onSubmit={handleStartResearch}>
          {/* Row 1: Origin & Destination */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>
                <Navigation size={15} color="var(--primary)" /> Departure From (Origin)
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Bhavnagar, Gujarat"
                value={form.from}
                onChange={e => setForm({ ...form, from: e.target.value })}
                required
                style={{ padding: '12px 14px', borderRadius: 12 }}
              />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                Origin airport/station for transit comparisons
              </span>
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>
                <MapPin size={15} color="#ef4444" /> Destination
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Goa, Manali, Jaipur"
                value={form.destination}
                onChange={e => setForm({ ...form, destination: e.target.value })}
                required
                style={{ padding: '12px 14px', borderRadius: 12 }}
              />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                We'll research areas, hotels & attractions
              </span>
            </div>
          </div>

          {/* Row 2: Dates, Duration, Travelers, Budget */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                <Calendar size={14} color="var(--primary)" /> Start Date
              </label>
              <input
                type="date"
                className="form-control"
                value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })}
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
                onChange={e => setForm({ ...form, durationDays: e.target.value })}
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
                max="10"
                className="form-control"
                value={form.travelers}
                onChange={e => setForm({ ...form, travelers: e.target.value })}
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
                onChange={e => setForm({ ...form, budget: e.target.value })}
                placeholder="25000"
                style={{ borderRadius: 10, padding: '10px 12px' }}
              />
            </div>
          </div>

          {/* Row 3: Travel Style Picker */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, display: 'block' }}>
              Select Travel Style
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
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
                      background: isSelected ? 'var(--primary-light)' : 'var(--bg)',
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
              Trip Interests (Customize your activities)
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
              fontFamily: "'Plus Jakarta Sans'",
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
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 800, margin: '0 0 6px 0' }}>
                Researching Your Trip to {form.destination}...
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Aggregating transit, accommodations, local rentals & attractions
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
    </div>
  );
}
