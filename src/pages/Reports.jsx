import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Download, FileText, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';

const COLORS = ['#1677FF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function Reports() {
  const { monthlySpending, trips, expenses } = useApp();

  const catTotals = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});
  const catData = Object.entries(catTotals).map(([name, value]) => ({ name, value }));

  const completedTrips = trips.filter(t => t.status === 'completed');
  const compareData = completedTrips.flatMap(t =>
    Object.entries(t.categories || {}).map(([cat, v]) => ({ category: cat, trip: t.destination, estimated: v.estimated, actual: v.actual }))
  ).reduce((acc, item) => {
    const existing = acc.find(a => a.category === item.category);
    if (existing) {
      existing.estimated += item.estimated;
      existing.actual += item.actual;
    } else {
      acc.push({ category: item.category.charAt(0).toUpperCase() + item.category.slice(1), ...item });
    }
    return acc;
  }, []);

  const totalBudget = trips.reduce((a, t) => a + (t.budget || 0), 0);
  const totalActual = trips.reduce((a, t) => a + (t.actualCost || 0), 0);
  const utilization = totalBudget ? Math.round((totalActual / totalBudget) * 100) : 0;
  const savings = totalBudget - totalActual;

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1200 }}>
      <div className="page-header-wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Travel Reports 📊</h1>
          <p style={{ color: 'var(--text-muted)' }}>Analytics and insights across all your trips</p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <FileText size={15} /> Export PDF
          </button>
          <button className="btn btn-primary">
            <Download size={15} /> Download CSV
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Trips', value: trips.length, color: 'var(--primary)', icon: '✈️' },
          { label: 'Total Budget', value: `₹${totalBudget.toLocaleString('en-IN')}`, color: '#F59E0B', icon: '💰' },
          { label: 'Total Spent', value: `₹${totalActual.toLocaleString('en-IN')}`, color: '#EF4444', icon: '💸' },
          { label: 'Total Saved', value: `₹${Math.max(0, savings).toLocaleString('en-IN')}`, color: '#10B981', icon: '🎉' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div className="stat-label">{s.label}</div>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div className="stat-value" style={{ color: s.color, fontSize: typeof s.value === 'string' && s.value.length > 10 ? 20 : 26 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Budget Utilization */}
      <div className="card" style={{ marginBottom: 24, padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700 }}>Overall Budget Utilization</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>How well you managed your travel budgets</p>
          </div>
          <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 28, fontWeight: 800, color: utilization > 90 ? 'var(--danger)' : 'var(--success)' }}>
            {utilization}%
          </div>
        </div>
        <div className="progress-bar" style={{ height: 12 }}>
          <div className={`progress-fill ${utilization > 90 ? 'danger' : utilization > 75 ? 'warning' : ''}`} style={{ width: `${Math.min(100, utilization)}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
          <span>₹0</span>
          <span style={{ color: 'var(--success)', fontWeight: 600 }}>
            {savings > 0 ? `Saved ₹${savings.toLocaleString('en-IN')}!` : `Over by ₹${Math.abs(savings).toLocaleString('en-IN')}`}
          </span>
          <span>₹{totalBudget.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="reports-charts-grid" style={{ marginBottom: 24 }}>
        {/* Monthly Trend */}
        <div className="card">
          <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Monthly Spending Trend</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySpending} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="rptGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1677FF" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1677FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 12 }} formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Spending']} />
                <Area type="monotone" dataKey="amount" stroke="#1677FF" strokeWidth={2.5} fill="url(#rptGrad)" dot={{ fill: '#1677FF', r: 4 }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie */}
        <div className="card">
          <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Category Split</h3>
          {catData.length > 0 ? (
            <>
              <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={catData} cx="50%" cy="50%" outerRadius={75} paddingAngle={3} dataKey="value">
                      {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => [`₹${v.toLocaleString('en-IN')}`, '']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {catData.map((c, i) => (
                <div key={c.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontSize: 12, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{c.name}</span>
                  </div>
                  <span style={{ fontWeight: 600 }}>₹{c.value.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 13 }}>No expense data yet</div>
          )}
        </div>
      </div>

      {/* Estimated vs Actual (All Trips) */}
      <div className="card">
        <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Estimated vs Actual — All Trips</h3>
        {compareData.length > 0 ? (
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 12 }} formatter={v => [`₹${v.toLocaleString('en-IN')}`, '']} />
                <Legend />
                <Bar dataKey="estimated" name="Estimated" fill="#BFDBFE" radius={[4,4,0,0]} />
                <Bar dataKey="actual" name="Actual" fill="#1677FF" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            Complete some trips to see comparison data.
          </div>
        )}
      </div>
    </div>
  );
}
