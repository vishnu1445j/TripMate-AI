import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, TrendingDown, Shield, Zap, Map, PieChart,
  ArrowRight, ChevronRight, Star, Users, Globe2,
  Plane, Hotel, Utensils, Activity, ShoppingBag, MoreHorizontal
} from 'lucide-react';
import { PublicNavbar } from '../components/Navbar';
import Footer from '../components/Footer';
import TripPlannerCard from '../components/TripPlannerCard';
import { useApp } from '../context/AppContext';

const features = [
  {
    icon: Sparkles,
    title: 'AI Budget Planning',
    desc: 'Get intelligent, personalized travel budget recommendations powered by Gemini AI — tailored to your destination and style.',
    color: 'var(--primary)'
  },
  {
    icon: PieChart,
    title: 'Expense Analytics',
    desc: 'Track every rupee with beautiful charts. Compare estimated vs actual spending across all trip categories.',
    color: '#10B981'
  },
  {
    icon: Map,
    title: 'Smart Trip Planner',
    desc: 'Create detailed day-by-day itineraries with estimated spending per activity, hotel, and meal.',
    color: '#F59E0B'
  },
  {
    icon: TrendingDown,
    title: 'Budget Optimization',
    desc: 'Receive real-time AI suggestions to cut costs without sacrificing experience quality.',
    color: '#EF4444'
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    desc: 'Your financial data is encrypted and private. We never share your travel information.',
    color: '#8B5CF6'
  },
  {
    icon: Globe2,
    title: 'Multi-Destination',
    desc: 'Plan complex multi-city trips with automatic expense splitting across destinations.',
    color: '#EC4899'
  },
];

const stats = [
  { value: '50K+', label: 'Trips Planned' },
  { value: '₹12Cr+', label: 'Budgets Tracked' },
  { value: '98%', label: 'User Satisfaction' },
  { value: '200+', label: 'Destinations' },
];

const testimonials = [
  { name: 'Priya Nair', role: 'Travel Blogger', avatar: 'P', text: 'TripMate AI completely changed how I plan trips. The AI budget planner saved me ₹8,000 on my Goa trip alone!', rating: 5 },
  { name: 'Rohit Kumar', role: 'Software Engineer', avatar: 'R', text: 'Finally an app that actually tracks expenses the way I think. The estimated vs actual comparison is gold.', rating: 5 },
  { name: 'Sneha Kapoor', role: 'Travel Enthusiast', avatar: 'S', text: 'The AI advisor is like having a personal travel consultant. Highly recommend for budget-conscious travelers.', rating: 5 },
];

