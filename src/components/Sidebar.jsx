import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Map, Receipt, Sparkles, BarChart3,
  Clock, Settings, User, PlaneTakeoff, Compass, X,
  LogOut, ChevronRight, Train, Hotel, MapPin, Calendar, Wallet, PieChart
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const navItems = [
  { section: 'Core', items: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/plan', icon: PlaneTakeoff, label: 'Plan Trip' },
    { to: '/research', icon: Sparkles, label: 'AI Research' },
  ]},
  { section: 'Research & Booking', items: [
    { to: '/transport', icon: Train, label: 'Transport' },
    { to: '/hotels', icon: Hotel, label: 'Hotels' },
    { to: '/attractions', icon: MapPin, label: 'Attractions' },
    { to: '/itinerary', icon: Calendar, label: 'Itinerary' },
    { to: '/budget', icon: Wallet, label: 'Budget' },
  ]},
  { section: 'Finance & Tracking', items: [
    { to: '/expenses', icon: Receipt, label: 'Expenses' },
    { to: '/analytics', icon: PieChart, label: 'Analytics' },
    { to: '/reports', icon: BarChart3, label: 'Reports' },
  ]},
  { section: 'Intelligence & Account', items: [
    { to: '/ai', icon: Sparkles, label: 'AI Advisor' },
    { to: '/history', icon: Clock, label: 'Travel History' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ]},
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen, user, logout } = useApp();
  const location = useLocation();

  const isActive = (to) => location.pathname === to;

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile overlay with backdrop blur */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo & Mobile Close Header */}
        <div className="sidebar-logo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'var(--tm-teal-accent, #0E6B5C)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <PlaneTakeoff size={18} strokeWidth={2.3} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                  fontWeight: 800,
                  fontSize: '1.15rem',
                  letterSpacing: '-0.03em',
                  color: 'var(--tm-ink, #0F1F1C)',
                  lineHeight: 1,
                }}
              >
                TripMate
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  background: 'var(--tm-ink, #0F1F1C)',
                  color: '#FFFFFF',
                  padding: '1px 5px',
                  borderRadius: '4px',
                }}
              >
                AI
              </span>
            </div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--tm-muted, #2D3E3A)', fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px' }}>
              Travel Ledger
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="sidebar-close-btn"
            aria-label="Close sidebar"
            style={{
              marginLeft: 'auto',
              width: 32,
              height: 32,
              borderRadius: 'var(--radius)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(section => (
            <div key={section.section}>
              <div className="nav-section-label">{section.section}</div>
              {section.items.map(item => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-link ${isActive(item.to) ? 'active' : ''}`}
                  onClick={closeSidebarOnMobile}
                >
                  <item.icon size={17} className="nav-icon" />
                  {item.label}
                  {isActive(item.to) && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* User Section */}
        <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)' }}>
          <Link
            to="/profile"
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 'var(--radius-md)', transition: 'background var(--transition)', textDecoration: 'none' }}
            className="nav-link"
            onClick={closeSidebarOnMobile}
          >
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
            </div>
          </Link>
          <button
            onClick={() => { logout(); closeSidebarOnMobile(); }}
            className="nav-link"
            style={{ width: '100%', color: 'var(--danger)', marginTop: 2 }}
          >
            <LogOut size={17} className="nav-icon" />
            Sign Out
          </button>
        </div>
      </aside>

      <style>{`
        @media (min-width: 769px) {
          .sidebar-close-btn { display: none !important; }
        }
      `}</style>
    </>
  );
}
