import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, Plane, Train, Bus, Car, Hotel, MapPin, Calendar, Users,
  Wallet, Check, CheckCircle2, ChevronRight, Star,
  Shield, Clock, Utensils, Lightbulb,
  ShoppingBag, SlidersHorizontal, AlertTriangle, ArrowRight,
  Bike, Ship, Coffee, UtensilsCrossed
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function TripResearch({ defaultTab = 'overview' }) {
  const navigate = useNavigate();
  const {
    researchParams,
    researchData,
    selectedTransport, chooseTransport,
    selectedHotel, chooseHotel,
    selectedLocalTransport, chooseLocalTransport,
    selectedFoodTier, chooseFoodTier,
    selectedAttractions, toggleAttraction,
    budgetCalculations,
    saveResearchAsTrip
  } = useApp();

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [transportFilter, setTransportFilter] = useState('All');
  const [attractionFilter, setAttractionFilter] = useState('All');
  const [attractionSort, setAttractionSort] = useState('recommended');

  if (!researchData) {
    return (
      <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 40px)', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--ink)' }}>No research loaded yet.</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Please launch research from the Plan Trip page.</p>
        <Link to="/plan" style={{ textDecoration: 'none' }}>
          <Button variant="primary">Go to Trip Planner</Button>
        </Link>
      </div>
    );
  }

  if (!budgetCalculations) {
    return (
      <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 40px)', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--ink)' }}>Recalculating…</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Updating budget calculations for your trip duration.</p>
      </div>
    );
  }

  const { from, destination, travelers, durationDays, budget } = researchParams;
  // 5a: Get interests and omit section when empty
  const interests = researchParams?.interests || researchData?.params?.interests || [];
  const p = budgetCalculations;

  // Filtered & Sorted Attractions
  const filteredAttractions = researchData.attractions.filter(att => {
    if (attractionFilter === 'All') return true;
    return att.category === attractionFilter;
  }).sort((a, b) => {
    if (attractionSort === 'recommended') return (b.aiRecommended ? 1 : 0) - (a.aiRecommended ? 1 : 0);
    if (attractionSort === 'popularity') return b.popularity - a.popularity;
    if (attractionSort === 'budget') return a.entryFee - b.entryFee;
    if (attractionSort === 'category') return a.category.localeCompare(b.category);
    return 0;
  });

  const handleSaveAndStartTracking = async () => {
    const createdTrip = await saveResearchAsTrip();
    if (createdTrip) {
      navigate(`/trips/${createdTrip.id}`);
    }
  };

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 20px)', paddingBottom: 80, maxWidth: 1240 }}>
      {/* Duration Clamped Warning */}
      {researchData.durationWasClamped && (
        <div style={{
          background: 'var(--soft-saffron)',
          border: '1px solid rgba(232, 150, 30, 0.3)',
          color: 'var(--saffron-text)',
          padding: '12px 18px',
          borderRadius: 'var(--radius)',
          fontSize: 13,
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: 'var(--font-mono)'
        }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span>Trip duration exceeds the 30-day limit and has been capped at 30 days.</span>
        </div>
      )}

      {/* Start Date Adjusted Warning */}
      {researchData.startDateWasAdjusted && (
        <div style={{
          background: 'var(--soft-teal)',
          border: '1px solid rgba(14, 107, 92, 0.3)',
          color: 'var(--accent-dark-teal)',
          padding: '12px 18px',
          borderRadius: 'var(--radius)',
          fontSize: 13,
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: 'var(--font-mono)'
        }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span>The selected start date was in the past and has been adjusted to an upcoming date.</span>
        </div>
      )}

      {/* Boarding Pass Header Banner */}
      <div className="legacy-on-dark" style={{
        background: 'var(--accent-dark-teal)',
        borderRadius: 'var(--radius-lg)',
        padding: '28px 32px',
        color: '#FFFFFF',
        marginBottom: 24,
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid var(--dark-section-divider)'
      }}>
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 12px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 'var(--radius-pill)',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              color: 'var(--accent-teal-mid)',
              marginBottom: 12
            }}>
              <Sparkles size={13} color="var(--saffron)" />
              <span>DETAILED AI RESEARCH · {destination.toUpperCase()}</span>
            </div>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(24px, 3vw, 36px)',
              fontWeight: 800,
              margin: '0 0 10px 0',
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              gap: 12
            }}>
              <span>{from || 'Bhavnagar'}</span>
              <ArrowRight size={24} color="var(--saffron)" />
              <span>{destination}</span>
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16, fontSize: 13, color: 'var(--dark-section-body)', fontFamily: 'var(--font-mono)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={15} color="var(--accent-teal-mid)" /> {durationDays} Days ({durationDays - 1} Nights)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} color="var(--accent-teal-mid)" /> {travelers} Travelers
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wallet size={15} color="var(--accent-teal-mid)" /> Target: ₹{Number(budget).toLocaleString('en-IN')}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: 'var(--radius-pill)', color: '#FFFFFF' }}>
                Style: {selectedFoodTier}
              </span>
            </div>
            {/* Interests tags row */}
            {interests && interests.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-teal-mid)', textTransform: 'uppercase' }}>INTERESTS:</span>
                {interests.map(interest => (
                  <span key={interest} style={{
                    fontSize: 11,
                    fontFamily: 'var(--font-mono)',
                    padding: '2px 10px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: '#FFFFFF'
                  }}>
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-teal-mid)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>RECOMMENDED TOTAL</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 800, color: '#FFFFFF', fontVariantNumeric: 'tabular-nums' }}>
                ₹{p.recommendedTotal.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: p.remainingBudget >= 0 ? 'var(--accent-teal-mid)' : 'var(--saffron)', fontWeight: 700 }}>
                {p.remainingBudget >= 0 ? `Surplus: ₹${p.remainingBudget.toLocaleString('en-IN')} under budget` : `Exceeds target by ₹${Math.abs(p.remainingBudget).toLocaleString('en-IN')}`}
              </div>
            </div>
            <Button
              variant="primary"
              onClick={handleSaveAndStartTracking}
              icon={CheckCircle2}
            >
              Save Trip & Track Ledger
            </Button>
          </div>
        </div>

        {/* Data transparency disclaimer badge */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--dark-section-divider)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontSize: 12, color: 'var(--dark-section-body)', fontFamily: 'var(--font-mono)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield size={14} color="var(--accent-teal-mid)" />
            <span><strong>Data Transparency:</strong> Heuristic estimates · verify before booking</span>
          </div>
          <div style={{ fontStyle: 'italic', opacity: 0.85 }}>
            *Prices and availability can change at booking time.
          </div>
        </div>
      </div>

      {/* Uncurated Destination Banner */}
      {researchData.isCurated === false && (
        <div style={{
          background: 'var(--soft-saffron)',
          border: '1px solid rgba(232, 150, 30, 0.3)',
          color: 'var(--saffron-text)',
          padding: '14px 20px',
          borderRadius: 'var(--radius)',
          fontSize: 13,
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          lineHeight: 1.5,
          fontFamily: 'var(--font-mono)'
        }}>
          <AlertTriangle size={20} style={{ flexShrink: 0, color: 'var(--saffron)' }} />
          <span>
            We don't have detailed local data for {destination} yet. These are rough estimates to help you budget — please verify specifics before booking.
          </span>
        </div>
      )}

      {/* Navigation Tabs Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px',
        background: 'var(--bg-surface)',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
        marginBottom: 28,
        overflowX: 'auto'
      }}>
        {[
          { id: 'overview', label: 'Overview & Budget Engine', icon: Wallet },
          { id: 'transport', label: 'Transportation', icon: Train, badge: selectedTransport?.type },
          { id: 'hotels', label: 'Hotels & Areas', icon: Hotel, badge: selectedHotel?.name?.slice(0, 14) },
          { id: 'attractions', label: 'Attractions (Best Places)', icon: MapPin },
          { id: 'itinerary', label: 'Hourly Itinerary', icon: Clock },
          { id: 'local', label: 'Local Transport', icon: Car, badge: selectedLocalTransport?.type?.split(' ')[0] },
          { id: 'food', label: 'Food & Dining', icon: Utensils, badge: selectedFoodTier },
          { id: 'shopping', label: 'Shopping Markets', icon: ShoppingBag },
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 16px',
                borderRadius: 'var(--radius-pill)',
                border: isSelected ? '1px solid var(--accent-teal)' : '1px solid transparent',
                background: isSelected ? 'var(--accent-teal)' : 'transparent',
                color: isSelected ? '#FFFFFF' : 'var(--text-muted)',
                fontWeight: isSelected ? 700 : 500,
                fontSize: 13,
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
                minHeight: 40
              }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span style={{
                  fontSize: 10,
                  padding: '2px 6px',
                  borderRadius: 'var(--radius-pill)',
                  background: isSelected ? 'rgba(255,255,255,0.2)' : 'var(--soft-teal)',
                  color: isSelected ? '#FFFFFF' : 'var(--accent-teal)',
                  fontWeight: 700
                }}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: OVERVIEW & BUDGET ENGINE */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* 3-Tier Budget Card */}
          <div className="grid-responsive-3" style={{ gap: 16 }}>
            {/* Minimum Budget */}
            <Card style={{ padding: 22, borderLeft: '4px solid var(--accent-teal-mid)' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-teal-mid)', textTransform: 'uppercase', marginBottom: 4 }}>
                ESTIMATED MINIMUM (FRUGAL)
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
                ₹{p.estimatedMinimum.toLocaleString('en-IN')}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.5 }}>
                Assumes train sleeper, budget local hostel/inn, street eats & free beach attractions.
              </p>
            </Card>

            {/* Recommended Budget */}
            <Card style={{ padding: 22, border: '2px solid var(--accent-teal)', background: 'var(--soft-teal)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-teal)', textTransform: 'uppercase' }}>
                  RECOMMENDED BUDGET
                </span>
                <span style={{
                  fontSize: 10,
                  fontFamily: 'var(--font-mono)',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--accent-teal)',
                  color: '#FFFFFF',
                  fontWeight: 700
                }}>
                  CURRENT CHOICE
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--accent-dark-teal)', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
                ₹{p.recommendedTotal.toLocaleString('en-IN')}
              </div>
              <p style={{ fontSize: 12, color: 'var(--accent-dark-teal)', marginTop: 6, lineHeight: 1.5 }}>
                Balanced comfort: 3AC train/flight, boutique hotel with pool, water sports & beach shacks.
              </p>
            </Card>

            {/* Maximum Budget */}
            <Card style={{ padding: 22, borderLeft: '4px solid var(--saffron)' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--saffron-text)', textTransform: 'uppercase', marginBottom: 4 }}>
                ESTIMATED MAXIMUM (PEAK)
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
                ₹{p.estimatedMaximum.toLocaleString('en-IN')}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.5 }}>
                Buffer for direct flight tickets, luxury resort, seafood dining & private car transfers.
              </p>
            </Card>
          </div>

          {/* Budget Utilization & Category Breakdown */}
          <Card style={{ padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>
                  Budget Engine & Category Allocation
                </h3>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  Target Budget: <strong>₹{Number(budget).toLocaleString('en-IN')}</strong> · Total Planned: <strong>₹{p.recommendedTotal.toLocaleString('en-IN')}</strong> ({p.budgetUtilization}%)
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  background: p.status === 'Within Budget' ? 'var(--soft-teal)' : 'var(--soft-saffron)',
                  color: p.status === 'Within Budget' ? 'var(--accent-teal)' : 'var(--saffron-text)'
                }}>
                  {p.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Visual multi-segmented progress bar */}
            <div style={{ display: 'flex', height: 16, borderRadius: 'var(--radius-pill)', overflow: 'hidden', marginBottom: 20, background: 'var(--bg-card-dark)', border: '1px solid var(--border)' }}>
              <div style={{ width: `${p.breakdownPercentages.transportation}%`, background: '#0E6B5C' }} title={`Transport: ₹${p.categories.transportation}`} />
              <div style={{ width: `${p.breakdownPercentages.accommodation}%`, background: '#0B4A40' }} title={`Hotel: ₹${p.categories.accommodation}`} />
              <div style={{ width: `${p.breakdownPercentages.localTransport}%`, background: '#2E9A86' }} title={`Local Transit: ₹${p.categories.localTransport}`} />
              <div style={{ width: `${p.breakdownPercentages.food}%`, background: '#6B9080' }} title={`Food: ₹${p.categories.food}`} />
              <div style={{ width: `${p.breakdownPercentages.activities}%`, background: '#E8961E' }} title={`Activities: ₹${p.categories.activities}`} />
              <div style={{ width: `${p.breakdownPercentages.shopping}%`, background: '#A4C3B2' }} title={`Shopping: ₹${p.categories.shopping}`} />
              <div style={{ width: `${p.breakdownPercentages.buffer}%`, background: '#2D3E3A' }} title={`Misc & Buffer: ₹${p.categories.miscellaneous + p.categories.emergencyBuffer}`} />
            </div>

            {/* Category Cards Grid */}
            <div className="grid-responsive-4" style={{ gap: 14 }}>
              {[
                { label: 'Transportation', value: p.categories.transportation, color: '#0E6B5C', sub: selectedTransport ? `${selectedTransport.type} (${selectedTransport.provider})` : 'Unselected', tab: 'transport' },
                { label: 'Hotel & Stay', value: p.categories.accommodation, color: '#0B4A40', sub: selectedHotel ? `${selectedHotel.name} (${selectedHotel.area})` : 'Unselected', tab: 'hotels' },
                { label: 'Local Transport', value: p.categories.localTransport, color: '#2E9A86', sub: selectedLocalTransport ? selectedLocalTransport.type : 'Unselected', tab: 'local' },
                { label: 'Food & Dining', value: p.categories.food, color: '#6B9080', sub: `${selectedFoodTier} Tier (${travelers} persons)`, tab: 'food' },
                { label: 'Sightseeing & Sports', value: p.categories.activities, color: '#E8961E', sub: `${selectedAttractions.length} chosen places`, tab: 'attractions' },
                { label: 'Shopping', value: p.categories.shopping, color: '#A4C3B2', sub: 'Cashews, Spices, Souvenirs', tab: 'shopping' },
                { label: 'Miscellaneous', value: p.categories.miscellaneous, color: '#2D3E3A', sub: 'Tolls, parking, entry tips', tab: 'overview' },
                { label: 'Emergency Buffer', value: p.categories.emergencyBuffer, color: '#2D3E3A', sub: '8% Safety cushion', tab: 'overview' },
              ].map(cat => (
                <div
                  key={cat.label}
                  onClick={() => setActiveTab(cat.tab)}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius)',
                    background: 'var(--bg-card-dark)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  className="card-hover"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color }} />
                    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{cat.label}</span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
                    ₹{cat.value.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cat.sub}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick AI Savings Advice Banner */}
          <div style={{
            background: 'var(--soft-teal)',
            border: '1px solid rgba(14, 107, 92, 0.2)',
            borderRadius: 'var(--radius)',
            padding: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-pill)',
                background: 'var(--accent-teal)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Lightbulb size={20} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 2px 0', fontSize: 15, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--accent-dark-teal)' }}>
                  Potential Savings Available: ₹{p.potentialSavings.toLocaleString('en-IN')}
                </h4>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--accent-dark-teal)' }}>
                  Renting an auto/scooter (₹400/day) + IRCTC Superfast 3AC train saves ₹5,200 compared to flights and tourist cabs.
                </p>
              </div>
            </div>
            <Link to="/ai" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" size="sm" icon={ChevronRight}>
                Ask AI Advisor for Savings
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: TRANSPORTATION COMPARISON & SELECTION */}
      {/* ========================================================================= */}
      {activeTab === 'transport' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, margin: '0 0 4px 0', color: 'var(--ink)' }}>
                Transportation Options ({from} ➔ {destination})
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Compare typical Bus fares, IRCTC Trains, Flights, and Ferry/Road connections. Click "Select Option" to apply to your trip budget.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <Shield size={14} color="var(--accent-teal)" />
              <span>Estimated typical fares · IRCTC, Bus & Flight routes</span>
            </div>
          </div>

          {/* Mode Filter Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { id: 'All', label: 'All Modes', count: researchData.transportOptions.length, Icon: null },
              { id: 'bus', label: 'Buses (Estimated)', count: researchData.transportOptions.filter(t => t.category === 'bus').length, Icon: Bus },
              { id: 'train', label: 'Trains (IRCTC)', count: researchData.transportOptions.filter(t => t.category === 'train').length, Icon: Train },
              { id: 'flight', label: 'Flights (Airways)', count: researchData.transportOptions.filter(t => t.category === 'flight').length, Icon: Plane },
              { id: 'car', label: 'Sea Ferry & Cab', count: researchData.transportOptions.filter(t => t.category === 'car').length, Icon: Ship },
            ].map(pill => {
              const isSelected = transportFilter === pill.id;
              if (pill.count === 0 && pill.id !== 'All') return null;
              const PillIcon = pill.Icon;
              return (
                <button
                  key={pill.id}
                  onClick={() => setTransportFilter(pill.id)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-pill)',
                    border: isSelected ? '1px solid var(--accent-teal)' : '1px solid var(--border)',
                    background: isSelected ? 'var(--accent-teal)' : 'var(--bg-surface)',
                    color: isSelected ? '#FFFFFF' : 'var(--text-muted)',
                    fontSize: 13,
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.15s ease'
                  }}
                >
                  {PillIcon && <PillIcon size={14} color={isSelected ? '#FFFFFF' : 'var(--accent-teal)'} />}
                  <span>{pill.label}</span>
                  <span style={{
                    fontSize: 11,
                    padding: '1px 6px',
                    borderRadius: 'var(--radius-pill)',
                    background: isSelected ? 'rgba(255,255,255,0.25)' : 'var(--bg-canvas)',
                    color: isSelected ? '#FFFFFF' : 'var(--text-muted)',
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Transport Cards Grid */}
          <div className="grid-responsive-2" style={{ gap: 18 }}>
            {researchData.transportOptions
              .filter(opt => transportFilter === 'All' || opt.category === transportFilter)
              .map(opt => {
                const isSelected = selectedTransport?.id === opt.id;
                const Icon = opt.category === 'flight' ? Plane : opt.category === 'train' ? Train : opt.category === 'bus' ? Bus : Car;

                return (
                  <div
                    key={opt.id}
                    className="card card-hover"
                    style={{
                      padding: 22,
                      borderRadius: 'var(--radius)',
                      border: isSelected ? '2px solid var(--accent-teal)' : '1px solid var(--border)',
                      position: 'relative',
                      background: isSelected ? 'rgba(14, 107, 92, 0.04)' : 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      {/* Top Badges */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 42,
                            height: 42,
                            borderRadius: 12,
                            background: 'var(--soft-teal)',
                            color: 'var(--accent-teal)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            <Icon size={20} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--ink)' }}>
                              {opt.provider}
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--accent-teal)', fontWeight: 600 }}>
                              {opt.busModel || opt.classType || opt.type}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          {opt.rating && (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                              padding: '3px 8px',
                              background: 'var(--soft-saffron)',
                              color: 'var(--saffron-text)',
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 700,
                              fontFamily: 'var(--font-mono)'
                            }}>
                              <Star size={12} fill="var(--saffron)" color="var(--saffron)" /> {opt.rating} {opt.reviewsCount ? `(${opt.reviewsCount.toLocaleString()})` : ''}
                            </span>
                          )}
                          {isSelected && (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '4px 10px',
                              background: 'var(--soft-teal)',
                              color: 'var(--accent-teal)',
                              borderRadius: 'var(--radius-pill)',
                              fontSize: 11,
                              fontWeight: 700
                            }}>
                              <Check size={12} /> Selected
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Schedule Status Header */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, fontSize: 11, color: 'var(--text-muted)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--saffron)', display: 'inline-block' }}></span>
                          Estimated Schedule · Verify before booking
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>{opt.source}</span>
                      </div>

                      {/* Timing Box */}
                      <div style={{ background: 'var(--bg-canvas)', padding: '14px', borderRadius: 12, marginBottom: 14, border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', fontFamily: 'var(--font-mono)' }}>{opt.departure}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{opt.departureLocation}</div>
                          </div>
                          <div style={{ textAlign: 'center', padding: '0 8px' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-teal)', fontFamily: 'var(--font-mono)' }}>{opt.duration}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>➔</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', fontFamily: 'var(--font-mono)' }}>{opt.arrival}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{opt.arrivalLocation}</div>
                          </div>
                        </div>

                        {opt.stops && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', borderTop: '1px dashed var(--border)', paddingTop: 6, marginTop: 6 }}>
                            <strong>Halts:</strong> {opt.stops}
                          </div>
                        )}
                      </div>

                      {/* Boarding Points (for Buses) */}
                      {opt.boardingPoints && opt.boardingPoints.length > 0 && (
                        <div style={{ marginBottom: 12, fontSize: 12 }}>
                          <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={13} color="var(--accent-teal)" /> Major Boarding Points ({from}):
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {opt.boardingPoints.slice(0, 4).map((bp, i) => (
                              <span key={i} style={{ padding: '2px 8px', borderRadius: 6, background: 'var(--bg-canvas)', border: '1px solid var(--border)', fontSize: 11, color: 'var(--ink)' }}>
                                {bp}
                              </span>
                            ))}
                            {opt.boardingPoints.length > 4 && (
                              <span style={{ padding: '2px 6px', fontSize: 11, color: 'var(--text-muted)' }}>
                                +{opt.boardingPoints.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Dropping Points (for Buses) */}
                      {opt.droppingPoints && opt.droppingPoints.length > 0 && (
                        <div style={{ marginBottom: 12, fontSize: 12 }}>
                          <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={13} color="var(--saffron-text)" /> Dropping Points ({destination}):
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {opt.droppingPoints.map((dp, i) => (
                              <span key={i} style={{ padding: '2px 8px', borderRadius: 6, background: 'var(--bg-canvas)', border: '1px solid var(--border)', fontSize: 11, color: 'var(--ink)' }}>
                                {dp}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Amenities Chips */}
                      {opt.amenities && opt.amenities.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
                          {opt.amenities.map((am, i) => (
                            <span key={i} style={{ padding: '3px 8px', borderRadius: 6, background: 'var(--soft-teal)', border: '1px solid rgba(14, 107, 92, 0.15)', fontSize: 11, color: 'var(--accent-teal)', fontWeight: 600 }}>
                              ✓ {am}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Pros & Considerations */}
                      <div style={{ fontSize: 12, marginBottom: 14 }}>
                        <div style={{ fontWeight: 700, color: 'var(--accent-teal)', marginBottom: 2 }}>Highlights:</div>
                        {opt.pros.map((pro, i) => (
                          <div key={i} style={{ color: 'var(--text-muted)', paddingLeft: 8, marginBottom: 2 }}>• {pro}</div>
                        ))}
                      </div>
                    </div>

                    {/* Price & Select Button */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--border)', marginTop: 8 }}>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total for {travelers} Travelers:</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 800, color: 'var(--accent-dark-teal)', fontVariantNumeric: 'tabular-nums' }}>
                          ₹{opt.totalPrice.toLocaleString('en-IN')}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>₹{opt.pricePerPerson.toLocaleString('en-IN')} / person</div>
                      </div>

                      <Button
                        variant={isSelected ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => chooseTransport(opt)}
                      >
                        {isSelected ? '✓ Selected' : 'Select Option'}
                      </Button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: HOTEL & AREA RESEARCH */}
      {/* ========================================================================= */}
      {activeTab === 'hotels' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Areas Section */}
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, margin: '0 0 4px 0', color: 'var(--ink)' }}>
              Where to Stay in {destination} (Area Guide)
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              Research the best neighborhoods based on distance to beaches, forts, nightlife, and budget ranges.
            </p>

            <div className="grid-responsive-4" style={{ gap: 14 }}>
              {researchData.hotelAreas.map(area => (
                <div key={area.id} className="card" style={{ padding: 16, borderTop: '3px solid var(--accent-teal)' }}>
                  <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 4, color: 'var(--ink)' }}>{area.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--accent-teal)', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>{area.vibe}</div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 8 }}>
                    {area.description}
                  </p>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                    <strong>Distance:</strong> {area.distanceToAttractions}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--accent-teal)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    Price: {area.priceRange}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Curated Hotels List */}
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, margin: '0 0 14px 0', color: 'var(--ink)' }}>
              Recommended Hotel Stays ({durationDays - 1} Nights)
            </h3>
            <div className="grid-responsive-2" style={{ gap: 18 }}>
              {researchData.hotelOptions.map(hotel => {
                const isSelected = selectedHotel?.id === hotel.id;

                return (
                  <div
                    key={hotel.id}
                    className="card card-hover"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 'var(--radius)',
                      border: isSelected ? '2px solid var(--accent-teal)' : '1px solid var(--border)',
                      background: isSelected ? 'rgba(14, 107, 92, 0.04)' : 'var(--bg-surface)',
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ position: 'relative', height: 180 }}>
                      <img
                        src={hotel.image}
                        alt={hotel.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(15, 31, 28, 0.85)', color: '#FFFFFF', padding: '4px 8px', borderRadius: 8, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--font-mono)' }}>
                        <Star size={13} fill="var(--saffron)" color="var(--saffron)" /> {hotel.rating} ({hotel.reviewsCount})
                      </div>
                      <div style={{ position: 'absolute', bottom: 12, left: 12, background: 'var(--bg-surface)', color: 'var(--ink)', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700, border: '1px solid var(--border)' }}>
                        {hotel.area}
                      </div>
                    </div>

                    <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                          <h4 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: 'var(--ink)' }}>{hotel.name}</h4>
                          <span className="badge badge-neutral">{hotel.category}</span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={13} color="var(--accent-teal)" />
                          <span>{hotel.distanceFromBeach} · Room: {hotel.roomType}</span>
                        </div>

                        {/* Amenities Chips */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                          {hotel.amenities.map(a => (
                            <span key={a} style={{ fontSize: 11, padding: '3px 8px', background: 'var(--bg-canvas)', borderRadius: 6, color: 'var(--ink)', border: '1px solid var(--border)' }}>
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>₹{hotel.pricePerNight}/night</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 800, color: 'var(--accent-dark-teal)', fontVariantNumeric: 'tabular-nums' }}>
                            ₹{hotel.totalStayPrice.toLocaleString('en-IN')} total
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--accent-teal)', fontWeight: 600 }}>{hotel.bookingBadge}</div>
                        </div>

                        <Button
                          variant={isSelected ? 'secondary' : 'primary'}
                          size="sm"
                          onClick={() => chooseHotel(hotel)}
                        >
                          {isSelected ? '✓ Selected Stay' : 'Select Hotel'}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: ATTRACTIONS & SIGHTSEEING ("BEST PLACES TO VISIT") */}
      {/* ========================================================================= */}
      {activeTab === 'attractions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, margin: '0 0 4px 0', color: 'var(--ink)' }}>
                Best Places to Visit in {destination}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Explore curated landmarks, heritage spots, scenic viewpoints, and cultural attractions in {destination}. Toggle places into your personal itinerary.
              </p>
            </div>

            {/* Sorting & Filter Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--ink)' }}>
                <SlidersHorizontal size={14} color="var(--accent-teal)" />
                <span style={{ fontWeight: 600 }}>Sort by:</span>
                <select
                  value={attractionSort}
                  onChange={e => setAttractionSort(e.target.value)}
                  style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12, background: 'var(--bg-surface)', color: 'var(--ink)', fontFamily: 'var(--font-sans)' }}
                >
                  <option value="recommended">AI Recommended</option>
                  <option value="popularity">Popularity</option>
                  <option value="budget">Budget (Entry Fee)</option>
                  <option value="category">Category</option>
                </select>
              </div>

              {/* Category Filter Pills */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['All', ...Array.from(new Set((researchData.attractions || []).map(a => a.category).filter(Boolean)))].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setAttractionFilter(cat)}
                    style={{
                      padding: '4px 12px',
                      borderRadius: 'var(--radius-pill)',
                      border: attractionFilter === cat ? '1px solid var(--accent-teal)' : '1px solid var(--border)',
                      fontSize: 12,
                      fontWeight: 600,
                      background: attractionFilter === cat ? 'var(--accent-teal)' : 'var(--bg-surface)',
                      color: attractionFilter === cat ? '#FFFFFF' : 'var(--text-muted)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid-responsive-3" style={{ gap: 18 }}>
            {filteredAttractions.map(att => {
              const isIncluded = selectedAttractions.includes(att.id);

              return (
                <div
                  key={att.id}
                  className="card card-hover"
                  style={{
                    borderRadius: 'var(--radius)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    border: isIncluded ? '2px solid var(--accent-teal)' : '1px solid var(--border)',
                    background: isIncluded ? 'rgba(14, 107, 92, 0.04)' : 'var(--bg-surface)'
                  }}
                >
                  <div style={{ position: 'relative', height: 160 }}>
                    <img src={att.image} alt={att.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(15, 31, 28, 0.85)', color: '#FFFFFF', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                      {att.category}
                    </div>
                    {att.aiRecommended && (
                      <div style={{ position: 'absolute', top: 10, right: 10, background: 'var(--accent-teal)', color: '#FFFFFF', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Sparkles size={11} /> AI Top Pick
                      </div>
                    )}
                  </div>

                  <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <h4 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 6px 0', color: 'var(--ink)' }}>{att.name}</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 10 }}>
                        {att.description}
                      </p>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} color="var(--accent-teal)" />
                        <span><strong>Duration:</strong> {att.idealDuration} · Best: {att.bestTimeToVisit}</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={12} color="var(--accent-teal)" />
                        <span><strong>Distance:</strong> {att.distanceFromBaga}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Entry Fee:</div>
                        <div style={{ fontWeight: 800, color: 'var(--ink)', fontSize: 14, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                          {att.entryFee === 0 ? 'FREE' : `₹${att.entryFee}/person`}
                        </div>
                      </div>

                      <Button
                        variant={isIncluded ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() => toggleAttraction(att.id)}
                      >
                        {isIncluded ? '✓ In Itinerary' : '+ Add Place'}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: HOURLY DAY-BY-DAY ITINERARY */}
      {/* ========================================================================= */}
      {activeTab === 'itinerary' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, margin: '0 0 4px 0', color: 'var(--ink)' }}>
              Day-by-Day Micro Itinerary ({durationDays} Days)
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
              Optimized for minimal travel time, opening hours, sunset timings, and realistic costs.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {researchData.itineraryDays.map(day => (
              <div key={day.day} className="card" style={{ padding: 24, borderRadius: 'var(--radius)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, borderBottom: '1px solid var(--border)', paddingBottom: 14 }}>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, margin: '0 0 2px 0', color: 'var(--ink)' }}>
                      {day.dateLabel}
                    </h3>
                    <span style={{ fontSize: 13, color: 'var(--accent-teal)', fontWeight: 600 }}>Theme: {day.theme}</span>
                  </div>
                  <span className="badge badge-primary" style={{ background: 'var(--soft-teal)', color: 'var(--accent-teal)', border: '1px solid rgba(14,107,92,0.2)', fontFamily: 'var(--font-mono)' }}>
                    {day.activities.length} Scheduled Stops
                  </span>
                </div>

                {/* Timeline items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'relative', paddingLeft: 12 }}>
                  {day.activities.map((act, idx) => (
                    <div
                      key={idx}
                      className="itinerary-item-grid"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '100px 1fr 140px',
                        gap: 16,
                        alignItems: 'start',
                        padding: '12px 16px',
                        borderRadius: 12,
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border)'
                      }}
                    >
                      {/* Time */}
                      <div style={{ fontWeight: 800, color: 'var(--accent-teal)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
                        {act.time}
                      </div>

                      {/* Content */}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--ink)' }}>{act.title}</span>
                          <span className="badge badge-neutral" style={{ fontSize: 10, fontFamily: 'var(--font-mono)' }}>{act.category}</span>
                        </div>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 6px 0', lineHeight: 1.5 }}>
                          {act.description}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 11, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Car size={13} color="var(--accent-teal)" />
                            <strong>Transit:</strong> {act.travelDistance} ({act.travelDuration})
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Lightbulb size={13} color="var(--saffron-text)" />
                            <em>{act.tips}</em>
                          </span>
                        </div>
                      </div>

                      {/* Cost */}
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Estimated Cost:</div>
                        <div style={{ fontWeight: 800, fontSize: 15, color: act.cost > 0 ? 'var(--ink)' : 'var(--accent-teal)', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                          {act.cost > 0 ? `₹${act.cost.toLocaleString('en-IN')}` : 'Included / Free'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: LOCAL TRANSPORT (SCOOTER / CAB / AUTO) */}
      {/* ========================================================================= */}
      {activeTab === 'local' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* AI Recommendation Notice */}
          <div style={{
            background: 'var(--soft-teal)',
            border: '1px solid rgba(14, 107, 92, 0.2)',
            borderRadius: 'var(--radius)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-pill)',
              background: 'var(--accent-teal)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Bike size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--accent-dark-teal)', fontFamily: 'var(--font-display)' }}>
                AI Local Transit Recommendation: {selectedLocalTransport?.type || 'Local Commute Pass'}
              </div>
              <div style={{ fontSize: 13, color: 'var(--accent-dark-teal)' }}>
                For a {durationDays}-day itinerary in {destination}, {selectedLocalTransport?.type || 'local transit'} offers optimal agility and saves up to <strong>40%</strong> compared to impromptu tourist taxis.
              </div>
            </div>
          </div>

          <div className="grid-responsive-2" style={{ gap: 16 }}>
            {researchData.localTransportOptions.map(loc => {
              const isSelected = selectedLocalTransport?.id === loc.id;

              return (
                <div
                  key={loc.id}
                  className="card card-hover"
                  style={{
                    padding: 20,
                    borderRadius: 'var(--radius)',
                    border: isSelected ? '2px solid var(--accent-teal)' : '1px solid var(--border)',
                    background: isSelected ? 'rgba(14, 107, 92, 0.04)' : 'var(--bg-surface)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--ink)' }}>{loc.type}</div>
                    {isSelected && (
                      <span className="badge badge-primary" style={{ background: 'var(--soft-teal)', color: 'var(--accent-teal)', border: '1px solid rgba(14,107,92,0.2)' }}>
                        Current Pick
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                    <div><strong>Daily Rent:</strong> ₹{loc.dailyCost}/day {loc.fuelCostPerDay > 0 && `+ ~₹${loc.fuelCostPerDay} fuel`}</div>
                    <div><strong>Speed in traffic:</strong> {loc.speedRating}</div>
                    <div><strong>AI Verdict:</strong> <span style={{ color: 'var(--accent-teal)', fontWeight: 600 }}>{loc.aiVerdict}</span></div>
                  </div>

                  <div style={{ fontSize: 12, marginBottom: 14 }}>
                    <div style={{ color: 'var(--accent-teal)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Check size={13} color="var(--accent-teal)" />
                      <span>{loc.pros}</span>
                    </div>
                    <div style={{ color: 'var(--saffron-text)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <AlertTriangle size={13} color="var(--saffron-text)" />
                      <span>{loc.cons}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Trip Total ({durationDays} Days):</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-dark-teal)', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                        ₹{loc.totalCostForTrip.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <Button
                      variant={isSelected ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => chooseLocalTransport(loc)}
                    >
                      {isSelected ? '✓ Selected' : 'Choose Transit'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: FOOD & DINING PLANNER */}
      {/* ========================================================================= */}
      {activeTab === 'food' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, margin: '0 0 4px 0', color: 'var(--ink)' }}>
                Food & Dining Planner
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                Choose your dining tier. Estimated based on {travelers} travelers across {durationDays} days.
              </p>
            </div>

            {/* Dining Tier Switcher */}
            <div style={{ display: 'flex', gap: 6, background: 'var(--bg-canvas)', padding: 4, borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)' }}>
              {['Budget', 'Standard', 'Premium'].map(tier => (
                <button
                  key={tier}
                  onClick={() => chooseFoodTier(tier)}
                  style={{
                    padding: '6px 16px',
                    borderRadius: 'var(--radius-pill)',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: 12,
                    background: selectedFoodTier === tier ? 'var(--accent-teal)' : 'transparent',
                    color: selectedFoodTier === tier ? '#FFFFFF' : 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {tier} Dining
                </button>
              ))}
            </div>
          </div>

          {/* Meals Breakdown for Selected Tier */}
          {researchData.foodPlanner[selectedFoodTier] && (
            <div className="grid-responsive-4" style={{ gap: 16 }}>
              {[
                { meal: 'Breakfast', data: researchData.foodPlanner[selectedFoodTier].breakfast, Icon: Coffee },
                { meal: 'Lunch', data: researchData.foodPlanner[selectedFoodTier].lunch, Icon: Utensils },
                { meal: 'Evening Snacks', data: researchData.foodPlanner[selectedFoodTier].eveningSnack, Icon: UtensilsCrossed },
                { meal: 'Dinner', data: researchData.foodPlanner[selectedFoodTier].dinner, Icon: Sparkles },
              ].map(item => {
                const MealIcon = item.Icon;
                return (
                  <div key={item.meal} className="card" style={{ padding: 18, borderRadius: 'var(--radius)' }}>
                    <div style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: 'var(--soft-teal)',
                      color: 'var(--accent-teal)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 12
                    }}>
                      <MealIcon size={20} />
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: 'var(--ink)' }}>{item.meal}</div>
                    <div style={{ fontSize: 13, color: 'var(--accent-teal)', fontWeight: 700, marginBottom: 6 }}>
                      {item.data.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 12 }}>
                      {item.data.examples}
                    </div>
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
                      ₹{item.data.cost}/person/day
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="card" style={{ padding: 20, background: 'var(--bg-canvas)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>Total Estimated Food Budget ({selectedFoodTier} Tier):</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  ₹{researchData.foodPlanner[selectedFoodTier]?.dailyPerPerson} per person/day × {travelers} travelers × {durationDays} days
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 800, color: 'var(--accent-dark-teal)', fontVariantNumeric: 'tabular-nums' }}>
                ₹{researchData.foodPlanner[selectedFoodTier]?.totalTripCost.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: SHOPPING & MARKETS */}
      {/* ========================================================================= */}
      {activeTab === 'shopping' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, margin: '0 0 4px 0', color: 'var(--ink)' }}>
              Shopping & Local Markets Guide
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
              Curated markets for authentic regional specialties, handicrafts, textiles, and souvenirs in {destination}.
            </p>
          </div>

          <div className="grid-responsive-3" style={{ gap: 16 }}>
            {(researchData.shoppingAreas || [
              {
                name: `${destination} Central Bazaar & Handicrafts`,
                location: `${destination} Main Market Area`,
                whatToBuy: `Traditional handlooms, regional spices, authentic sweets & craft souvenirs of ${destination}`,
                typicalSpend: '₹600 – ₹2,000',
                bestTime: '17:00 – 21:00 PM',
                bargainTip: 'Friendly bargaining is common in open city bazaars.'
              }
            ]).map(shop => (
              <div key={shop.name} className="card" style={{ padding: 20, borderRadius: 'var(--radius)' }}>
                <h4 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 4px 0', color: 'var(--ink)' }}>{shop.name}</h4>
                <div style={{ fontSize: 12, color: 'var(--accent-teal)', fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} color="var(--accent-teal)" />
                  <span>{shop.location}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink)', marginBottom: 8 }}>
                  <strong>What to buy:</strong> {shop.whatToBuy}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                  <strong>Typical spend:</strong> <span style={{ fontFamily: 'var(--font-mono)' }}>{shop.typicalSpend}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  <strong>Best time:</strong> {shop.bestTime}
                </div>
                <div style={{
                  background: 'var(--soft-teal)',
                  padding: '10px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  color: 'var(--accent-dark-teal)',
                  border: '1px solid rgba(14, 107, 92, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}>
                  <Lightbulb size={13} color="var(--accent-teal)" />
                  <span><strong>Bargain Tip:</strong> {shop.bargainTip}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .itinerary-item-grid {
            grid-template-columns: 1fr !important;
            gap: 8px !important;
          }
        }
      `}</style>
    </div>
  );
}
