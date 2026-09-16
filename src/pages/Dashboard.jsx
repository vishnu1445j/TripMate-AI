import React from 'react';
import { Link } from 'react-router-dom';
import {
  Map, Receipt, TrendingUp, TrendingDown, Sparkles,
  PlaneTakeoff, Calendar, Users, Wallet, ArrowRight,
  Target, Clock, CheckCircle, AlertCircle
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useApp } from '../context/AppContext';

const CATEGORY_COLORS = {
  Transportation: '#2563EB',
  Accommodation: '#7C3AED',
  Food: '#D97706',
  Activities: '#059669',
  Shopping: '#DB2777',
  Miscellaneous: '#6B7280',
};

export default function Dashboard() {
  const { user, trips, expenses, activeTrip, monthlySpending } = useApp();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const totalTrips = trips.length;
  const completedTrips = trips.filter(t => t.status === 'completed');
  const totalSpending = completedTrips.reduce((acc, t) => acc + (t.actualCost || 0), 0);
  const totalSaved = completedTrips.reduce((acc, t) => acc + Math.max(0, (t.budget || 0) - (t.actualCost || 0)), 0);

  const activeTripExpenses = expenses.filter(e => e.tripId === activeTrip?.id);
  const spent = activeTripExpenses.reduce((a, e) => a + e.amount, 0);
  const remaining = (activeTrip?.budget || 0) - spent;
  const spentPct = activeTrip ? Math.min(100, Math.round((spent / activeTrip.budget) * 100)) : 0;

  // Category breakdown for pie chart
  const catData = Object.entries(
    activeTripExpenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const recentExpenses = activeTripExpenses.slice(0, 5);

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)' }}>
      {/* Header */}
      <div className="page-header">
        <h1 style={{ fontSize: 26 }}>{greeting} 👋, {user?.name?.split(' ')[0]}!</h1>
        <p style={{ color: 'var(--text-muted)' }}>Ready to plan your next adventure?</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Trips', value: totalTrips, icon: Map, color: 'var(--primary)', trend: '+2 this year', up: true },
          { label: 'Active Trip', value: activeTrip ? activeTrip.destination : 'None', icon: PlaneTakeoff, color: '#10B981', trend: activeTrip ? `${Math.ceil((new Date(activeTrip.endDate) - new Date()) / 86400000)} days left` : 'Plan one!', up: true },
          { label: 'Total Spending', value: `₹${totalSpending.toLocaleString('en-IN')}`, icon: Receipt, color: '#F59E0B', trend: 'Across all trips', up: null },
          { label: 'Total Saved', value: `₹${totalSaved.toLocaleString('en-IN')}`, icon: TrendingDown, color: '#10B981', trend: 'vs estimated', up: true },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div className="stat-label">{s.label}</div>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={18} color={s.color} />
              </div>
            </div>
            <div className="stat-value" style={{ fontSize: typeof s.value === 'string' && s.value.length > 10 ? 20 : 28 }}>{s.value}</div>
            <div className="stat-trend" style={{ color: s.up === true ? 'var(--success)' : s.up === false ? 'var(--danger)' : 'var(--text-muted)' }}>
              {s.up === true && <TrendingUp size={13} />}
              {s.up === false && <TrendingDown size={13} />}
              {s.trend}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Active Trip Card */}
          {activeTrip ? (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ position: 'relative' }}>
                <img
                  src={activeTrip.image || 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=800&q=70'}
                  alt={activeTrip.destination}
                  style={{ width: '100%', height: 160, objectFit: 'cover' }}
                  onError={e => { e.target.style.background = 'linear-gradient(135deg, #1677FF, #0A4BA8)'; e.target.src = ''; }}
                />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.6))' }} />
                <div style={{ position: 'absolute', top: 16, left: 16 }}>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', backdropFilter: 'blur(8px)' }}>
                    ● Active Trip
                  </span>
                </div>
                <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16, color: 'white' }}>
                  <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 700 }}>
                    {activeTrip.from ? `${activeTrip.from} ➔ ${activeTrip.destination}` : activeTrip.destination}
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.85, display: 'flex', gap: 12, marginTop: 2 }}>
                    <span>📅 {activeTrip.startDate} – {activeTrip.endDate}</span>
                    <span>👥 {activeTrip.travelers} travelers</span>
                  </div>
                </div>
              </div>
              <div style={{ padding: '20px 20px' }}>
                <div className="active-trip-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                  {[
                    { label: 'Budget', value: `₹${(activeTrip.budget || 0).toLocaleString('en-IN')}`, color: 'var(--text-primary)' },
                    { label: 'Spent', value: `₹${spent.toLocaleString('en-IN')}`, color: 'var(--warning)' },
                    { label: 'Remaining', value: `₹${remaining.toLocaleString('en-IN')}`, color: remaining >= 0 ? 'var(--success)' : 'var(--danger)' },
                  ].map(m => (
                    <div key={m.label} style={{ textAlign: 'center', padding: '10px 8px', background: 'var(--bg)', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{m.label}</div>
                      <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, color: m.color }}>{m.value}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                    <span>Budget Used</span><span style={{ fontWeight: 700, color: spentPct > 80 ? 'var(--danger)' : 'var(--text-primary)' }}>{spentPct}%</span>
                  </div>
                  <div className="progress-bar" style={{ height: 10 }}>
                    <div className={`progress-fill ${spentPct > 90 ? 'danger' : spentPct > 70 ? 'warning' : ''}`} style={{ width: `${spentPct}%` }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
                  <Link to="/expenses" className="btn btn-primary" style={{ flex: 1, minWidth: 130, textDecoration: 'none', justifyContent: 'center' }}>
                    <Receipt size={15} /> Add Expense
                  </Link>
                  <Link to="/compare" className="btn btn-secondary" style={{ flex: 1, minWidth: 130, textDecoration: 'none', justifyContent: 'center' }}>
                    View Analysis
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--primary-light)', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PlaneTakeoff size={28} color="var(--primary)" />
              </div>
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No Active Trip</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Plan your next adventure with AI-powered budgeting.</p>
              <Link to="/plan" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                <Sparkles size={16} /> Plan a Trip
              </Link>
            </div>
          )}

          {/* Monthly Spending Chart */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700 }}>Monthly Spending</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Last 6 months overview</p>
              </div>
              <span className="badge badge-primary">2024</span>
            </div>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySpending} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1677FF" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#1677FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 13 }}
                    formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Spending']}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#1677FF" strokeWidth={2.5} fill="url(#colorAmt)" dot={{ fill: '#1677FF', r: 4 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Spending Breakdown */}
          {catData.length > 0 && (
            <div className="card">
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Expense Breakdown</h3>
              <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={catData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {catData.map((entry, i) => (
                        <Cell key={i} fill={CATEGORY_COLORS[entry.name] || '#6B7280'} />
                      ))}
                    </Pie>
                    <Tooltip formatter={v => [`₹${v.toLocaleString('en-IN')}`, '']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {catData.map(c => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: CATEGORY_COLORS[c.name] || '#6B7280' }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{c.name}</span>
                    </div>
                    <span style={{ fontWeight: 600 }}>₹{c.value.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Expenses */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700 }}>Recent Expenses</h3>
              <Link to="/expenses" style={{ fontSize: 12, color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                View All <ArrowRight size={13} />
              </Link>
            </div>
            {recentExpenses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                No expenses recorded yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {recentExpenses.map(e => (
                  <div key={e.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}
                        className={`cat-${e.category.toLowerCase()}`}>
                        {e.category === 'Transportation' ? '🚌' : e.category === 'Accommodation' ? '🏨' : e.category === 'Food' ? '🍽️' : e.category === 'Activities' ? '🎯' : e.category === 'Shopping' ? '🛍️' : '📦'}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{e.description}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{e.date} · {e.paymentMethod}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--danger)' }}>-₹{e.amount.toLocaleString('en-IN')}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { to: '/plan', icon: Sparkles, label: 'Plan New Trip', desc: 'AI-powered itinerary', color: 'var(--primary)' },
                { to: '/expenses', icon: Receipt, label: 'Add Expense', desc: 'Track spending', color: '#F59E0B' },
                { to: '/ai', icon: Sparkles, label: 'AI Advisor', desc: 'Get smart tips', color: '#10B981' },
                { to: '/reports', icon: TrendingUp, label: 'View Reports', desc: 'Analytics & insights', color: '#8B5CF6' },
              ].map(a => (
                <Link key={a.to} to={a.to} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', textDecoration: 'none', background: 'var(--bg-card)', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.background = 'var(--bg)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}>
                  <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: `${a.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <a.icon size={17} color={a.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{a.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.desc}</div>
                  </div>
                  <ArrowRight size={14} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
