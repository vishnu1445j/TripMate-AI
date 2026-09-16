import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlaneTakeoff, Sparkles, Receipt, Menu } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MobileBottomNav() {
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen } = useApp();

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/plan', icon: PlaneTakeoff, label: 'Plan' },
    { to: '/research', icon: Sparkles, label: 'Research' },
    { to: '/expenses', icon: Receipt, label: 'Expenses' },
  ];

  return (
    <nav
      className="mobile-bottom-nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 64,
        background: 'var(--bg-surface)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: '1px solid var(--border)',
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 140,
        padding: '0 8px',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.15)'
      }}
    >
      {navItems.map(item => {
        const isActive = location.pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              color: isActive ? 'var(--primary)' : 'var(--text-muted)',
              textDecoration: 'none',
              fontSize: 11,
              fontWeight: isActive ? 700 : 500,
              padding: '6px 12px',
              borderRadius: 10,
              transition: 'all 0.15s ease'
            }}
          >
            <item.icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
            <span>{item.label}</span>
          </Link>
        );
      })}

      <button
        type="button"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          background: 'transparent',
          border: 'none',
          color: sidebarOpen ? 'var(--primary)' : 'var(--text-muted)',
          fontSize: 11,
          fontWeight: sidebarOpen ? 700 : 500,
          padding: '6px 12px',
          borderRadius: 10,
          cursor: 'pointer'
        }}
        aria-label="More options"
      >
        <Menu size={20} strokeWidth={sidebarOpen ? 2.5 : 1.8} />
        <span>More</span>
      </button>

      <style>{`
        @media (max-width: 768px) {
          .mobile-bottom-nav {
            display: flex !important;
          }
          .page-content {
            padding-bottom: 84px !important;
          }
        }
      `}</style>
    </nav>
  );
}
