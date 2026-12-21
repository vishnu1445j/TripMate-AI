import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Plane, Menu, X, Bell, User, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Button from './ui/Button';

// ---- Public Navbar (Landing page & Public Views) ----
export function PublicNavbar() {
  const { isLoggedIn } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === '/';

  const scrollToSection = (id) => {
    setMobileOpen(false);
    if (!isHome) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className="topbar"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--header-height, 72px)',
        background: 'rgba(244, 246, 241, 0.94)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--tm-border, #D9E0DB)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 clamp(16px, 4vw, 36px)',
        justifyContent: 'space-between',
        zIndex: 100,
        boxSizing: 'border-box',
      }}
    >
      {/* Brand Logo */}
      <Link
        to="/"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          textDecoration: 'none',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'var(--tm-teal-accent, #0E6B5C)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 2px 8px rgba(14, 107, 92, 0.25)',
            flexShrink: 0,
          }}
        >
          <Plane size={20} strokeWidth={2.3} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
              fontWeight: 800,
              fontSize: '1.25rem',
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
              padding: '2px 5px',
              borderRadius: '4px',
              lineHeight: 1.1,
            }}
          >
            AI
          </span>
        </div>
      </Link>

      {/* Desktop Navigation Links */}
      <nav
        className="hidden-mobile"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
        }}
      >
        <a
          href="/#features"
          onClick={(e) => {
            if (isHome) {
              e.preventDefault();
              scrollToSection('features');
            }
          }}
          style={{
            color: 'var(--tm-muted, #2D3E3A)',
            fontSize: '0.875rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.color = 'var(--tm-teal-accent, #0E6B5C)')}
          onMouseLeave={(e) => (e.target.style.color = 'var(--tm-muted, #2D3E3A)')}
        >
          Features
        </a>
        <a
          href="/#how-it-works"
          onClick={(e) => {
            if (isHome) {
              e.preventDefault();
              scrollToSection('how-it-works');
            }
          }}
          style={{
            color: 'var(--tm-muted, #2D3E3A)',
            fontSize: '0.875rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.color = 'var(--tm-teal-accent, #0E6B5C)')}
          onMouseLeave={(e) => (e.target.style.color = 'var(--tm-muted, #2D3E3A)')}
        >
          How it works
        </a>
        <a
          href="/#budget-section"
          onClick={(e) => {
            if (isHome) {
              e.preventDefault();
              scrollToSection('budget-section');
            }
          }}
          style={{
            color: 'var(--tm-muted, #2D3E3A)',
            fontSize: '0.875rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.color = 'var(--tm-teal-accent, #0E6B5C)')}
          onMouseLeave={(e) => (e.target.style.color = 'var(--tm-muted, #2D3E3A)')}
        >
          Budget
        </a>
      </nav>

      {/* Right Actions: Log in + dark Start planning pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {isLoggedIn ? (
          <Button to="/dashboard" variant="primary" size="sm">
            Dashboard
          </Button>
        ) : (
          <>
            <Link
              to="/login"
              style={{
                color: 'var(--tm-ink, #0F1F1C)',
                fontSize: '0.875rem',
                fontWeight: 600,
                textDecoration: 'none',
                padding: '8px 12px',
                transition: 'color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.target.style.color = 'var(--tm-teal-accent, #0E6B5C)')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--tm-ink, #0F1F1C)')}
            >
              Log in
            </Link>
            <Button to="/plan" variant="dark" size="sm">
              Start planning
            </Button>
          </>
        )}

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          style={{
            display: 'none',
            width: '40px',
            height: '40px',
            borderRadius: '9999px',
            background: 'var(--tm-surface, #FFFFFF)',
            border: '1px solid var(--tm-border, #D9E0DB)',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--tm-ink, #0F1F1C)',
            cursor: 'pointer',
          }}
        >
          {mobileOpen ? <X size={20} strokeWidth={2.2} /> : <Menu size={20} strokeWidth={2.2} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            style={{
              position: 'fixed',
              top: 'var(--header-height, 72px)',
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(15, 31, 28, 0.4)',
              zIndex: 90,
            }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            style={{
              position: 'fixed',
              top: 'var(--header-height, 72px)',
              left: 0,
              right: 0,
              background: 'var(--tm-surface, #FFFFFF)',
              borderBottom: '1px solid var(--tm-border, #D9E0DB)',
              padding: '20px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              zIndex: 100,
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <a
              href="/#features"
              onClick={() => scrollToSection('features')}
              style={{
                padding: '10px 0',
                color: 'var(--tm-ink, #0F1F1C)',
                fontWeight: 600,
                textDecoration: 'none',
                borderBottom: '1px solid #EEF2ED',
              }}
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              onClick={() => scrollToSection('how-it-works')}
              style={{
                padding: '10px 0',
                color: 'var(--tm-ink, #0F1F1C)',
                fontWeight: 600,
                textDecoration: 'none',
                borderBottom: '1px solid #EEF2ED',
              }}
            >
              How it works
            </a>
            <a
              href="/#budget-section"
              onClick={() => scrollToSection('budget-section')}
              style={{
                padding: '10px 0',
                color: 'var(--tm-ink, #0F1F1C)',
                fontWeight: 600,
                textDecoration: 'none',
                borderBottom: '1px solid #EEF2ED',
              }}
            >
              Budget
            </a>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <Button
                to="/login"
                variant="secondary"
                size="md"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Log in
              </Button>
              <Button
                to="/plan"
                variant="dark"
                size="md"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Start planning
              </Button>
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
  const { user, sidebarOpen, setSidebarOpen, showToast } = useApp();

  return (
    <header
      className="dashboard-topbar"
      style={{
        position: 'fixed',
        top: 0,
        left: 'var(--sidebar-width, 260px)',
        right: 0,
        zIndex: 150,
        height: 'var(--header-height, 72px)',
        background: 'rgba(244, 246, 241, 0.94)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--tm-border, #D9E0DB)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        justifyContent: 'space-between',
        transition: 'left 0.25s cubic-bezier(0.2, 0.7, 0.2, 1)',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Mobile menu drawer toggle button */}
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="topbar-menu-btn"
          aria-label="Toggle navigation drawer"
          style={{
            display: 'none',
            width: '38px',
            height: '38px',
            borderRadius: '9999px',
            background: 'var(--tm-surface, #FFFFFF)',
            border: '1px solid var(--tm-border, #D9E0DB)',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--tm-ink, #0F1F1C)',
            cursor: 'pointer',
          }}
        >
          <Menu size={18} strokeWidth={2.2} />
        </button>

        {/* Mobile brand mark */}
        <div
          className="topbar-mobile-brand"
          style={{ display: 'none', alignItems: 'center', gap: '8px' }}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'var(--tm-teal-accent, #0E6B5C)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <Plane size={15} strokeWidth={2.3} />
          </div>
          <span
            style={{
              fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
              fontWeight: 800,
              fontSize: '1rem',
              color: 'var(--tm-ink, #0F1F1C)',
            }}
          >
            TripMate
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Notifications */}
        <button
          type="button"
          onClick={() => showToast('All trip budgets are up to date.', 'info')}
          aria-label="View notifications"
          style={{
            position: 'relative',
            width: '38px',
            height: '38px',
            borderRadius: '9999px',
            background: 'var(--tm-surface, #FFFFFF)',
            border: '1px solid var(--tm-border, #D9E0DB)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--tm-muted, #2D3E3A)',
            cursor: 'pointer',
          }}
        >
          <Bell size={16} strokeWidth={2.2} />
          <span
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--tm-saffron, #E8961E)',
            }}
          />
        </button>

        {/* User Profile Pill */}
        <Link
          to="/profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 12px 5px 6px',
            borderRadius: '9999px',
            background: 'var(--tm-surface, #FFFFFF)',
            border: '1px solid var(--tm-border, #D9E0DB)',
            textDecoration: 'none',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'var(--tm-teal-accent, #0E6B5C)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.75rem',
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
            }}
          >
            {user?.name?.charAt(0) || 'U'}
          </div>
          <span
            className="hidden-mobile"
            style={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--tm-ink, #0F1F1C)',
            }}
          >
            {user?.name?.split(' ')[0] || 'Traveler'}
          </span>
          <ChevronDown size={14} style={{ color: 'var(--tm-muted, #2D3E3A)' }} />
        </Link>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .dashboard-topbar { left: 0 !important; padding: 0 16px !important; }
          .topbar-menu-btn { display: flex !important; }
          .topbar-mobile-brand { display: flex !important; }
        }
      `}</style>
    </header>
  );
}

// Default export
export default function Navbar({ isDashboard }) {
  return isDashboard ? <DashboardTopbar /> : <PublicNavbar />;
}
