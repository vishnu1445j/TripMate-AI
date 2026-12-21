import React from 'react';
import { Link } from 'react-router-dom';
import { Plane, Mail, Globe, Share2, Compass } from 'lucide-react';

const socialIcons = [
  { name: 'Global', icon: Globe, href: '#' },
  { name: 'Community', icon: Share2, href: '#' },
  { name: 'Explore', icon: Compass, href: '#' },
  { name: 'Email', icon: Mail, href: 'mailto:support@tripmate.ai' },
];

const links = {
  Product: [
    { label: 'Plan Trip', to: '/plan' },
    { label: 'Expense Tracker', to: '/expenses' },
    { label: 'AI Advisor', to: '/ai' },
    { label: 'Destinations', to: '/destinations' },
    { label: 'Budget Compare', to: '/compare' },
  ],
  Platform: [
    { label: 'Autonomous Routing', to: '/plan' },
    { label: 'Multi-day Itineraries', to: '/itinerary' },
    { label: 'Live Expense Ledger', to: '/expenses' },
    { label: 'Financial Reports', to: '/reports' },
  ],
  Legal: [
    { label: 'Privacy Policy', to: '#' },
    { label: 'Terms of Service', to: '#' },
    { label: 'Security & Encryption', to: '#' },
    { label: 'Cookie Preferences', to: '#' },
  ],
};

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--tm-dark-bg, #0F1F1C)',
        color: 'var(--tm-dark-body, #B9CCC6)',
        borderTop: '1px solid var(--tm-dark-divider, #2E4540)',
        paddingTop: '64px',
        paddingBottom: '36px',
        fontFamily: 'var(--font-body, "DM Sans", sans-serif)',
      }}
    >
      <div className="container" style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '40px',
            marginBottom: '48px',
          }}
        >
          {/* Brand Column */}
          <div style={{ maxWidth: '320px' }}>
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                marginBottom: '16px',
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
                    color: '#FFFFFF',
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
                    background: 'var(--tm-teal-accent, #0E6B5C)',
                    color: '#FFFFFF',
                    padding: '2px 5px',
                    borderRadius: '4px',
                  }}
                >
                  AI
                </span>
              </div>
            </Link>

            <div
              style={{
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                fontSize: '0.6875rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--tm-teal-soft, #DCEBE6)',
                fontWeight: 700,
                marginBottom: '10px',
              }}
            >
              EXPEDITION PLANNING & EXPENSE LEDGER
            </div>

            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--tm-dark-body, #D5E2DF)', marginBottom: '20px' }}>
              Autonomous itinerary generation, intelligent expense tracking, and real-time budget forecasting tailored for smart travelers.
            </p>

            {/* Social Icons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              {socialIcons.map((item) => {
                const IconComponent = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    aria-label={item.name}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '9999px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--tm-dark-border, #2E4540)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--tm-dark-body, #B9CCC6)',
                      transition: 'all 0.18s ease',
                      textDecoration: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--tm-teal-accent, #0E6B5C)';
                      e.currentTarget.style.color = '#FFFFFF';
                      e.currentTarget.style.borderColor = 'var(--tm-teal-accent, #0E6B5C)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.currentTarget.style.color = 'var(--tm-dark-body, #B9CCC6)';
                      e.currentTarget.style.borderColor = 'var(--tm-dark-border, #2E4540)';
                    }}
                  >
                    <IconComponent size={16} strokeWidth={2} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <div
                style={{
                  fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                  fontSize: '0.75rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  marginBottom: '16px',
                }}
              >
                {section}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      style={{
                        fontSize: '0.875rem',
                        color: 'var(--tm-dark-body, #B9CCC6)',
                        textDecoration: 'none',
                        transition: 'color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.target.style.color = 'var(--tm-teal-mid, #2E9A86)')}
                      onMouseLeave={(e) => (e.target.style.color = 'var(--tm-dark-body, #B9CCC6)')}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid var(--tm-dark-divider, #2E4540)',
            paddingTop: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.8125rem',
            color: '#A8BCB6',
          }}
        >
          <div>
            © {new Date().getFullYear()} TripMate AI. All rights reserved.
          </div>
          <div
            className="num-tabular"
            style={{
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: 'var(--tm-teal-mid, #2E9A86)',
              }}
            />
            <span>SYSTEM STATUS: OPERATIONAL · CURRENCY: ₹ INR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
