import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin, Calendar, Users, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';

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
  const { addTrip, showToast } = useApp();
  const [activeTab, setActiveTab] = useState(0);
  const [form, setForm] = useState({
    from: '', destination: '', startDate: '', endDate: '', travelers: 2, style: 'Standard'
  });
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const steps = [
    'Analyzing destination...',
    'Estimating transportation...',
    'Calculating accommodation...',
    'Optimizing your budget...',
    'Generating AI recommendations...',
  ];

  const handleGenerate = async () => {
    if (!form.destination || !form.startDate || !form.endDate) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const days = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));

    setLoading(true);
    setAiResult(null);

    // Simulate AI loading steps
    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      setLoadingStep(i);
    }

    await new Promise(r => setTimeout(r, 400));

    const baseCostPerDay = BASE_COSTS[form.style] || BASE_COSTS.Standard;
    const totalBase = baseCostPerDay * days * form.travelers;
    const ratios = CATEGORY_RATIOS[form.style];

    const categories = Object.fromEntries(
      Object.entries(ratios).map(([k, v]) => [k, Math.round(totalBase * v)])
    );

    const totalEstimated = Object.values(categories).reduce((a, b) => a + b, 0);
    const savings = Math.round(totalEstimated * 0.1);

    setAiResult({ destination: form.destination, days, travelers: form.travelers, style: form.style, categories, total: totalEstimated, savings });
    setLoading(false);
    setLoadingStep(0);
  };

  const handleSave = () => {
    if (!aiResult) return;
    addTrip({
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
  };

  const categoryLabels = {
    transportation: { label: 'Transportation', emoji: '🚌' },
    accommodation: { label: 'Accommodation', emoji: '🏨' },
    food: { label: 'Food & Dining', emoji: '🍽️' },
    activities: { label: 'Activities', emoji: '🎯' },
    shopping: { label: 'Shopping', emoji: '🛍️' },
    miscellaneous: { label: 'Miscellaneous', emoji: '📦' },
  };

  return (
    <div className="luxury-card" style={{ position: 'relative', overflow: 'visible', padding: 0, borderRadius: 20, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
      {/* Header & Ledger Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F2CA50', boxShadow: '0 0 8px #F2CA50' }} />
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Field Travel Ledger & Estimator
          </span>
          <span style={{ fontSize: 10, color: '#D4AF37', padding: '2px 6px', background: '#0E1317', border: '1px solid rgba(212,175,55,0.3)', borderRadius: 4, fontFamily: 'monospace' }}>
            SYS ID: #EXP-2025
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              style={{
                padding: '6px 12px',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderRadius: 6,
                cursor: 'pointer',
                transition: 'all 0.15s',
                ...(activeTab === i ? {
                  background: 'linear-gradient(135deg, #D4AF37 0%, #B89028 100%)',
                  color: '#0B0F12',
                  boxShadow: '0 0 12px rgba(212,175,55,0.35)',
                  border: 'none'
                } : {
                  background: '#0E1317',
                  color: '#94A3B8',
                  border: '1px solid rgba(255,255,255,0.06)'
                })
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: 24 }}>
        {!aiResult && !loading ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 12 }}>
              <div className="form-group">
                <label className="form-label">Departure City</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    placeholder="Mumbai, Delhi..."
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
                    placeholder="Goa, Manali, Singapore..."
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
              <div className="form-group">
                <label className="form-label">Start Date *</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="date"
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

            <button
              onClick={handleGenerate}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Sparkles size={18} /> Generate AI Plan ✨
            </button>
          </>
        ) : loading ? (
          <div className="ai-loading">
            <div className="ai-spinner" />
            <div>
              <div style={{ fontFamily: "'Plus Jakarta Sans'", fontWeight: 700, fontSize: 18, marginBottom: 8, color: 'var(--text-primary)' }}>✨ AI is planning your trip...</div>
              <div className="ai-step">{steps[loadingStep]}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {steps.map((_, i) => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: i <= loadingStep ? 'var(--primary)' : 'var(--border)', transition: 'background 0.3s' }} />
              ))}
            </div>
          </div>
        ) : aiResult ? (
          <div className="ai-result">
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--primary-light)', borderRadius: 999, fontSize: 12, fontWeight: 600, color: 'var(--primary)', marginBottom: 6 }}>
                  <Sparkles size={12} /> AI Estimate
                </div>
                <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {aiResult.destination} Trip
                </h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {aiResult.days} Days · {aiResult.travelers} Traveler{aiResult.travelers > 1 ? 's' : ''} · {aiResult.style}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>Total Estimate</div>
                <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 32, fontWeight: 800, color: 'var(--primary)' }}>
                  ₹{aiResult.total.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Categories */}
            <div style={{ marginBottom: 20 }}>
              {Object.entries(aiResult.categories).map(([key, amount]) => {
                const pct = Math.round((amount / aiResult.total) * 100);
                const cat = categoryLabels[key];
                return (
                  <div key={key} className="budget-category-row">
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                      {cat.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{cat.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>₹{amount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 36, textAlign: 'right' }}>{pct}%</div>
                  </div>
                );
              })}
            </div>

            {/* AI Recommendation */}
            <div style={{ background: 'linear-gradient(135deg, rgba(22,119,255,0.06), rgba(16,185,129,0.06))', border: '1px solid rgba(22,119,255,0.15)', borderRadius: 'var(--radius-md)', padding: 16, marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Sparkles size={16} color="var(--primary)" />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>AI Recommendation</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    Switching to a mid-range hotel could save approximately ₹{aiResult.savings.toLocaleString('en-IN')}. 
                    Consider visiting during weekdays for cheaper activity rates and local street food to reduce food costs by 20%.
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => { setAiResult(null); setLoading(false); }}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                ↺ Regenerate
              </button>
              <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1 }}>
                💾 Save Trip
              </button>
              <Link to="/research" className="btn btn-ghost" style={{ flex: 1, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                Detailed AI Research ➔
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
