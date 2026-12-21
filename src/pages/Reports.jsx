import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Download, FileText, Compass, Wallet, Receipt, PiggyBank, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const PALETTE = ['#0E6B5C', '#2E9A86', '#E8961E', '#0B4A40', '#6B9080', '#A4C3B2'];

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
  const isOverBudget = utilization > 100;

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1200 }}>
      <PageHeader
        eyebrow="AUDIT & LEDGER ANALYTICS"
        title="Travel Reports"
        subtitle="Comprehensive expenditure breakdown, category variance, and ledger audits across your journeys"
        actions={
          <>
            <Button variant="secondary" onClick={() => window.print()} icon={FileText}>
              Export PDF
            </Button>
            <Button variant="primary" icon={Download}>
              Download CSV
            </Button>
          </>
        }
      />

      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <StatCard
          label="Total Trips"
          value={trips.length}
          icon={Compass}
          color="var(--accent-teal)"
        />
        <StatCard
          label="Total Budget"
          value={totalBudget}
          prefix="₹"
          icon={Wallet}
          color="var(--ink)"
        />
        <StatCard
          label="Total Spent"
          value={totalActual}
          prefix="₹"
          icon={Receipt}
          color="var(--accent-teal)"
        />
        <StatCard
          label="Net Savings"
          value={Math.max(0, savings)}
          prefix="₹"
          icon={PiggyBank}
          color="var(--accent-teal)"
          trend={savings >= 0 ? { direction: 'up', text: `${Math.round((savings / (totalBudget || 1)) * 100)}% preserved` } : { direction: 'down', text: 'Over budget' }}
        />
      </div>

      {/* Budget Utilization Ledger Card */}
      <Card style={{ marginBottom: 28, padding: '24px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
              AGGREGATE RUN-RATE
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>
              Overall Budget Utilization
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Portfolio allocation against committed spending ceiling</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
              color: isOverBudget ? 'var(--saffron-text)' : 'var(--accent-teal)'
            }}>
              {utilization}%
            </div>
            <span style={{
              display: 'inline-block',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-pill)',
              background: isOverBudget ? 'var(--soft-saffron)' : 'var(--soft-teal)',
              color: isOverBudget ? 'var(--saffron-text)' : 'var(--accent-teal)',
              fontWeight: 700
            }}>
              {isOverBudget ? 'CEILING EXCEEDED' : 'WITHIN THRESHOLD'}
            </span>
          </div>
        </div>

        <div style={{
          height: 14,
          background: 'var(--bg-card-dark)',
          borderRadius: 'var(--radius-pill)',
          overflow: 'hidden',
          padding: 2,
          border: '1px solid var(--border)'
        }}>
          <div
            style={{
              height: '100%',
              borderRadius: 'var(--radius-pill)',
              width: `${Math.min(100, utilization)}%`,
              background: isOverBudget
                ? 'linear-gradient(90deg, var(--accent-teal), var(--saffron))'
                : 'linear-gradient(90deg, var(--accent-teal), var(--accent-teal-mid))',
              transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          <span>₹0</span>
          <span style={{
            color: savings >= 0 ? 'var(--accent-teal)' : 'var(--saffron-text)',
            fontWeight: 700
          }}>
            {savings >= 0
              ? `Preserved ₹${savings.toLocaleString('en-IN')} below target`
              : `Overrun by ₹${Math.abs(savings).toLocaleString('en-IN')}`}
          </span>
          <span>₹{totalBudget.toLocaleString('en-IN')}</span>
        </div>
      </Card>

      <div className="reports-charts-grid" style={{ marginBottom: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {/* Monthly Trend */}
        <Card style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>CHRONOLOGICAL LOG</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800, color: 'var(--ink)' }}>Monthly Spending Trend</h3>
            </div>
            <ArrowUpRight size={18} color="var(--accent-teal)" />
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySpending} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="rptGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0E6B5C" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0E6B5C" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 12, boxShadow: 'var(--shadow-md)', color: 'var(--ink)' }}
                  formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Expenditure']}
                />
                <Area type="monotone" dataKey="amount" stroke="#0E6B5C" strokeWidth={2.5} fill="url(#rptGrad)" dot={{ fill: '#0E6B5C', r: 4 }} activeDot={{ r: 6, fill: '#E8961E' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category Pie */}
        <Card style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>EXPENSE DISTRIBUTION</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800, color: 'var(--ink)' }}>Category Split</h3>
            </div>
          </div>
          {catData.length > 0 ? (
            <>
              <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={catData} cx="50%" cy="50%" outerRadius={72} innerRadius={38} paddingAngle={4} dataKey="value">
                      {catData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="var(--bg-surface)" strokeWidth={2} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 12 }}
                      formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Category Spend']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {catData.map((c, i) => (
                  <div key={c.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontSize: 12, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: PALETTE[i % PALETTE.length] }} />
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{c.name}</span>
                    </div>
                    <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>₹{c.value.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>No expense data logged yet</div>
          )}
        </Card>
      </div>

      {/* Estimated vs Actual (All Trips) */}
      <Card style={{ padding: '24px 28px' }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>VARIANCE AUDIT</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800, color: 'var(--ink)' }}>Estimated vs Actual — All Completed Trips</h3>
        </div>
        {compareData.length > 0 ? (
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 12, boxShadow: 'var(--shadow-md)' }}
                  formatter={v => [`₹${v.toLocaleString('en-IN')}`, '']}
                />
                <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'var(--font-mono)', paddingTop: 8 }} />
                <Bar dataKey="estimated" name="Planned" fill="#DCEBE6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual Ledger" fill="#0E6B5C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
            Complete your initial itineraries to generate historical variance comparisons.
          </div>
        )}
      </Card>
    </div>
  );
}

