import React from 'react';
import { Link } from 'react-router-dom';
import {
  Map,
  Receipt,
  TrendingDown,
  Sparkles,
  PlaneTakeoff,
  Plane,
  ArrowRight,
  TrendingUp,
  Calendar,
  Users,
  Compass,
  CreditCard,
  Building,
  Utensils,
  ShoppingBag,
  Activity,
  Layers
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useApp } from '../context/AppContext';
import { PageHeader, StatCard, Card, Button, BudgetBar } from '../components/ui';

// Cohesive Boarding Pass & Ledger Palette for Categories
const CATEGORY_COLORS = {
  Transportation: '#0E6B5C', // Teal accent
  Accommodation: '#0B4A40', // Dark teal
  Food: '#E8961E',          // Saffron highlight
  Activities: '#2E9A86',    // Mid teal
  Shopping: '#2D3E3A',      // Muted text
  Miscellaneous: '#7D8E89', // Neutral border/slate
};

const CATEGORY_ICONS = {
  Transportation: Plane,
  Accommodation: Building,
  Food: Utensils,
  Activities: Activity,
  Shopping: ShoppingBag,
  Miscellaneous: Layers,
};

export default function Dashboard() {
  const { user, trips, expenses, activeTrip, monthlySpending } = useApp();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const totalTrips = trips.length;
  const completedTrips = trips.filter((t) => t.status === 'completed');
  const totalSpending = completedTrips.reduce((acc, t) => acc + (t.actualCost || 0), 0);
  const totalSaved = completedTrips.reduce(
    (acc, t) => acc + Math.max(0, (t.budget || 0) - (t.actualCost || 0)),
    0
  );

  const activeTripExpenses = expenses.filter((e) => e.tripId === activeTrip?.id);
  const spent = activeTripExpenses.reduce((a, e) => a + e.amount, 0);
  const remaining = (activeTrip?.budget || 0) - spent;

  // Category breakdown for pie chart
  const catData = Object.entries(
    activeTripExpenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const recentExpenses = activeTripExpenses.slice(0, 5);

  return (
    <div
      className="page-content"
      style={{
        paddingTop: 'calc(var(--header-height, 72px) + 24px)',
        paddingBottom: '48px',
        maxWidth: '1240px',
        margin: '0 auto',
        paddingLeft: 'clamp(16px, 4vw, 32px)',
        paddingRight: 'clamp(16px, 4vw, 32px)',
        boxSizing: 'border-box',
      }}
    >
      {/* Editorial Header */}
      <PageHeader
        eyebrow="EXPEDITION OVERVIEW · LEDGER INTELLIGENCE"
        title={`${greeting}, ${user?.name?.split(' ')[0] || 'Traveler'}!`}
        subtitle="Live tracking across your active expeditions, category budgets, and financial variances."
        actions={
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button to="/plan" variant="primary" size="md" icon={PlaneTakeoff}>
              Plan Trip
            </Button>
            <Button to="/expenses" variant="secondary" size="md" icon={Receipt}>
              Log Expense
            </Button>
          </div>
        }
      />

      {/* 4 Stat Cards Grid with 1.6s Count-up */}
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
          code="TRIP-CNT"
          label="Total Expeditions"
          value={totalTrips}
          icon={Map}
          trend="+2 planned this quarter"
          trendUp={true}
        />

        <StatCard
          code="ACTIVE-DEST"
          label="Active Expedition"
          value={activeTrip ? activeTrip.destination : 'None'}
          icon={PlaneTakeoff}
          trend={
            activeTrip
              ? `${Math.max(0, Math.ceil((new Date(activeTrip.endDate) - new Date()) / 86400000))} days remaining`
              : 'Launch new trip'
          }
          trendUp={activeTrip ? true : null}
        />

        <StatCard
          code="EXP-TOTAL"
          label="Total Spending"
          value={totalSpending}
          isCurrency={true}
          icon={Receipt}
          trend="Settled across trips"
          trendUp={null}
        />

        <StatCard
          code="SAVINGS-EST"
          label="Total Saved"
          value={totalSaved}
          isCurrency={true}
          icon={TrendingDown}
          trend="vs AI estimated ceiling"
          trendUp={true}
        />
      </div>

      {/* Main Grid: Active Trip + Charts & Ledger */}
      <div
        className="dashboard-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 540px), 1fr))',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Active Trip: Boarding-Pass Ledger Card */}
          {activeTrip ? (
            <Card
              variant="surface"
              style={{
                padding: '0',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {/* Boarding-pass Header Strip */}
              <div
                style={{
                  background: 'var(--tm-dark-bg, #0F1F1C)',
                  color: '#FFFFFF',
                  padding: '24px 24px 20px',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.6875rem',
                      letterSpacing: '0.12em',
                      color: 'var(--tm-teal-soft, #DCEBE6)',
                      fontWeight: 700,
                    }}
                  >
                    ACTIVE BOARDING PASS · ROUTE
                  </div>
                  <span
                    style={{
                      background: 'rgba(14, 107, 92, 0.3)',
                      color: 'var(--tm-teal-soft, #DCEBE6)',
                      border: '1px solid var(--tm-teal-mid, #2E9A86)',
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                    }}
                  >
                    IN PROGRESS
                  </span>
                </div>

                {/* Route codes with dashed line */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                        fontSize: '1.75rem',
                        fontWeight: 800,
                        lineHeight: 1,
                      }}
                    >
                      {activeTrip.from ? activeTrip.from.slice(0, 3).toUpperCase() : 'DEP'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--tm-dark-body, #D5E2DF)', marginTop: '2px' }}>
                      {activeTrip.from || 'Origin'}
                    </div>
                  </div>

                  <div style={{ flex: 1, position: 'relative', textAlign: 'center' }}>
                    <div
                      style={{
                        borderTop: '2px dashed var(--tm-dark-border, #2E4540)',
                        width: '100%',
                        position: 'absolute',
                        top: '50%',
                        transform: 'translateY(-50%)',
                      }}
                    />
                    <div className="ambient-plane-route" style={{ position: 'relative', zIndex: 1, color: 'var(--tm-saffron, #E8961E)' }}>
                      <Plane size={16} strokeWidth={2.4} />
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                        fontSize: '1.75rem',
                        fontWeight: 800,
                        lineHeight: 1,
                        color: 'var(--tm-teal-soft, #DCEBE6)',
                      }}
                    >
                      {activeTrip.destination.slice(0, 3).toUpperCase()}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--tm-dark-body, #D5E2DF)', marginTop: '2px' }}>
                      {activeTrip.destination}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    marginTop: '16px',
                    fontSize: '0.75rem',
                    color: 'var(--tm-dark-body, #D5E2DF)',
                    fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Calendar size={13} /> {activeTrip.startDate} – {activeTrip.endDate}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Users size={13} /> {activeTrip.travelers} Travelers
                  </span>
                </div>
              </div>

              {/* Lower Details: BudgetBar & Actions */}
              <div style={{ padding: '24px' }}>
                <div style={{ marginBottom: '18px' }}>
                  <BudgetBar
                    spent={spent}
                    total={activeTrip.budget || 20000}
                    height={10}
                    showLabels
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <Button to="/expenses" variant="primary" size="md" style={{ flex: 1 }}>
                    Add Expense
                  </Button>
                  <Button to="/compare" variant="secondary" size="md" style={{ flex: 1 }}>
                    Budget Variance
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card
              variant="surface"
              style={{
                textAlign: 'center',
                padding: '48px 24px',
                border: '2px dashed var(--tm-border, #D9E0DB)',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: 'var(--tm-teal-soft, #DCEBE6)',
                  margin: '0 auto 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--tm-teal-accent, #0E6B5C)',
                }}
              >
                <PlaneTakeoff size={26} strokeWidth={2.2} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  margin: '0 0 8px 0',
                }}
              >
                No Active Expedition
              </h3>
              <p style={{ color: 'var(--tm-muted, #2D3E3A)', margin: '0 auto 20px', maxWidth: '340px', fontSize: '0.875rem' }}>
                Generate an intelligent, day-by-day travel plan and strict spending ledger with Gemini AI.
              </p>
              <Button to="/plan" variant="primary" size="md" icon={Sparkles}>
                Plan an Expedition
              </Button>
            </Card>
          )}

          {/* Monthly Spending Trend AreaChart */}
          <Card variant="surface" style={{ padding: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                    fontSize: '1.125rem',
                    fontWeight: 800,
                    margin: 0,
                  }}
                >
                  Monthly Outflow Ledger
                </h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--tm-muted, #2D3E3A)', margin: '2px 0 0' }}>
                  Rolling 6-month expenditure velocity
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

            <div style={{ height: '210px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySpending} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorAmtTeal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0E6B5C" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0E6B5C" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--tm-border, #D9E0DB)" vertical={false} />
                  <XAxis
                    dataKey="month"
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
                      borderRadius: '14px',
                      fontSize: '12px',
                      boxShadow: 'var(--shadow-card)',
                      fontFamily: 'var(--font-mono)',
                    }}
                    formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Expenditure']}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#0E6B5C"
                    strokeWidth={2.5}
                    fill="url(#colorAmtTeal)"
                    dot={{ fill: '#0E6B5C', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Right Column: Breakdown & Recent Expenses */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Category Breakdown (PieChart) */}
          {catData.length > 0 && (
            <Card variant="surface" style={{ padding: '24px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                    fontSize: '1.125rem',
                    fontWeight: 800,
                    margin: 0,
                  }}
                >
                  Category Allocations
                </h3>
                <span
                  style={{
                    fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                    fontSize: '0.6875rem',
                    color: 'var(--tm-muted, #2D3E3A)',
                  }}
                >
                  ACTIVE TRIP
                </span>
              </div>

              <div style={{ height: '170px', width: '100%', marginBottom: '14px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={catData}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {catData.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={CATEGORY_COLORS[entry.name] || '#0E6B5C'}
                          stroke="#FFFFFF"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#FFFFFF',
                        border: '1px solid var(--tm-border, #D9E0DB)',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontFamily: 'var(--font-mono)',
                      }}
                      formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Categorical List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {catData.map((c) => (
                  <div
                    key={c.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.8125rem',
                      padding: '6px 8px',
                      borderRadius: '8px',
                      background: 'var(--tm-bg, #F4F6F1)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: CATEGORY_COLORS[c.name] || '#0E6B5C',
                          display: 'inline-block',
                        }}
                      />
                      <span style={{ color: 'var(--tm-ink, #0F1F1C)', fontWeight: 500 }}>{c.name}</span>
                    </div>
                    <span
                      className="num-tabular"
                      style={{
                        fontWeight: 700,
                        color: 'var(--tm-ink, #0F1F1C)',
                        fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      }}
                    >
                      ₹{c.value.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Recent Expenses List */}
          <Card variant="surface" style={{ padding: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                    fontSize: '1.125rem',
                    fontWeight: 800,
                    margin: 0,
                  }}
                >
                  Recent Journal Entries
                </h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--tm-muted, #2D3E3A)', margin: '2px 0 0' }}>
                  Audited transactions on file
                </p>
              </div>
              <Link
                to="/expenses"
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--tm-teal-accent, #0E6B5C)',
                  textDecoration: 'none',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                }}
              >
                LEDGER <ArrowRight size={13} />
              </Link>
            </div>

            {recentExpenses.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '28px 0',
                  color: 'var(--tm-muted, #2D3E3A)',
                  fontSize: '0.875rem',
                }}
              >
                No entries recorded yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recentExpenses.map((e) => {
                  const CatIcon = CATEGORY_ICONS[e.category] || Receipt;
                  return (
                    <div
                      key={e.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '12px',
                        border: '1px solid var(--tm-border, #D9E0DB)',
                        background: '#FFFFFF',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '10px',
                            background: 'var(--tm-teal-soft, #DCEBE6)',
                            color: 'var(--tm-teal-accent, #0E6B5C)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <CatIcon size={16} strokeWidth={2.2} />
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--tm-ink, #0F1F1C)' }}>
                            {e.description}
                          </div>
                          <div
                            style={{
                              fontSize: '0.6875rem',
                              color: 'var(--tm-muted, #2D3E3A)',
                              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                            }}
                          >
                            {e.date} · {e.paymentMethod}
                          </div>
                        </div>
                      </div>

                      <div
                        className="num-tabular"
                        style={{
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontWeight: 700,
                          fontSize: '0.875rem',
                          color: '#DC2626',
                        }}
                      >
                        -₹{e.amount.toLocaleString('en-IN')}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
