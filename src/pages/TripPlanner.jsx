import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  MapPin,
  Calendar,
  Users,
  Wallet,
  Check,
  Navigation,
  ArrowRight,
  Plane,
  CheckCircle2,
  Clock,
  Circle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitialTripDates, cleanCityName } from '../services/travelResearchEngine';
import { userSearchAPI } from '../services/api';
import { PageHeader, Card, Button, Input } from '../components/ui';

const INTERESTS = [
  'Beaches',
  'Forts & History',
  'Food & Cafes',
  'Nature & Lakes',
  'Temples & Culture',
  'Local Markets',
  'Photography',
  'Nightlife'
];

const TRAVEL_STYLES = [
  { id: 'Budget', label: 'Budget', desc: 'Hostels / clean boutique stays, sleeper rail/bus, local street eateries' },
  { id: 'Standard', label: 'Standard', desc: 'Boutique hotels with pool, 3AC/flights, popular regional diners' },
  { id: 'Premium', label: 'Premium', desc: 'Luxury heritage resorts, direct flights, chef-led fine dining' }
];

const RESEARCH_STEPS = [
  'Analyzing your travel route & authoritative locations...',
  'Comparing bus schedules (Bharat, Eagle, Zingbus & VRL AC Sleeper)',
  'Comparing train schedules (IRCTC Superfast Express routes)',
  'Comparing flights & feeder air connectivity',
  'Researching verified hotel areas & boutique stays',
  'Finding verified hotel stays with live amenities',
  'Researching famous places & historic attractions',
  'Planning local transit (Auto-rickshaws vs Private Cabs)',
  'Estimating authentic food & regional dining budgets',
  'Estimating shopping & traditional craft markets',
  'Optimizing day-by-day hourly micro-itinerary',
  'Calculating complete budget with safety buffer'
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
      setForm((prev) => ({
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
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setForm((prev) => {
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
    const days = Math.max(1, Math.min(30, parseInt(e.target.value) || 1));
    setForm((prev) => {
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
      await new Promise((r) => setTimeout(r, 200));
      setCompletedSteps((prev) => [...prev, i]);
    }

    await new Promise((r) => setTimeout(r, 220));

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

    // Log search to user profile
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
    <div
      className="page-content"
      style={{
        paddingTop: 'calc(var(--header-height, 72px) + 24px)',
        maxWidth: '1040px',
        margin: '0 auto',
        paddingLeft: 'clamp(16px, 4vw, 32px)',
        paddingRight: 'clamp(16px, 4vw, 32px)',
        paddingBottom: '88px',
        boxSizing: 'border-box',
      }}
    >
      <PageHeader
        eyebrow="AUTONOMOUS TRIP GENERATOR"
        title="Plan & Research Your Expedition"
        subtitle="TripMate AI aggregates live Indian transit fares, hotel rates, regional dining, and micro-itineraries tailored strictly to your spending ceiling."
      />

      {/* Main Research Form Card */}
      <Card
        variant="surface"
        style={{
          padding: 'clamp(20px, 3.5vw, 36px)',
          boxShadow: 'var(--shadow-card)',
          marginBottom: '32px',
        }}
      >
        <form onSubmit={handleStartResearch}>
          {/* Row 1: Origin & Destination */}
          <div
            className="planner-row-2"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '18px',
              marginBottom: '20px',
            }}
          >
            <Input
              label="Departure From (Origin)"
              icon={Navigation}
              placeholder="e.g. Mumbai, Ahmedabad, Delhi"
              value={form.from}
              onChange={(e) => setForm({ ...form, from: e.target.value })}
              helpText="Your departure city for flight, train & bus comparisons"
              required
            />

            <Input
              label="Destination City"
              icon={MapPin}
              placeholder="e.g. Bhavnagar, Goa, Jaipur, Udaipur"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              helpText="Verified stays, attractions & local food will be analyzed"
              required
            />
          </div>

          {/* Row 2: Dates, Duration, Travelers, Budget */}
          <div
            className="planner-row-4"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <Input
              label="Start Date"
              icon={Calendar}
              type="date"
              min={todayStr}
              value={form.startDate}
              onChange={handleStartDateChange}
              required
            />

            <Input
              label="Duration (Days)"
              icon={Calendar}
              type="number"
              min="1"
              max="30"
              value={form.durationDays}
              onChange={handleDurationChange}
              required
            />

            <Input
              label="Travelers"
              icon={Users}
              type="number"
              min="1"
              max="16"
              value={form.travelers}
              onChange={(e) => setForm({ ...form, travelers: Math.max(1, parseInt(e.target.value) || 1) })}
              required
            />

            <Input
              label="Target Budget (₹)"
              icon={Wallet}
              type="number"
              step="500"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: Math.max(1000, parseInt(e.target.value) || 1000) })}
              placeholder="20000"
              required
            />
          </div>

          {/* Row 3: Travel Style Picker */}
          <div style={{ marginBottom: '26px' }}>
            <label
              style={{
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                fontSize: '0.8125rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--tm-muted, #2D3E3A)',
                marginBottom: '12px',
                display: 'block',
              }}
            >
              Select Travel Style
            </label>
            <div
              className="planner-styles-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                gap: '14px',
              }}
            >
              {TRAVEL_STYLES.map((st) => {
                const isSelected = form.style === st.id;
                return (
                  <div
                    key={st.id}
                    onClick={() => setForm({ ...form, style: st.id })}
                    style={{
                      padding: '16px 18px',
                      borderRadius: '16px',
                      border: `1.5px solid ${isSelected ? 'var(--tm-teal-accent, #0E6B5C)' : 'var(--tm-border, #D9E0DB)'}`,
                      background: isSelected ? 'var(--tm-teal-soft, #DCEBE6)' : '#FFFFFF',
                      cursor: 'pointer',
                      transition: 'all 0.18s ease',
                      boxShadow: isSelected ? '0 4px 14px rgba(14, 107, 92, 0.12)' : 'none',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '6px',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: '1rem',
                          fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                          color: isSelected ? 'var(--tm-teal-dark, #0B4A40)' : 'var(--tm-ink, #0F1F1C)',
                        }}
                      >
                        {st.label}
                      </span>
                      {isSelected && (
                        <div
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: 'var(--tm-teal-accent, #0E6B5C)',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Check size={13} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.8125rem',
                        color: isSelected ? 'var(--tm-teal-dark, #0B4A40)' : 'var(--tm-muted, #2D3E3A)',
                        lineHeight: 1.45,
                      }}
                    >
                      {st.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 4: Interest Tags */}
          <div style={{ marginBottom: '32px' }}>
            <label
              style={{
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                fontSize: '0.8125rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--tm-muted, #2D3E3A)',
                marginBottom: '12px',
                display: 'block',
              }}
            >
              Trip Interests (Personalize Sights & Activities)
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {INTERESTS.map((int) => {
                const isSelected = form.interests.includes(int);
                return (
                  <button
                    key={int}
                    type="button"
                    onClick={() => toggleInterest(int)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '9999px',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      fontFamily: 'var(--font-body, "DM Sans", sans-serif)',
                      border: `1px solid ${isSelected ? 'var(--tm-teal-accent, #0E6B5C)' : 'var(--tm-border, #D9E0DB)'}`,
                      background: isSelected ? 'var(--tm-teal-accent, #0E6B5C)' : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : 'var(--tm-ink, #0F1F1C)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      minHeight: '38px',
                    }}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    <span>{int}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full-width Submit Button */}
          <Button
            type="submit"
            disabled={isResearching}
            variant="primary"
            size="lg"
            icon={Sparkles}
            iconRight={ArrowRight}
            style={{ width: '100%', minHeight: '52px' }}
          >
            {isResearching ? 'Analyzing routes & live rates...' : 'Research & Plan My Expedition'}
          </Button>
        </form>
      </Card>

      {/* AI Research Loading Overlay */}
      {isResearching && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 31, 28, 0.75)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          aria-modal="true"
          role="dialog"
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '24px',
              padding: 'clamp(24px, 4vw, 36px)',
              maxWidth: '520px',
              width: '100%',
              boxShadow: '0 25px 60px -12px rgba(15, 31, 28, 0.35)',
              border: '1px solid var(--tm-border, #D9E0DB)',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: '22px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'var(--tm-teal-soft, #DCEBE6)',
                  color: 'var(--tm-teal-accent, #0E6B5C)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '14px',
                }}
              >
                <Plane size={28} strokeWidth={2.2} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                  fontSize: '1.35rem',
                  fontWeight: 800,
                  margin: '0 0 6px 0',
                  color: 'var(--tm-ink, #0F1F1C)',
                }}
              >
                Researching: {form.from} ➔ {form.destination}
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--tm-muted, #2D3E3A)', margin: 0 }}>
                Aggregating transit schedules, verified stays, attractions & dining
              </p>
            </div>

            {/* Steps checklist */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                maxHeight: '260px',
                overflowY: 'auto',
                paddingRight: '6px',
              }}
            >
              {RESEARCH_STEPS.map((step, idx) => {
                const isDone = completedSteps.includes(idx);
                const isCurrent = currentStepIndex === idx;

                return (
                  <div
                    key={step}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: isCurrent
                        ? 'var(--tm-teal-soft, #DCEBE6)'
                        : isDone
                        ? 'rgba(46, 154, 134, 0.08)'
                        : 'transparent',
                      color: isCurrent
                        ? 'var(--tm-teal-accent, #0E6B5C)'
                        : isDone
                        ? 'var(--tm-teal-dark, #0B4A40)'
                        : 'var(--tm-muted, #2D3E3A)',
                      fontSize: '0.8125rem',
                      fontWeight: isCurrent || isDone ? 600 : 400,
                      transition: 'all 0.18s ease',
                    }}
                  >
                    <span style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {isDone ? (
                        <CheckCircle2 size={16} strokeWidth={2.4} color="var(--tm-teal-accent, #0E6B5C)" />
                      ) : isCurrent ? (
                        <Clock size={16} strokeWidth={2.4} color="var(--tm-teal-accent, #0E6B5C)" />
                      ) : (
                        <Circle size={14} strokeWidth={1.8} color="#7D8E89" />
                      )}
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
