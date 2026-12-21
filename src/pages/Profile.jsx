import React, { useState } from 'react';
import {
  User, Camera, Bell, Shield, Palette, LogOut, ChevronRight,
  CheckCircle2, Server, Database, Check, Settings
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const SECTIONS = [
  { id: 'profile', label: 'Profile & Ledger', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy & Security', icon: Shield },
  { id: 'appearance', label: 'Design System', icon: Palette },
];

export default function Profile() {
  const { user, updateUser, logout, backendStatus } = useApp();
  const [activeSection, setActiveSection] = useState('profile');
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    currency: user?.currency || 'INR',
    travelStyle: user?.travelStyle || 'Standard',
    defaultBudget: user?.defaultBudget || 25000,
  });
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    budgetAlerts: true, tripReminders: true, aiSuggestions: true, weeklyReports: false, marketingEmails: false
  });

  const handleSave = () => {
    updateUser(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1040 }}>
      <PageHeader
        eyebrow="PREFERENCES & PROTOCOLS"
        title="Account Settings"
        subtitle="Manage traveler identity, baseline expense thresholds, telemetry notifications, and security keys"
      />

      <div className="profile-layout-grid" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 24 }}>
        {/* Left Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Traveler Badge Card */}
          <Card style={{ textAlign: 'center', padding: '24px 16px' }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: 14 }}>
              <div style={{
                width: 72,
                height: 72,
                borderRadius: 'var(--radius-pill)',
                background: 'var(--accent-teal)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontSize: 28,
                fontWeight: 800,
                color: '#FFFFFF',
                margin: '0 auto',
                border: '3px solid var(--bg-surface)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                {user?.name?.[0] || 'T'}
              </div>
              <button
                type="button"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 26,
                  height: 26,
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--ink)',
                  border: '2px solid var(--bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#FFFFFF'
                }}
                aria-label="Change avatar"
              >
                <Camera size={12} />
              </button>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--ink)', marginBottom: 2 }}>
              {user?.name || 'Verified Traveler'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {user?.email || 'traveler@tripmate.ai'}
            </div>
            <div style={{ marginTop: 12 }}>
              <span style={{
                display: 'inline-block',
                padding: '4px 10px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--soft-teal)',
                color: 'var(--accent-teal)',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                fontWeight: 700
              }}>
                {user?.travelStyle || 'Standard'} TIER
              </span>
            </div>
          </Card>

          {/* Navigation Pill List */}
          <Card style={{ padding: 8 }}>
            {SECTIONS.map(s => {
              const Icon = s.icon;
              const isActive = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    background: isActive ? 'var(--soft-teal)' : 'transparent',
                    color: isActive ? 'var(--accent-teal)' : 'var(--text-muted)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: 13,
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    minHeight: 40
                  }}
                >
                  <Icon size={16} color={isActive ? 'var(--accent-teal)' : 'currentColor'} />
                  <span>{s.label}</span>
                </button>
              );
            })}
            <div style={{ height: 1, background: 'var(--border)', margin: '8px 4px' }} />
            <button
              onClick={logout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: 'transparent',
                color: 'var(--saffron-text)',
                fontWeight: 700,
                fontSize: 13,
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
                textAlign: 'left',
                minHeight: 40
              }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </Card>

          {/* Backend & Database Telemetry */}
          <Card style={{ padding: '16px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 12 }}>
              SYSTEM TELEMETRY
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink)', fontWeight: 500 }}>
                <Database size={13} color="var(--accent-teal)" /> MongoDB
              </div>
              <span style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-pill)',
                background: backendStatus?.database === 'connected' ? 'var(--soft-teal)' : 'var(--soft-saffron)',
                color: backendStatus?.database === 'connected' ? 'var(--accent-teal)' : 'var(--saffron-text)',
                fontWeight: 700
              }}>
                {backendStatus?.database === 'connected' ? 'ONLINE' : 'STANDBY'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink)', fontWeight: 500 }}>
                <Server size={13} color="var(--accent-teal)" /> Express API
              </div>
              <span style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-pill)',
                background: backendStatus?.online ? 'var(--soft-teal)' : 'var(--soft-saffron)',
                color: backendStatus?.online ? 'var(--accent-teal)' : 'var(--saffron-text)',
                fontWeight: 700
              }}>
                {backendStatus?.online ? 'PORT 5000' : 'STANDBY'}
              </span>
            </div>
          </Card>
        </div>

        {/* Content Pane */}
        <div>
          {activeSection === 'profile' && (
            <Card style={{ padding: '28px' }}>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>TRAVELER CREDENTIALS</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>Profile Information</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>FULL NAME</label>
                    <input
                      className="input-field"
                      style={{ width: '100%', height: 44, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}
                      value={form.name}
                      onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>EMAIL ADDRESS</label>
                    <input
                      type="email"
                      className="input-field"
                      style={{ width: '100%', height: 44, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}
                      value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>PHONE NUMBER</label>
                    <input
                      className="input-field"
                      style={{ width: '100%', height: 44, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}
                      value={form.phone}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>PRIMARY CURRENCY</label>
                    <select
                      className="input-field"
                      style={{ width: '100%', height: 44, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}
                      value={form.currency}
                      onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}
                    >
                      <option value="INR">₹ INR — Indian Rupee (Default)</option>
                      <option value="USD">$ USD — US Dollar</option>
                      <option value="EUR">€ EUR — Euro</option>
                      <option value="GBP">£ GBP — British Pound</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>PREFERRED TRAVEL STYLE</label>
                    <select
                      className="input-field"
                      style={{ width: '100%', height: 44, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}
                      value={form.travelStyle}
                      onChange={e => setForm(p => ({ ...p, travelStyle: e.target.value }))}
                    >
                      {['Budget', 'Standard', 'Premium'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>DEFAULT BASELINE BUDGET (₹)</label>
                    <input
                      type="number"
                      className="input-field"
                      style={{ width: '100%', height: 44, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-surface)', fontVariantNumeric: 'tabular-nums' }}
                      value={form.defaultBudget}
                      onChange={e => setForm(p => ({ ...p, defaultBudget: parseFloat(e.target.value) || 0 }))}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                {saved ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-teal)', fontSize: 13, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    <CheckCircle2 size={16} /> Changes committed successfully!
                  </div>
                ) : <div />}
                <Button variant="primary" onClick={handleSave} icon={Check}>
                  Save Changes
                </Button>
              </div>
            </Card>
          )}

          {activeSection === 'notifications' && (
            <Card style={{ padding: '28px' }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>DISPATCH TELEMETRY</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>Notification Preferences</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {Object.entries(notifications).map(([key, val]) => {
                  const labels = {
                    budgetAlerts: { title: 'Budget Run-Rate Alerts', desc: 'Real-time alert when category burn exceeds 80% ceiling' },
                    tripReminders: { title: 'Departure & Flight Reminders', desc: 'Timely boarding alerts and scheduled itinerary triggers' },
                    aiSuggestions: { title: 'AI Ledger Optimizations', desc: 'Automated savings suggestions when rates drop' },
                    weeklyReports: { title: 'Periodic Spending Audits', desc: 'Digest summaries of aggregated travel expenditures' },
                    marketingEmails: { title: 'Feature Announcements', desc: 'TripMate product release notes and travel advisories' },
                  };
                  return (
                    <div
                      key={key}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '16px 0',
                        borderBottom: '1px solid var(--border)'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 2 }}>{labels[key].title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{labels[key].desc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNotifications(p => ({ ...p, [key]: !p[key] }))}
                        style={{
                          width: 46,
                          height: 26,
                          borderRadius: 'var(--radius-pill)',
                          background: val ? 'var(--accent-teal)' : 'var(--border)',
                          border: 'none',
                          cursor: 'pointer',
                          position: 'relative',
                          transition: 'background 0.2s ease',
                          flexShrink: 0
                        }}
                        aria-label={`Toggle ${labels[key].title}`}
                      >
                        <div style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          background: '#FFFFFF',
                          position: 'absolute',
                          top: 3,
                          left: val ? 23 : 3,
                          transition: 'left 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                        }} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {activeSection === 'privacy' && (
            <Card style={{ padding: '28px' }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>IDENTITY SECURITY</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>Privacy & Authentication</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { title: 'Rotate Authentication Password', desc: 'Update your Firebase login credentials and session keys', action: 'Update' },
                  { title: 'Two-Factor Multi-Authentication', desc: 'Secure travel data access with hardware or SMS 2FA', action: 'Configure' },
                  { title: 'Export Ledger & Trip Archive', desc: 'Download portable CSV and JSON logs of all trips', action: 'Export Data' },
                  { title: 'Decommission Account', desc: 'Permanently purge all trip data, receipts, and user profile', action: 'Purge Account', danger: true },
                ].map(item => (
                  <div
                    key={item.title}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '16px 20px',
                      background: 'var(--bg-card-dark)',
                      borderRadius: 'var(--radius)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: item.danger ? 'var(--saffron-text)' : 'var(--ink)', marginBottom: 2 }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
                    </div>
                    <Button
                      variant={item.danger ? 'secondary' : 'secondary'}
                      size="sm"
                      icon={ChevronRight}
                      style={{ color: item.danger ? 'var(--saffron-text)' : undefined }}
                    >
                      {item.action}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeSection === 'appearance' && (
            <Card style={{ padding: '28px' }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>AESTHETIC PROTOCOL</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>Boarding Pass + Expense Ledger</h3>
              </div>

              <div style={{
                background: 'var(--bg-card-dark)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: '24px',
                textAlign: 'center'
              }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--soft-teal)',
                  color: 'var(--accent-teal)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  fontWeight: 700,
                  marginBottom: 16
                }}>
                  ACTIVE SPECIFICATION
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>
                  Heritage Travel & Ledger Theme
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto 20px auto', lineHeight: 1.6 }}>
                  Featuring warm cream canvas (<code>#F4F6F1</code>), dark ink typography (<code>#0F1F1C</code>), heritage teal accents (<code>#0E6B5C</code>), and saffron highlights (<code>#E8961E</code>) with full motion transitions.
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Background', color: '#F4F6F1' },
                    { label: 'Surface', color: '#FFFFFF' },
                    { label: 'Ink', color: '#0F1F1C' },
                    { label: 'Teal Accent', color: '#0E6B5C' },
                    { label: 'Saffron Fill', color: '#E8961E' }
                  ].map(c => (
                    <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'var(--font-mono)', background: 'var(--bg-surface)', padding: '6px 12px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)' }}>
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: c.color, border: '1px solid rgba(0,0,0,0.1)' }} />
                      <span>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

