import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, MapPin, Calendar, Users, ChevronDown, Check, ArrowRight, Plane, Bus, Hotel, Utensils, Compass, ShoppingBag, Package } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitialTripDates, cleanCityName } from '../services/travelResearchEngine';

const travelStyles = ['Budget', 'Standard', 'Premium'];
const tabs = ['Plan a Trip', 'Estimate Expenses', 'Track Expenses', 'AI Suggestions'];

const CATEGORY_RATIOS = {
  Budget: { transportation: 0.28, accommodation: 0.30, food: 0.22, activities: 0.12, shopping: 0.04, miscellaneous: 0.04 },
  Standard: { transportation: 0.24, accommodation: 0.32, food: 0.20, activities: 0.14, shopping: 0.06, miscellaneous: 0.04 },
  Premium: { transportation: 0.20, accommodation: 0.38, food: 0.18, activities: 0.14, shopping: 0.07, miscellaneous: 0.03 },
};

const BASE_COSTS = {
  Budget: 1500,
  Standard: 2500,
  Premium: 4500,
};

export default function TripPlannerCard() {
  const navigate = useNavigate();
  const { addTrip, showToast } = useApp();
  const [activeTab, setActiveTab] = useState(0);

  const todayStr = new Date().toISOString().split('T')[0];
  const initialDates = getInitialTripDates(2);

  const [form, setForm] = useState({
    from: 'Mumbai',
    destination: 'Bhavnagar',
    startDate: initialDates.startDate,
    endDate: initialDates.endDate,
    travelers: 2,
    style: 'Standard'
  });
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const steps = [
    'Validating departure and destination...',
    'Estimating transportation options...',
    'Calculating accommodation rates...',
    'Optimizing route and budget...',
    'Finalizing itinerary recommendations...',
  ];

  const handleGenerate = async () => {
    const fromCity = cleanCityName(form.from);
    const destCity = cleanCityName(form.destination);

    if (!destCity || !form.startDate || !form.endDate) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    if (fromCity && fromCity.toLowerCase() === destCity.toLowerCase()) {
      showToast('Departure and Destination cannot be the same city.', 'warning');
      return;
    }

    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const days = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));

    setLoading(true);
    setAiResult(null);

    // Simulate AI loading steps
    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 260));
      setLoadingStep(i);
    }

    await new Promise(r => setTimeout(r, 200));

    const baseCostPerDay = BASE_COSTS[form.style] || BASE_COSTS.Standard;
    const totalBase = baseCostPerDay * days * form.travelers;
    const ratios = CATEGORY_RATIOS[form.style];

    const categories = Object.fromEntries(
      Object.entries(ratios).map(([k, v]) => [k, Math.round(totalBase * v)])
    );

    const totalEstimated = Object.values(categories).reduce((a, b) => a + b, 0);
    const savings = Math.round(totalEstimated * 0.1);

    setAiResult({
      from: fromCity || 'Origin',
      destination: destCity,
      days,
      travelers: form.travelers,
      style: form.style,
      categories,
      total: totalEstimated,
      savings
    });
    setLoading(false);
    setLoadingStep(0);
  };

  const handleSave = () => {
    if (!aiResult) return;
    addTrip({
      from: aiResult.from,
      origin: aiResult.from,
      destination: aiResult.destination,
      startDate: form.startDate,
      endDate: form.endDate,
      travelers: aiResult.travelers,
      budget: aiResult.total,
      estimatedCost: aiResult.total,
      actualCost: 0,
      travelStyle: aiResult.style,
      categories: Object.fromEntries(Object.entries(aiResult.categories).map(([k,v]) => [k, { estimated: v, actual: 0 }])),
    });
    showToast(`Trip to ${aiResult.destination} saved!`, 'success');
  };

  const handleOpenDetailedResearch = () => {
    navigate(`/plan?from=${encodeURIComponent(form.from || 'Mumbai')}&destination=${encodeURIComponent(form.destination || 'Bhavnagar')}`);
  };

  const categoryLabels = {
    transportation: { label: 'Transportation', icon: Bus },
    accommodation: { label: 'Accommodation', icon: Hotel },
    food: { label: 'Food & Dining', icon: Utensils },
    activities: { label: 'Activities', icon: Compass },
    shopping: { label: 'Shopping', icon: ShoppingBag },
    miscellaneous: { label: 'Miscellaneous', icon: Package },
  };

  return (
    <div className="planner-card-wrapper" style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)',
      padding: 'clamp(18px, 3vw, 28px)',
      boxShadow: 'var(--shadow-lg)'
    }}>
      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: 6,
        padding: 4,
        background: 'var(--bg-surface)',
        borderRadius: 'var(--radius)',
        marginBottom: 24,
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch'
      }}>
        {tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(i); setAiResult(null); }}
            style={{
              flex: 1,
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 13,
              fontWeight: 600,
              background: activeTab === i ? 'var(--primary)' : 'transparent',
              color: activeTab === i ? 'white' : 'var(--text-secondary)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 0 && (
        <>
          {!aiResult && !loading ? (
            <>
              <div className="planner-inputs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 14 }}>
                <div className="form-group">
                  <label className="form-label">Departure From</label>
                  <div style={{ position: 'relative' }}>
                    <MapPin size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      placeholder="e.g. Mumbai, Delhi..."
                      value={form.from}
                      onChange={e => setForm(p => ({ ...p, from: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Destination *</label>
                  <div style={{ position: 'relative' }}>
                    <MapPin size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    <input
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      placeholder="e.g. Bhavnagar, Goa..."
                      value={form.destination}
                      onChange={e => setForm(p => ({ ...p, destination: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Travelers</label>
                  <div style={{ position: 'relative' }}>
                    <Users size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="number"
                      min="1" max="20"
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      value={form.travelers}
                      onChange={e => setForm(p => ({ ...p, travelers: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                </div>
              </div>

              <div className="planner-inputs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
                <div className="form-group">
                  <label className="form-label">Start Date *</label>
                  <div style={{ position: 'relative' }}>
                    <Calendar size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="date"
                      min={todayStr}
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      value={form.startDate}
                      onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">End Date *</label>
                  <div style={{ position: 'relative' }}>
                    <Calendar size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="date"
                      min={form.startDate || todayStr}
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      value={form.endDate}
                      onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Travel Style</label>
                  <select
                    className="form-input form-select"
                    value={form.style}
                    onChange={e => setForm(p => ({ ...p, style: e.target.value }))}
                  >
                    {travelStyles.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  onClick={handleGenerate}
                  className="btn btn-primary btn-lg"
                  style={{ flex: 1, minWidth: 200, justifyContent: 'center' }}
                >
                  <Sparkles size={18} /> Quick AI Estimate
                </button>
                <button
                  onClick={handleOpenDetailedResearch}
                  className="btn btn-secondary btn-lg"
                  style={{ justifyContent: 'center' }}
                >
                  Full Live Research <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : loading ? (
            <div style={{ textAlign: 'center', padding: '36px 16px' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--soft-teal)', color: 'var(--accent-teal)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <Plane size={22} />
              </div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: 18, fontWeight: 700 }}>
                {steps[loadingStep]}
              </h4>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Querying live routes, transit schedules and pricing
              </p>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', background: 'var(--soft-teal)', borderRadius: 'var(--radius-pill)', fontSize: 11, fontWeight: 700, color: 'var(--accent-teal)', marginBottom: 6 }}>
                    Route: {aiResult.from} ➔ {aiResult.destination}
                  </div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
                    Estimated Budget: ₹{aiResult.total.toLocaleString('en-IN')}
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {aiResult.days} Days · {aiResult.travelers} Travelers · {aiResult.style} Style
                  </div>
                </div>
                <button
                  onClick={() => setAiResult(null)}
                  className="btn btn-secondary btn-sm"
                >
                  Edit Inputs
                </button>
              </div>

              {/* Category Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 20 }}>
                {Object.entries(aiResult.categories).map(([k, val]) => {
                  const meta = categoryLabels[k] || { label: k, icon: Package };
                  const Icon = meta.icon;
                  return (
                    <div key={k} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Icon size={12} color="var(--accent-teal)" />
                        <span>{meta.label}</span>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginTop: 2, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                        ₹{val.toLocaleString('en-IN')}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1, minWidth: 160, justifyContent: 'center' }}>
                  <Check size={16} /> Save Trip
                </button>
                <button onClick={handleOpenDetailedResearch} className="btn btn-secondary" style={{ justifyContent: 'center' }}>
                  Open Detailed Research <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 1 && (
        <div style={{ textAlign: 'center', padding: '24px 16px' }}>
          <h4>Estimate Your Trip Expenses</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 480, margin: '0 auto 16px auto' }}>
            Compare actual transportation tickets, verified hotel prices, and dining costs.
          </p>
          <button onClick={handleOpenDetailedResearch} className="btn btn-primary">
            Explore Detailed Travel Research
          </button>
        </div>
      )}

      {activeTab === 2 && (
        <div style={{ textAlign: 'center', padding: '24px 16px' }}>
          <h4>Instant Expense Tracking</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 480, margin: '0 auto 16px auto' }}>
            Log and sync your transportation, food, and shopping receipts instantly.
          </p>
          <Link to="/expenses" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Go to Expenses Tracker
          </Link>
        </div>
      )}

      {activeTab === 3 && (
        <div style={{ textAlign: 'center', padding: '24px 16px' }}>
          <h4>AI Smart Travel Advisor</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 480, margin: '0 auto 16px auto' }}>
            Ask anything: "What's the best train from Mumbai to Bhavnagar?", "Best local food", or "How to save on hotel bookings".
          </p>
          <Link to="/ai" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Chat with AI Advisor
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .planner-inputs-grid {
            grid-template-columns: 1fr !important;
            gap: 10px !important;
          }
        }
      `}</style>
    </div>
  );
}
