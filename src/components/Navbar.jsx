import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Moon, Sun, Menu, Bell, PlaneTakeoff, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';

// ---- Public Navbar (Landing page) ----
export function PublicNavbar() {
  const { theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="topbar" style={{ left: 0 }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: 'linear-gradient(135deg, #F2CA50 0%, #B89028 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#0B0F12',
          fontSize: 18,
          fontWeight: 700,
          boxShadow: '0 0 15px rgba(212,175,55,0.4)'
        }}>✈</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em', color: 'var(--text-primary)', lineHeight: 1 }}>
            TripMate <span style={{ color: 'var(--primary)' }}>AI</span>
          </span>
          <span style={{ fontSize: 9, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#D4AF37', fontWeight: 700, marginTop: 2 }}>
            Expedition Atelier
          </span>
        </div>
      </Link>

      {/* Desktop Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="hidden-mobile">
        {[
          { label: 'Home', to: '/' },
          { label: 'Plan Trip', to: '/plan' },
          { label: 'AI Research', to: '/research' },
          { label: 'Destinations', to: '/destinations' },
          { label: 'Budget Compare', to: '/compare' },
          { label: 'AI Advisor', to: '/ai' },
        ].map(item => (
          <Link
            key={item.label}
            to={item.to}
            style={{ padding: '8px 14px', borderRadius: 'var(--radius)', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', transition: 'all 0.15s', textDecoration: 'none' }}
            onMouseEnter={e => { e.target.style.color = 'var(--primary)'; e.target.style.background = 'var(--primary-light)'; }}
            onMouseLeave={e => { e.target.style.color = 'var(--text-secondary)'; e.target.style.background = 'transparent'; }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className="hidden-mobile" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: '#151B20',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          padding: '4px 10px',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.08em',
          color: '#94A3B8'
        }}>
          <span>CURRENCY</span>
          <span style={{ color: '#F2CA50' }}>₹ INR</span>
        </div>

        <button
          onClick={toggleTheme}
          style={{ width: 36, height: 36, borderRadius: 'var(--radius)', background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.15s' }}
          title="Toggle theme"
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
        <Link to="/login" className="btn btn-secondary btn-sm hidden-mobile" style={{ textDecoration: 'none' }}>Sign In</Link>
        <Link to="/dashboard" className="btn btn-primary btn-sm" style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>Get Started</Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ display: 'none', width: 36, height: 36, borderRadius: 'var(--radius)', background: 'var(--bg-surface)', border: '1px solid var(--border)', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', cursor: 'pointer' }}
          className="mobile-menu-btn"
          aria-label="Toggle Navigation Menu"
        >
          <Menu size={18} />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 190 }}
            onClick={() => setMobileOpen(false)}
          />
          <div style={{ position: 'fixed', top: 'var(--header-height)', left: 0, right: 0, background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 6, zIndex: 200, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
            {[
              { label: 'Home', to: '/' },
              { label: 'Plan Trip', to: '/plan' },
              { label: 'AI Research', to: '/research' },
              { label: 'Destinations', to: '/destinations' },
              { label: 'Budget Compare', to: '/compare' },
              { label: 'AI Advisor', to: '/ai' },
            ].map(item => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                style={{ padding: '10px 14px', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none' }}
              >
                {item.label}
              </Link>
            ))}
            <div style={{ display: 'flex', gap: 10, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-secondary" style={{ flex: 1, textDecoration: 'none', justifyContent: 'center' }}>Sign In</Link>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="btn btn-primary" style={{ flex: 1, textDecoration: 'none', justifyContent: 'center' }}>Dashboard</Link>
            </div>
          </div>
        </>
      )}

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </header>
  );
}

// ---- Dashboard Topbar ----
export function DashboardTopbar() {
  const { theme, toggleTheme, user, sidebarOpen, setSidebarOpen, showToast } = useApp();

  return (
    <header
      style={{
        position: 'fixed', top: 0, left: 'var(--sidebar-width)', right: 0, zIndex: 150,
        height: 'var(--header-height)', background: 'rgba(247,249,252,0.9)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(226,232,240,0.8)',
        display: 'flex', alignItems: 'center', padding: '0 20px',
        justifyContent: 'space-between',
        transition: 'left 0.3s ease-out'
      }}
      className="dashboard-topbar"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Mobile menu button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{ display: 'none', width: 36, height: 36, borderRadius: 'var(--radius)', background: 'var(--bg-surface)', border: '1px solid var(--border)', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', cursor: 'pointer' }}
          className="topbar-menu-btn"
          aria-label="Toggle navigation drawer"
        >
          <Menu size={18} />
        </button>

        <div className="topbar-mobile-brand" style={{ display: 'none', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 15 }}>
          <span style={{ color: 'var(--primary)' }}>✈</span> TripMate AI
        </div>
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={() => showToast('No new notifications', 'info')}
          style={{ position: 'relative', width: 34, height: 34, borderRadius: 'var(--radius)', background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', cursor: 'pointer' }}
          aria-label="Notifications"
        >
          <Bell size={15} />
          <span style={{ position: 'absolute', top: 6, right: 6, width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', border: '1px solid var(--bg-card)' }} />
        </button>

        <button
          onClick={toggleTheme}
          style={{ width: 34, height: 34, borderRadius: 'var(--radius)', background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', cursor: 'pointer' }}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>

        <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 8px', borderRadius: 'var(--radius)', background: 'var(--bg-surface)', border: '1px solid var(--border)', textDecoration: 'none', cursor: 'pointer' }}>
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 11 }}>
            {user?.name?.charAt(0) || 'A'}
          </div>
          <span className="hidden-mobile" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name?.split(' ')[0]}</span>
          <ChevronDown size={12} style={{ color: 'var(--text-muted)' }} />
        </Link>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .dashboard-topbar { left: 0 !important; padding: 0 14px !important; }
          .topbar-menu-btn { display: flex !important; }
          .topbar-mobile-brand { display: flex !important; }
        }
        [data-theme="dark"] .dashboard-topbar {
          background: rgba(13,17,23,0.9) !important;
          border-bottom: 1px solid rgba(255,255,255,0.08) !important;
        }
      `}</style>
    </header>
  );
}

// Default export - picks DashboardTopbar or PublicNavbar based on prop
export default function Navbar({ isDashboard }) {
  return isDashboard ? <DashboardTopbar /> : <PublicNavbar />;
}
