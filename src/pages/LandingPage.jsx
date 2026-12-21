import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plane,
  Sparkles,
  MapPin,
  Calendar,
  Wallet,
  ArrowRight,
  TrendingDown,
  PieChart,
  Receipt,
  ShieldCheck,
  Clock,
  Compass,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { PublicNavbar } from '../components/Navbar';
import Footer from '../components/Footer';
import { Button, Card, Input, BudgetBar, TypewriterText } from '../components/ui';
import { useApp } from '../context/AppContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { trips, activeTrip } = useApp();

  // Form state wired to existing trip-creation flow
  const [whereTo, setWhereTo] = useState('Udaipur, Rajasthan');
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState(25000);

  const handlePlanTrip = (e) => {
    e.preventDefault();
    const destination = whereTo.trim() || 'Udaipur';
    navigate(`/plan?destination=${encodeURIComponent(destination)}&durationDays=${days}&budget=${budget}`, {
      state: { destination, durationDays: Number(days), budget: Number(budget) }
    });
  };

  // Real data if a trip exists, otherwise curated sample data
  const tripData = activeTrip || (trips && trips.length > 0 ? trips[0] : null);

  const sampleOrReal = {
    originCode: tripData?.from ? tripData.from.slice(0, 3).toUpperCase() : 'AMD',
    destCode: tripData?.destination ? tripData.destination.slice(0, 3).toUpperCase() : 'UDR',
    originName: tripData?.from || 'Ahmedabad',
    destName: tripData?.destination || 'Udaipur',
    days: tripData?.days || tripData?.durationDays || 3,
    totalBudget: tripData?.budget || 25000,
    spent: tripData?.actualCost || 16400,
    remaining: (tripData?.budget || 25000) - (tripData?.actualCost || 16400),
    stayAmount: 9200,
    foodAmount: 4800,
    travelAmount: 2400,
    itineraryDays: [
      {
        day: 'DAY 1',
        title: 'Arrival & Lake Pichola Cruise',
        time: '14:30 · Sunset Jetty',
        cost: '₹1,400',
      },
      {
        day: 'DAY 2',
        title: 'City Palace & Jagdish Temple',
        time: '09:30 · Heritage Quarter',
        cost: '₹2,100',
      },
      {
        day: 'DAY 3',
        title: 'Monsoon Palace & Crafts Bazaar',
        time: '11:00 · Sajjangarh Ridge',
        cost: '₹1,850',
      },
    ],
    aiTip:
      'Book City Palace entry tickets before 10:00 AM to bypass queues and save ₹350 on audio guide bundle.',
  };

  const remainingAmount = Math.max(0, sampleOrReal.totalBudget - sampleOrReal.spent);

  // Motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.09,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.2, 0.7, 0.2, 1],
      },
    },
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--tm-bg, #F4F6F1)', color: 'var(--tm-ink, #0F1F1C)' }}>
      <PublicNavbar />

      {/* Hero Section */}
      <section
        style={{
          paddingTop: 'calc(var(--header-height, 72px) + clamp(36px, 6vw, 64px))',
          paddingBottom: 'clamp(48px, 8vw, 84px)',
          borderBottom: '1px solid var(--tm-border, #D9E0DB)',
        }}
      >
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 32px)' }}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 500px), 1fr))',
              gap: 'clamp(36px, 6vw, 64px)',
              alignItems: 'center',
            }}
          >
            {/* Left: Copy & Form Card */}
            <div>
              {/* Mono Eyebrow */}
              <motion.div
                variants={itemVariants}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--tm-teal-accent, #0E6B5C)',
                  background: 'var(--tm-teal-soft, #DCEBE6)',
                  padding: '6px 14px',
                  borderRadius: '9999px',
                  marginBottom: '20px',
                }}
              >
                <Sparkles size={14} className="ambient-float" />
                <span>AI TRAVEL PLANNER · EXPENSE LEDGER</span>
              </motion.div>

              {/* Headings */}
              <motion.h1
                variants={itemVariants}
                style={{
                  fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                  fontSize: 'clamp(2.4rem, 5.5vw, 4.2rem)',
                  fontWeight: 800,
                  lineHeight: 1.05,
                  letterSpacing: '-0.03em',
                  margin: '0 0 18px 0',
                  color: 'var(--tm-ink, #0F1F1C)',
                }}
              >
                Plan the trip.
                <br />
                <span style={{ color: 'var(--tm-teal-accent, #0E6B5C)' }}>Track every rupee.</span>
              </motion.h1>

              {/* Short Paragraph */}
              <motion.p
                variants={itemVariants}
                style={{
                  fontSize: 'clamp(1rem, 1.8vw, 1.15rem)',
                  lineHeight: 1.65,
                  color: 'var(--tm-muted, #2D3E3A)',
                  margin: '0 0 32px 0',
                  maxWidth: '520px',
                }}
              >
                Instant day-by-day itineraries with verified transport, hotel rates, and a live Indian
                expense ledger designed to keep your journey perfectly on budget.
              </motion.p>

              {/* White Form Card */}
              <motion.div variants={itemVariants}>
                <Card
                  variant="surface"
                  style={{
                    padding: 'clamp(20px, 3.5vw, 32px)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <form onSubmit={handlePlanTrip} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px' }}>
                      <Input
                        label="Where to?"
                        icon={MapPin}
                        placeholder="e.g. Udaipur, Goa, Manali"
                        value={whereTo}
                        onChange={(e) => setWhereTo(e.target.value)}
                        required
                        style={{ gridColumn: 'span 2' }}
                      />

                      <Input
                        label="Days"
                        icon={Calendar}
                        type="number"
                        min="1"
                        max="30"
                        value={days}
                        onChange={(e) => setDays(e.target.value)}
                        required
                      />

                      <Input
                        label="Budget (₹)"
                        icon={Wallet}
                        type="number"
                        step="500"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      iconRight={ArrowRight}
                      style={{ width: '100%', marginTop: '6px' }}
                    >
                      Plan my trip with AI
                    </Button>
                  </form>
                </Card>
              </motion.div>
            </div>

            {/* Right: Boarding-Pass Itinerary Card overlapped by Floating Budget Card */}
            <motion.div
              variants={itemVariants}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '520px',
                margin: '0 auto',
                paddingTop: '20px',
                paddingBottom: '40px',
              }}
            >
              {/* 1. Dark Boarding-Pass Itinerary Card */}
              <div
                style={{
                  background: 'var(--tm-dark-bg, #0F1F1C)',
                  border: '1px solid var(--tm-dark-border, #2E4540)',
                  borderRadius: '24px',
                  padding: '28px 24px',
                  color: 'var(--tm-dark-text, #F4F6F1)',
                  boxShadow: '0 20px 45px -10px rgba(15, 31, 28, 0.35)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Boarding pass punch notches */}
                <div
                  style={{
                    position: 'absolute',
                    top: '90px',
                    left: '-12px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: 'var(--tm-bg, #F4F6F1)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '90px',
                    right: '-12px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: 'var(--tm-bg, #F4F6F1)',
                  }}
                />

                {/* Ticket Header */}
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
                    BOARDING PASS · AI DISPATCH
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.75rem',
                      color: 'var(--tm-dark-body, #D5E2DF)',
                    }}
                  >
                    TKT #TM-{sampleOrReal.destCode}89
                  </div>
                </div>

                {/* Route Header with Dashed Line & Ambient Looping Plane */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '20px',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                        fontSize: '1.75rem',
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        lineHeight: 1,
                      }}
                    >
                      {sampleOrReal.originCode}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--tm-dark-body, #D5E2DF)', marginTop: '2px' }}>
                      {sampleOrReal.originName}
                    </div>
                  </div>

                  {/* Route dashed line with gliding plane */}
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
                      <Plane size={18} strokeWidth={2.4} />
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                        fontSize: '1.75rem',
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        lineHeight: 1,
                        color: 'var(--tm-teal-soft, #DCEBE6)',
                      }}
                    >
                      {sampleOrReal.destCode}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--tm-dark-body, #D5E2DF)', marginTop: '2px' }}>
                      {sampleOrReal.destName}
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div style={{ borderTop: '1px dashed var(--tm-dark-divider, #2E4540)', margin: '14px 0' }} />

                {/* Day 1 - 3 Rows */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {sampleOrReal.itineraryDays.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'rgba(255, 255, 255, 0.03)',
                        padding: '10px 14px',
                        borderRadius: '12px',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                            fontSize: '0.6875rem',
                            fontWeight: 700,
                            background: 'var(--tm-teal-dark, #0B4A40)',
                            color: '#FFFFFF',
                            padding: '3px 7px',
                            borderRadius: '6px',
                          }}
                        >
                          {item.day}
                        </span>
                        <div>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#FFFFFF' }}>
                            {item.title}
                          </div>
                          <div style={{ fontSize: '0.6875rem', color: 'var(--tm-dark-body, #D5E2DF)' }}>{item.time}</div>
                        </div>
                      </div>
                      <div
                        className="num-tabular"
                        style={{
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '0.8125rem',
                          fontWeight: 700,
                          color: 'var(--tm-teal-soft, #DCEBE6)',
                        }}
                      >
                        {item.cost}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Floating White Budget Card overlapping the dark ticket */}
              <div
                className="ambient-float"
                style={{
                  position: 'relative',
                  marginTop: '-44px',
                  marginLeft: 'clamp(10px, 4vw, 24px)',
                  marginRight: 'clamp(10px, 4vw, 24px)',
                  zIndex: 2,
                }}
              >
                <Card
                  variant="surface"
                  style={{
                    padding: '22px 20px',
                    boxShadow: '0 16px 36px -6px rgba(15, 31, 28, 0.16)',
                    border: '1px solid var(--tm-border, #D9E0DB)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '12px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          color: 'var(--tm-muted, #2D3E3A)',
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                        }}
                      >
                        REMAINING EXPEDITION BUDGET
                      </div>
                      <div
                        className="num-tabular"
                        style={{
                          fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                          fontSize: '1.75rem',
                          fontWeight: 800,
                          color: 'var(--tm-teal-accent, #0E6B5C)',
                          letterSpacing: '-0.02em',
                        }}
                      >
                        ₹{remainingAmount.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--tm-muted, #2D3E3A)' }}>Spent vs Total</div>
                      <div
                        className="num-tabular"
                        style={{
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '0.8125rem',
                          fontWeight: 700,
                          color: 'var(--tm-ink, #0F1F1C)',
                        }}
                      >
                        ₹{sampleOrReal.spent.toLocaleString('en-IN')} / ₹{sampleOrReal.totalBudget.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Stacked Category Bar */}
                  <BudgetBar
                    categories={[
                      { name: 'Stay', amount: sampleOrReal.stayAmount, color: 'var(--tm-teal-accent, #0E6B5C)' },
                      { name: 'Travel', amount: sampleOrReal.travelAmount, color: 'var(--tm-teal-mid, #2E9A86)' },
                      { name: 'Food', amount: sampleOrReal.foodAmount, color: '#2D3E3A' },
                    ]}
                    height={10}
                    showLabels
                  />

                  {/* AI Tip Box in soft saffron */}
                  <div
                    style={{
                      marginTop: '16px',
                      background: 'var(--tm-saffron-soft, #FDF1DE)',
                      border: '1px solid rgba(232, 150, 30, 0.35)',
                      borderRadius: '14px',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                    }}
                  >
                    <Sparkles size={16} color="var(--tm-saffron-text, #8A4E00)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ fontSize: '0.8125rem', lineHeight: 1.5, color: 'var(--tm-saffron-text, #8A4E00)' }}>
                      <strong>AI Tip: </strong>
                      <TypewriterText text={sampleOrReal.aiTip} speed={25} />
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section (4 Cards) */}
      <section id="features" style={{ padding: '80px 0', borderBottom: '1px solid var(--tm-border, #D9E0DB)' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 32px)' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px', maxWidth: '640px', margin: '0 auto 48px' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--tm-teal-accent, #0E6B5C)',
                marginBottom: '8px',
              }}
            >
              CORE CAPABILITIES
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                fontSize: 'clamp(1.85rem, 3.5vw, 2.6rem)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                margin: 0,
              }}
            >
              Architected for thoughtful travelers
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '24px',
            }}
          >
            {[
              {
                icon: Compass,
                title: 'AI Itinerary',
                desc: 'Tailored day-by-day schedules calibrated against live travel distances, opening hours, and regional transit pacing.',
                badge: 'SMART ROUTING',
              },
              {
                icon: Receipt,
                title: 'Cost Estimates',
                desc: 'Authoritative bus, train, flight, hotel, and dining rate projections verified against Indian travel benchmarks.',
                badge: 'PRECISION PRICING',
              },
              {
                icon: TrendingDown,
                title: 'Budget Advice',
                desc: 'Real-time AI suggestions identifying booking timing sweet-spots, bundle discounts, and hidden transit fees.',
                badge: 'SAVINGS ENGINE',
              },
              {
                icon: PieChart,
                title: 'Live Expense Log',
                desc: 'Instant categorical ledger tracking actual versus planned expenditure with zero friction on mobile.',
                badge: 'ACTIVE LEDGER',
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <Card
                  interactive
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '18px',
                      }}
                    >
                      <div
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '12px',
                          background: 'var(--tm-teal-soft, #DCEBE6)',
                          color: 'var(--tm-teal-accent, #0E6B5C)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <f.icon size={22} strokeWidth={2.2} />
                      </div>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '0.625rem',
                          fontWeight: 700,
                          color: 'var(--tm-muted, #2D3E3A)',
                          letterSpacing: '0.08em',
                        }}
                      >
                        {f.badge}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        margin: '0 0 10px 0',
                      }}
                    >
                      {f.title}
                    </h3>

                    <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--tm-muted, #2D3E3A)', margin: 0 }}>
                      {f.desc}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section (Dark Ink Section #0F1F1C) */}
      <section
        id="how-it-works"
        style={{
          background: 'var(--tm-dark-bg, #0F1F1C)',
          color: 'var(--tm-dark-text, #F4F6F1)',
          padding: '88px 0',
          borderBottom: '1px solid var(--tm-dark-divider, #2E4540)',
        }}
      >
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 32px)' }}>
          <div style={{ textAlign: 'center', marginBottom: '56px', maxWidth: '640px', margin: '0 auto 56px' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--tm-teal-soft, #DCEBE6)',
                marginBottom: '8px',
              }}
            >
              EXECUTION FLOW
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                fontSize: 'clamp(1.85rem, 3.5vw, 2.6rem)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#FFFFFF',
                margin: 0,
              }}
            >
              How TripMate orchestrates your trip
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '28px',
            }}
          >
            {[
              {
                num: '01',
                title: 'Define destination & budget target',
                desc: 'Input your departure city, destination, duration in days, and spending cap in Indian rupees.',
              },
              {
                num: '02',
                title: 'Review transit & hotel options',
                desc: 'Compare flights, IRCTC train schedules, AC sleeper buses, and curated neighborhood hotels with transparent tariffs.',
              },
              {
                num: '03',
                title: 'Track live expenses against plan',
                desc: 'Log UPI, cash, and card spends during the trip. AI alerts you immediately if a category trends over budget.',
              },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.12, ease: [0.2, 0.7, 0.2, 1] }}
                style={{
                  background: 'var(--tm-dark-surface, #152925)',
                  border: '1px solid var(--tm-dark-border, #2E4540)',
                  borderRadius: '22px',
                  padding: '32px 26px',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    color: 'var(--tm-saffron, #E8961E)',
                    marginBottom: '16px',
                    letterSpacing: '0.04em',
                  }}
                >
                  {step.num}
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    margin: '0 0 10px 0',
                    lineHeight: 1.25,
                  }}
                >
                  {step.title}
                </h3>

                <p
                  style={{
                    fontSize: '0.9rem',
                    lineHeight: 1.65,
                    color: 'var(--tm-dark-body, #B9CCC6)',
                    margin: 0,
                  }}
                >
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Budget Section: Estimated vs Actual per day */}
      <section id="budget-section" style={{ padding: '80px 0', borderBottom: '1px solid var(--tm-border, #D9E0DB)' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 32px)' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px', maxWidth: '640px', margin: '0 auto 48px' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--tm-teal-accent, #0E6B5C)',
                marginBottom: '8px',
              }}
            >
              DAY-BY-DAY VARIANCE
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                fontSize: 'clamp(1.85rem, 3.5vw, 2.6rem)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                margin: 0,
              }}
            >
              Estimated vs. Actual daily ledger
            </h2>
            <p style={{ color: 'var(--tm-muted, #2D3E3A)', marginTop: '8px', fontSize: '0.95rem' }}>
              Over-budget days are immediately surfaced in saffron so you can balance subsequent activities.
            </p>
          </div>

          <div style={{ maxWidth: '840px', margin: '0 auto' }}>
            <Card variant="surface" style={{ padding: 'clamp(20px, 4vw, 32px)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {[
                  { day: 'Day 1 · Arrival & Transit', estimated: 5800, actual: 5200, over: false },
                  { day: 'Day 2 · Heritage Sightseeing & Dinner', estimated: 6500, actual: 8200, over: true },
                  { day: 'Day 3 · Lake Cruise & Craft Markets', estimated: 4200, actual: 3900, over: false },
                  { day: 'Day 4 · Fortress Ridge & Departure', estimated: 4500, actual: 4400, over: false },
                ].map((item, index) => {
                  const maxVal = 9000;
                  const estPct = (item.estimated / maxVal) * 100;
                  const actPct = (item.actual / maxVal) * 100;

                  return (
                    <div key={item.day} style={{ borderBottom: index < 3 ? '1px solid var(--tm-border, #D9E0DB)' : 'none', paddingBottom: '20px' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              color: 'var(--tm-ink, #0F1F1C)',
                            }}
                          >
                            {item.day}
                          </span>
                          {item.over && (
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
                              +₹{(item.actual - item.estimated).toLocaleString('en-IN')} OVER
                            </span>
                          )}
                        </div>

                        <div
                          className="num-tabular"
                          style={{
                            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                            fontSize: '0.8125rem',
                          }}
                        >
                          <span style={{ color: 'var(--tm-muted, #2D3E3A)' }}>Est: ₹{item.estimated.toLocaleString('en-IN')}</span>
                          {'  ·  '}
                          <strong style={{ color: item.over ? 'var(--tm-saffron-text, #8A4E00)' : 'var(--tm-teal-accent, #0E6B5C)' }}>
                            Act: ₹{item.actual.toLocaleString('en-IN')}
                          </strong>
                        </div>
                      </div>

                      {/* Bars */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {/* Estimated Bar */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '60px', fontSize: '0.6875rem', color: 'var(--tm-muted, #2D3E3A)', fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)' }}>
                            ESTIMATE
                          </span>
                          <div style={{ flex: 1, height: '8px', background: 'var(--tm-border, #D9E0DB)', borderRadius: '9999px', overflow: 'hidden' }}>
                            <div style={{ width: `${estPct}%`, height: '100%', background: '#7D8E89', borderRadius: '9999px' }} />
                          </div>
                        </div>

                        {/* Actual Bar */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '60px', fontSize: '0.6875rem', color: item.over ? 'var(--tm-saffron-text, #8A4E00)' : 'var(--tm-teal-accent, #0E6B5C)', fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)', fontWeight: 700 }}>
                            ACTUAL
                          </span>
                          <div style={{ flex: 1, height: '10px', background: 'var(--tm-border, #D9E0DB)', borderRadius: '9999px', overflow: 'hidden' }}>
                            <div
                              className={item.over ? 'over-budget-pulse' : ''}
                              style={{
                                width: `${actPct}%`,
                                height: '100%',
                                background: item.over ? 'var(--tm-saffron, #E8961E)' : 'var(--tm-teal-accent, #0E6B5C)',
                                borderRadius: '9999px',
                                transition: 'width 0.8s cubic-bezier(0.2, 0.7, 0.2, 1)',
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
        </div>
      </section>

      {/* Teal CTA Band */}
      <section
        style={{
          background: 'var(--tm-teal-accent, #0E6B5C)',
          color: '#FFFFFF',
          padding: '72px 0',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '0 clamp(16px, 4vw, 32px)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--tm-teal-soft, #DCEBE6)',
              marginBottom: '10px',
            }}
          >
            READY FOR YOUR NEXT EXPEDITION?
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
              fontSize: 'clamp(2rem, 4.5vw, 3.2rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              margin: '0 0 16px 0',
            }}
          >
            Start planning with AI in under 30 seconds.
          </h2>
          <p
            style={{
              fontSize: '1.0625rem',
              lineHeight: 1.6,
              color: 'var(--tm-teal-soft, #DCEBE6)',
              maxWidth: '560px',
              margin: '0 auto 32px',
            }}
          >
            Zero spreadsheets. Zero guessing. Get verified itineraries and strict expense control right on your phone.
          </p>

          <Button
            to="/plan"
            variant="dark"
            size="lg"
            iconRight={ArrowRight}
            style={{
              background: '#0F1F1C',
              color: '#FFFFFF',
              boxShadow: '0 8px 24px rgba(15, 31, 28, 0.35)',
            }}
          >
            Start planning free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
