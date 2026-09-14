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

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[99] bg-black/40 backdrop-blur-sm"
          style={{ display: window.innerWidth < 768 ? 'block' : 'none' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">✈</div>
          <div>
            <div className="logo-text">TripMate <span>AI</span></div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>Plan Smart. Travel More.</div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{ marginLeft: 'auto', color: 'var(--text-muted)', display: window.innerWidth < 768 ? 'flex' : 'none' }}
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
                  onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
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
          <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 'var(--radius-md)', transition: 'background var(--transition)', textDecoration: 'none' }}
            className="nav-link">
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
            </div>
          </Link>
          <button onClick={logout} className="nav-link" style={{ width: '100%', color: 'var(--danger)', marginTop: 2 }}>
            <LogOut size={17} className="nav-icon" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
