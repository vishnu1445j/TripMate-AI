import React, { useState } from 'react';
import { TrendingDown, TrendingUp, Minus, BarChart2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { useApp } from '../context/AppContext';

export default function BudgetCompare() {
  const { trips } = useApp();
  const [selectedTrip, setSelectedTrip] = useState(trips[2]?.id || trips[0]?.id);

  const trip = trips.find(t => t.id === selectedTrip);

  const chartData = trip ? Object.entries(trip.categories || {}).map(([key, val]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    estimated: val.estimated || 0,
    actual: val.actual || 0,
    diff: (val.actual || 0) - (val.estimated || 0),
  })) : [];

  const totalEst = chartData.reduce((a, c) => a + c.estimated, 0);
  const totalAct = chartData.reduce((a, c) => a + c.actual, 0);
  const totalDiff = totalAct - totalEst;

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1100 }}>
      <div className="page-header-wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Budget vs Actual</h1>
          <p style={{ color: 'var(--text-muted)' }}>Compare your estimated and actual spending per category</p>
        </div>
        <select
          className="form-input form-select"
          style={{ width: 'auto', minWidth: 200, maxWidth: '100%' }}
          value={selectedTrip}
          onChange={e => setSelectedTrip(e.target.value)}
        >
          {trips.map(t => <option key={t.id} value={t.id}>{t.destination} ({t.startDate})</option>)}
        </select>
      </div>

      {/* Summary */}
      <div className="grid-responsive-3" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Estimated', value: totalEst, icon: BarChart2, color: 'var(--primary)' },
          { label: 'Total Actual', value: totalAct, icon: BarChart2, color: totalAct > totalEst ? 'var(--danger)' : 'var(--success)' },
          {
            label: totalDiff >= 0 ? 'Over Budget' : 'Savings',
            value: Math.abs(totalDiff),
            icon: totalDiff >= 0 ? TrendingUp : TrendingDown,
            color: totalDiff >= 0 ? 'var(--danger)' : 'var(--success)',
            badge: totalDiff >= 0 ? '⚠️ Over' : '✅ Under'
          },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div className="stat-label">{s.label}</div>
              {s.badge && <span className={`badge ${totalDiff >= 0 ? 'badge-danger' : 'badge-success'}`}>{s.badge}</span>}
            </div>
            <div className="stat-value" style={{ color: s.color }}>₹{s.value.toLocaleString('en-IN')}</div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, marginBottom: 20 }}>
          Estimated vs Actual — {trip?.destination}
        </h3>
        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="30%" barGap={4} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 12 }}
                formatter={(v, name) => [`₹${v.toLocaleString('en-IN')}`, name === 'estimated' ? 'Estimated' : 'Actual']}
              />
              <Legend formatter={v => v === 'estimated' ? 'Estimated' : 'Actual'} />
              <Bar dataKey="estimated" name="estimated" fill="#BFDBFE" radius={[6,6,0,0]} />
              <Bar dataKey="actual" name="actual" radius={[6,6,0,0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.actual > entry.estimated ? '#EF4444' : entry.actual === entry.estimated ? '#F59E0B' : '#10B981'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 12 }}>
          {[['#BFDBFE', 'Estimated'], ['#10B981', 'Under Budget'], ['#F59E0B', 'On Budget'], ['#EF4444', 'Over Budget']].map(([c, l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />{l}
            </div>
          ))}
        </div>
      </div>

      {/* Category-by-category breakdown */}
      <div className="card">
        <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Category Breakdown</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {chartData.map(cat => {
            const isOver = cat.diff > 0;
            const isEven = cat.diff === 0;
            const isUnder = cat.diff < 0;
            const maxVal = Math.max(cat.estimated, cat.actual);
            const estPct = maxVal ? (cat.estimated / maxVal) * 100 : 0;
            const actPct = maxVal ? (cat.actual / maxVal) * 100 : 0;

            return (
              <div key={cat.name} style={{ padding: '18px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 16 }}>
                      {cat.name === 'Transportation' ? '🚌' : cat.name === 'Accommodation' ? '🏨' : cat.name === 'Food' ? '🍽️' : cat.name === 'Activities' ? '🎯' : cat.name === 'Shopping' ? '🛍️' : '📦'}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{cat.name}</span>
                    {isOver && <span className="badge badge-danger">⬆ Over ₹{cat.diff.toLocaleString('en-IN')}</span>}
                    {isUnder && <span className="badge badge-success">⬇ Saved ₹{Math.abs(cat.diff).toLocaleString('en-IN')}</span>}
                    {isEven && cat.actual > 0 && <span className="badge badge-warning">= On Budget</span>}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Est: ₹{cat.estimated.toLocaleString('en-IN')}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: isOver ? 'var(--danger)' : 'var(--success)' }}>
                      Act: ₹{cat.actual.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 60 }}>Estimated</div>
                    <div style={{ flex: 1, height: 8, background: 'var(--bg-surface)', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${estPct}%`, height: '100%', background: '#BFDBFE', borderRadius: 999, transition: 'width 0.6s ease-out' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 60 }}>Actual</div>
                    <div style={{ flex: 1, height: 8, background: 'var(--bg-surface)', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${actPct}%`, height: '100%', background: isOver ? '#EF4444' : '#10B981', borderRadius: 999, transition: 'width 0.6s ease-out' }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