export default function LandingPage() {
  const { destinations } = useApp();
  const featuredDests = destinations.slice(0, 4);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <PublicNavbar />

      {/* Hero Section */}
      <section className="obsidian-texture" style={{ paddingTop: 'calc(var(--header-height) + 40px)', paddingBottom: 80, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="container">
          {/* Editorial Eyebrow Strip */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 12, marginBottom: 36, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#F2CA50', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              <Sparkles size={14} />
              <span>EXPEDITION INTELLIGENCE & MULTI-CURRENCY ATELIER</span>
            </div>
            <div style={{ fontSize: 11, color: '#94A3B8', letterSpacing: '0.18em', textTransform: 'uppercase', fontFamily: 'monospace' }}>
              VOL. IV — CURATED ESCAPES & AUTOMATED TRAVEL BENCHMARKS
            </div>
          </div>

          <div className="landing-hero-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 50, alignItems: 'center' }}>
            {/* Left */}
            <div>
              <div className="hero-eyebrow">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', display: 'inline-block', boxShadow: '0 0 8px #10B981' }} />
                Autonomous Travel Dispatch
              </div>
              <h1 style={{ fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif", fontSize: 'clamp(32px, 5vw, 58px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 20, color: 'var(--text-primary)' }}>
                Travel Smart.<br />
                <span className="gold-gradient-text" style={{ fontFamily: "'Newsreader', 'Bodoni Moda', serif", fontStyle: 'italic', fontWeight: 400 }}>
                  Spend with intentional clarity.
                </span>
              </h1>
              <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 32, maxWidth: 480 }}>
                Plan expeditions, estimate precise multi-currency travel ledgers, and harness real-time AI recommendations — turning wanderlust into friction-free, perfectly budgeted journeys.
              </p>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <Link to="/plan" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
                  <Plane size={18} /> Plan Your Expedition
                </Link>
                <Link to="/destinations" className="btn btn-secondary btn-lg" style={{ textDecoration: 'none' }}>
                  Explore Features <ArrowRight size={16} />
                </Link>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 36, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex' }}>
                  {['A','B','C','D'].map((l,i) => (
                    <div key={l} style={{ width: 32, height: 32, borderRadius: '50%', background: `hsl(${40 + i*15}, 75%, 48%)`, border: '2px solid var(--bg)', marginRight: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B0F12', fontWeight: 800, fontSize: 12 }}>{l}</div>
                  ))}
                </div>
                <div>
                  <div style={{ display: 'flex', gap: 2, marginBottom: 2 }}>
                    {[1,2,3,4,5].map(s => <Star key={s} size={14} fill="#F2CA50" color="#F2CA50" />)}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Tested across <strong style={{ color: 'var(--text-primary)' }}>45,000+</strong> curated routes</div>
                </div>
              </div>
            </div>

            {/* Right - Hero Visual (Stitch Obsidian Featured Dispatch Frame) */}
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', maxWidth: '100%', overflow: 'hidden', padding: '10px 4px' }}>
              <div style={{ position: 'relative', width: '100%', maxWidth: 520 }}>
                {/* Main Luxury Frame */}
                <div className="luxury-card" style={{ padding: 10, borderRadius: 20, border: '1px solid rgba(212, 175, 55, 0.35)', boxShadow: '0 20px 50px rgba(0,0,0,0.8)' }}>
                  <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 14, aspectRatio: '16/11', background: '#0C1014' }}>
                    <img
                      src="https://lh3.googleusercontent.com/aida/AEtjO1UJZetvcJ7dJb11Ss7-Sj5DvgGHMG01fZ2Jv2Cai1rZrKgL3oAzBRUa83VyW2bocRqqqZHXwWE3E_nDsSYqewqAiVYvPcDEfetjobsB3IAhkIMCFGSt4kMdWEFUrX92kueUzLqd8wxJCNTgpNAO0Ck4BX3yvQgqFZB7pT7rBcyFUEEBIu4ckeba6hsw1jIaWw6p5BBKgSAAQIX7d0F582IdYruuHvMHFyyiG7Xi0H5Q5ihJtjnBUDF4fOg"
                      alt="Madeira coastal expedition ridge"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => {
                        e.target.src = "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=900&q=80";
                      }}
                    />
                    {/* Dark gradient overlay */}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(11,15,18,0.95) 0%, transparent 60%)' }} />

                    {/* Bottom Caption & Coordinates */}
                    <div style={{ position: 'absolute', bottom: 14, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', color: 'white', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.15em', background: 'linear-gradient(135deg, #D4AF37, #B89028)', color: '#0B0F12', fontWeight: 800, padding: '2px 6px', borderRadius: 4 }}>Featured Dispatch</span>
                          <span style={{ fontSize: 10, color: '#E5C158', letterSpacing: '0.08em', fontFamily: 'monospace' }}>32°44'N 17°00'W</span>
                        </div>
                        <div style={{ fontSize: 17, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: '#FFFFFF' }}>5-Day Madeira Coastal Ridge</div>
                        <div style={{ fontSize: 12, color: '#CBD5E1', fontStyle: 'italic' }}>Moderate Trek · Atlantic Maritime Route</div>
                      </div>
                      <span style={{ background: 'rgba(11,15,18,0.85)', border: '1px solid rgba(212,175,55,0.35)', color: '#F2CA50', fontSize: 10, fontWeight: 700, padding: '4px 8px', borderRadius: 4, letterSpacing: '0.05em' }}>
                        GRADE: MODERATE
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Badge 1: Top Right AI Forecast */}
                <div className="floating-card hero-floating-top" style={{ top: -14, right: 8, background: 'rgba(21, 27, 32, 0.95)', border: '1px solid rgba(212, 175, 55, 0.4)' }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: '#0E1317', border: '1px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F2CA50' }}>
                    <Sparkles size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: 9, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>ESTIMATED ITINERARY</div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#F2CA50' }}>₹18,500 <span style={{ fontSize: 10, fontWeight: 400, color: '#94A3B8' }}>/ pax</span></div>
                  </div>
                </div>

                {/* Floating Badge 2: Bottom Left Verified Route */}
                <div className="floating-card hero-floating-bottom" style={{ bottom: -16, left: 8, background: 'rgba(14, 19, 23, 0.95)', border: '1px solid rgba(16, 185, 129, 0.4)' }}>
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', border: '1px solid rgba(16, 185, 129, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10B981' }}>
                    <span style={{ fontSize: 13, fontWeight: 900 }}>✓</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#10B981', fontWeight: 700 }}>OPTIMAL ROUTE FOUND</div>
                    <div style={{ fontSize: 11, color: '#94A3B8' }}>Automated rate lock saved 14% on stay & transit</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Planner */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="container">
          <TripPlannerCard />
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '50px 0', background: 'linear-gradient(180deg, #0C1014 0%, #11161A 100%)', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="container">
          <div className="landing-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, textAlign: 'center' }}>
            {stats.map(s => (
              <div key={s.label}>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: 800, marginBottom: 4, color: '#F2CA50' }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div className="section-eyebrow">Everything You Need</div>
            <h2 className="section-title">A smarter way to travel</h2>
            <p className="section-desc" style={{ margin: '0 auto' }}>
              From AI-powered planning to real-time expense tracking — TripMate AI is your complete travel finance companion.
            </p>
          </div>
          <div className="features-grid">
            {features.map(f => (
              <div key={f.title} className="feature-card card-hover">
                <div className="feature-icon" style={{ background: `${f.color}15` }}>
                  <f.icon size={22} color={f.color} />
                </div>
                <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="section" style={{ background: 'var(--bg-surface)', paddingTop: 70, paddingBottom: 70 }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div className="section-eyebrow">Explore Destinations</div>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em' }}>Popular with travelers</h2>
            </div>
            <Link to="/destinations" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="landing-dests-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20 }}>
            {featuredDests.map(dest => (
              <Link key={dest.id} to={`/destinations`} className="destination-card" style={{ textDecoration: 'none' }}>
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="dest-image"
                  onError={e => {
                    e.target.style.display = 'none';
                    const p = e.target.parentElement;
                    const div = document.createElement('div');
                    div.className = 'dest-image';
                    div.style.background = 'linear-gradient(135deg, var(--primary-tint), var(--primary-light))';
                    div.style.display = 'flex';
                    div.style.alignItems = 'center';
                    div.style.justifyContent = 'center';
                    div.style.fontSize = '48px';
                    div.textContent = '🏖️';
                    p.insertBefore(div, e.target.nextSibling);
                  }}
                />
                <div className="dest-body">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span className="badge badge-neutral">{dest.category}</span>
                  </div>
                  <div className="dest-name">{dest.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 2 }}>{dest.state || dest.country}</div>
                  <div className="dest-meta">
                    <div className="dest-cost">{dest.estimatedCost.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{dest.duration}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div className="section-eyebrow">Testimonials</div>
            <h2 className="section-title">Travelers love TripMate AI</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {testimonials.map(t => (
              <div key={t.name} className="card">
                <div style={{ display: 'flex', gap: 2, marginBottom: 14 }}>
                  {Array(t.rating).fill(0).map((_, i) => <Star key={i} size={15} fill="#F59E0B" color="#F59E0B" />)}
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 20 }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16 }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ padding: '60px 0', background: 'linear-gradient(135deg, #0B0F12 0%, #151B20 50%, #1A2228 100%)', borderTop: '1px solid rgba(212,175,55,0.25)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: 999, fontSize: 12, color: '#F2CA50', marginBottom: 20, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            <Zap size={14} /> Start for free today
          </div>
          <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: 800, color: 'white', marginBottom: 16, letterSpacing: '-0.025em', lineHeight: 1.2 }}>
            Your next adventure,<br />planned smarter with AI.
          </h2>
          <p style={{ fontSize: 16, color: '#94A3B8', marginBottom: 32, maxWidth: 520, margin: '0 auto 32px' }}>
            Join 50,000+ travelers who plan smarter, spend with intentional clarity, and travel more with TripMate AI.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/dashboard" className="btn btn-secondary btn-lg" style={{ textDecoration: 'none' }}>
              View Demo Dashboard
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      <style>{`
        @media (max-width: 900px) {
          .landing-hero-grid {
            grid-template-columns: 1fr !important;
            gap: 36px !important;
          }
        }
        @media (max-width: 768px) {
          .landing-stats-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 16px !important;
          }
          .hero-floating-top {
            top: 8px !important;
            right: 8px !important;
          }
          .hero-floating-bottom {
            bottom: 8px !important;
            left: 8px !important;
          }
        }
        @media (max-width: 480px) {
          .landing-stats-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
