import React, { useState } from 'react';
import {
  TrendingDown,
  TrendingUp,
  BarChart2,
  Building,
  Plane,
  Utensils,
  ShoppingBag,
  Activity,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useApp } from '../context/AppContext';
import { PageHeader, StatCard, Card, Button } from '../components/ui';

const CAT_ICONS = {
  Transportation: Plane,
  Accommodation: Building,
  Food: Utensils,
  Activities: Activity,
  Shopping: ShoppingBag,
  Other: Layers,
};

export default function BudgetCompare() {
  const { trips } = useApp();
  const [selectedTrip, setSelectedTrip] = useState(trips[2]?.id || trips[0]?.id);

  const trip = trips.find((t) => t.id === selectedTrip);

  const chartData = trip
    ? Object.entries(trip.categories || {}).map(([key, val]) => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        estimated: val.estimated || 0,
        actual: val.actual || 0,
        diff: (val.actual || 0) - (val.estimated || 0),
      }))
    : [];

  const totalEst = chartData.reduce((a, c) => a + c.estimated, 0);
  const totalAct = chartData.reduce((a, c) => a + c.actual, 0);
  const totalDiff = totalAct - totalEst;

  return (
    <div
      className="page-content"
      style={{
        paddingTop: 'calc(var(--header-height, 72px) + 24px)',
        maxWidth: '1140px',
        margin: '0 auto',
        paddingLeft: 'clamp(16px, 4vw, 32px)',
        paddingRight: 'clamp(16px, 4vw, 32px)',
        paddingBottom: '88px',
        boxSizing: 'border-box',
      }}
    >
      <PageHeader
        eyebrow="VARIANCE LEDGER · AUDIT SUITE"
        title="Budget vs. Actual Variance"
        subtitle="Compare estimated target allowances against actual settled invoices across all categories."
        actions={
          <select
            className="form-input form-select"
            style={{
              width: 'auto',
              minWidth: '220px',
              height: '44px',
              minHeight: '44px',
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
              fontSize: '0.8125rem',
              fontWeight: 600,
            }}
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
          >
            {trips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.destination} ({t.startDate})
              </option>
            ))}
          </select>
        }
      />

      {/* 3 Variance Summary Stat Cards */}
      <div
        className="stats-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        <StatCard
          code="PLAN-TARGET"
          label="Total Estimated"
          value={totalEst}
          isCurrency={true}
          icon={BarChart2}
          trend="Planned expenditure ceiling"
        />

        <StatCard
          code="ACTUAL-SETTLED"
          label="Total Actual"
          value={totalAct}
          isCurrency={true}
          icon={BarChart2}
          trend={totalAct > totalEst ? 'Exceeded estimated target' : 'Within target boundary'}
          trendUp={totalAct <= totalEst ? true : false}
        />

        <StatCard
          code={totalDiff >= 0 ? 'DEFICIT-OVER' : 'SURPLUS-SAVED'}
          label={totalDiff >= 0 ? 'Over Budget' : 'Net Savings'}
          value={Math.abs(totalDiff)}
          isCurrency={true}
          icon={totalDiff >= 0 ? TrendingUp : TrendingDown}
          trend={totalDiff >= 0 ? 'Surplus variance (+)' : 'Retained capital (-) '}
          trendUp={totalDiff <= 0 ? true : false}
        />
      </div>

      {/* Bar Chart Card */}
      <Card variant="surface" style={{ padding: '28px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3
              style={{
                fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                fontSize: '1.25rem',
                fontWeight: 800,
                margin: 0,
              }}
            >
              Estimated vs. Actual — {trip?.destination}
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--tm-muted, #2D3E3A)', margin: '4px 0 0' }}>
              Side-by-side distribution per spending vertical
            </p>
          </div>
          <span
            style={{
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
              fontSize: '0.6875rem',
              fontWeight: 700,
              background: 'var(--tm-teal-soft, #DCEBE6)',
              color: 'var(--tm-teal-dark, #0B4A40)',
              padding: '3px 8px',
              borderRadius: '6px',
            }}
          >
            INR ₹
          </span>
        </div>

        <div style={{ height: '320px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              barCategoryGap="30%"
              barGap={6}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--tm-border, #D9E0DB)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: 'var(--tm-muted, #2D3E3A)', fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--tm-muted, #2D3E3A)', fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  background: '#FFFFFF',
                  border: '1px solid var(--tm-border, #D9E0DB)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  boxShadow: 'var(--shadow-card)',
                }}
                formatter={(v, name) => [
                  `₹${Number(v).toLocaleString('en-IN')}`,
                  name === 'estimated' ? 'Target Estimate' : 'Actual Settled',
                ]}
              />
              <Legend
                formatter={(v) => (
                  <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                    {v === 'estimated' ? 'Target Estimate' : 'Actual Settled'}
                  </span>
                )}
              />
              <Bar dataKey="estimated" name="estimated" fill="#BDC8C1" radius={[6, 6, 0, 0]} />
              <Bar dataKey="actual" name="actual" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={
                      entry.actual > entry.estimated
                        ? 'var(--tm-saffron, #E8961E)'
                        : 'var(--tm-teal-accent, #0E6B5C)'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
          {[
            ['#BDC8C1', 'Target Estimate'],
            ['var(--tm-teal-accent, #0E6B5C)', 'Under / On Budget'],
            ['var(--tm-saffron, #E8961E)', 'Over Budget (Saffron Alert)'],
          ].map(([c, l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--tm-muted, #2D3E3A)' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: c }} />
              <span>{l}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Itemized Category Breakdown List */}
      <Card variant="surface" style={{ padding: '28px' }}>
        <h3
          style={{
            fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
            fontSize: '1.25rem',
            fontWeight: 800,
            margin: '0 0 20px 0',
          }}
        >
          Detailed Category Journal
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {chartData.map((cat) => {
            const isOver = cat.diff > 0;
            const isEven = cat.diff === 0;
            const isUnder = cat.diff < 0;
            const maxVal = Math.max(cat.estimated, cat.actual) || 1;
            const estPct = (cat.estimated / maxVal) * 100;
            const actPct = (cat.actual / maxVal) * 100;
            const CatIcon = CAT_ICONS[cat.name] || Layers;

            return (
              <div
                key={cat.name}
                style={{
                  padding: '16px 18px',
                  borderRadius: '16px',
                  border: '1px solid var(--tm-border, #D9E0DB)',
                  background: '#FFFFFF',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '10px',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: 'var(--tm-teal-soft, #DCEBE6)',
                        color: 'var(--tm-teal-accent, #0E6B5C)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CatIcon size={16} strokeWidth={2.2} />
                    </div>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: '0.9375rem',
                        fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                      }}
                    >
                      {cat.name}
                    </span>

                    {isOver && (
                      <span
                        style={{
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          background: 'var(--tm-saffron-soft, #FDF1DE)',
                          color: 'var(--tm-saffron-text, #8A4E00)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                        }}
                      >
                        +₹{cat.diff.toLocaleString('en-IN')} OVER
                      </span>
                    )}

                    {isUnder && (
                      <span
                        style={{
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          background: 'var(--tm-teal-soft, #DCEBE6)',
                          color: 'var(--tm-teal-dark, #0B4A40)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                        }}
                      >
                        -₹{Math.abs(cat.diff).toLocaleString('en-IN')} SAVED
                      </span>
                    )}
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--tm-muted, #2D3E3A)',
                        fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      }}
                    >
                      Est: ₹{cat.estimated.toLocaleString('en-IN')}
                    </div>
                    <div
                      className="num-tabular"
                      style={{
                        fontSize: '0.9375rem',
                        fontWeight: 800,
                        color: isOver ? 'var(--tm-saffron-text, #8A4E00)' : 'var(--tm-teal-accent, #0E6B5C)',
                        fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      }}
                    >
                      Act: ₹{cat.actual.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Comparative progress bars */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        minWidth: '60px',
                        fontSize: '0.6875rem',
                        color: 'var(--tm-muted, #2D3E3A)',
                        fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      }}
                    >
                      TARGET
                    </span>
                    <div style={{ flex: 1, height: '6px', background: 'var(--tm-bg, #F4F6F1)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ width: `${estPct}%`, height: '100%', background: '#BDC8C1', borderRadius: '9999px' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        minWidth: '60px',
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        color: isOver ? 'var(--tm-saffron-text, #8A4E00)' : 'var(--tm-teal-accent, #0E6B5C)',
                        fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      }}
                    >
                      ACTUAL
                    </span>
                    <div style={{ flex: 1, height: '8px', background: 'var(--tm-bg, #F4F6F1)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div
                        className={isOver ? 'over-budget-pulse' : ''}
                        style={{
                          width: `${actPct}%`,
                          height: '100%',
                          background: isOver ? 'var(--tm-saffron, #E8961E)' : 'var(--tm-teal-accent, #0E6B5C)',
                          borderRadius: '9999px',
                          transition: 'width 0.6s ease-out',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
