import React, { useState } from 'react';
import { User, Camera, Bell, Shield, Palette, LogOut, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy & Security', icon: Shield },
  { id: 'appearance', label: 'Appearance', icon: Palette },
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
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1000 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Account Settings</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your profile, preferences, and notifications</p>
      </div>

      <div className="profile-layout-grid" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24 }}>
        {/* Sidebar */}
        <div>
          {/* Avatar Card */}
          <div className="card" style={{ textAlign: 'center', padding: '24px 16px', marginBottom: 12 }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: 12 }}>
              <div style={{ width: 70, height: 70, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700, color: 'white', margin: '0 auto' }}>
                {user?.name?.[0] || 'U'}
              </div>
              <button style={{ position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: '50%', background: 'var(--primary)', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
                <Camera size={12} />
              </button>
            </div>
            <div style={{ fontFamily: "'Plus Jakarta Sans'", fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{user?.name || 'Traveler'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
            <div style={{ marginTop: 10 }}>
              <span className="badge badge-primary">{user?.travelStyle} Traveler</span>
            </div>
          </div>

          {/* Nav */}
          <div className="card" style={{ padding: 8 }}>
            {SECTIONS.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 12px', borderRadius: 'var(--radius)', border: 'none', background: activeSection === s.id ? 'var(--primary-light)' : 'transparent', color: activeSection === s.id ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: activeSection === s.id ? 600 : 500, fontSize: 14, cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}>
                <s.icon size={16} />
                {s.label}
              </button>
            ))}
            <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />
            <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 12px', borderRadius: 'var(--radius)', border: 'none', background: 'transparent', color: 'var(--danger)', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
              <LogOut size={16} /> Sign Out
            </button>
          </div>

          {/* Backend & Database Status Card */}
          <div className="card" style={{ padding: 14, marginTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 8 }}>
              Backend & Database
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>MongoDB</span>
              <span className={`badge ${backendStatus?.database === 'connected' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: 10 }}>
                {backendStatus?.database === 'connected' ? '● Connected' : '● Ready / Standby'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Express API</span>
              <span className={`badge ${backendStatus?.online ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: 10 }}>
                {backendStatus?.online ? '● Port 5000' : '● Standby'}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div>
          {activeSection === 'profile' && (
            <div className="card">
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Profile Information</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="grid-responsive-2" style={{ gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-input" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                  </div>
                </div>
                <div className="grid-responsive-2" style={{ gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <select className="form-input form-select" value={form.currency} onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}>
                      <option value="INR">₹ INR - Indian Rupee</option>
                      <option value="USD">$ USD - US Dollar</option>
                      <option value="EUR">€ EUR - Euro</option>
                      <option value="GBP">£ GBP - British Pound</option>
                    </select>
                  </div>
                </div>
                <div className="grid-responsive-2" style={{ gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Preferred Travel Style</label>
                    <select className="form-input form-select" value={form.travelStyle} onChange={e => setForm(p => ({ ...p, travelStyle: e.target.value }))}>
                      {['Budget', 'Standard', 'Premium'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Default Budget (₹)</label>
                    <input type="number" className="form-input" value={form.defaultBudget} onChange={e => setForm(p => ({ ...p, defaultBudget: parseFloat(e.target.value) || 0 }))} />
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24, gap: 10 }}>
                {saved && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--success)', fontSize: 14, fontWeight: 600 }}>
                    ✅ Changes saved!
                  </div>
                )}
                <button onClick={handleSave} className="btn btn-primary">Save Changes</button>
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="card">
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Notification Preferences</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {Object.entries(notifications).map(([key, val]) => {
                  const labels = {
                    budgetAlerts: { title: 'Budget Alerts', desc: 'Get notified when you\'re approaching your budget limit' },
                    tripReminders: { title: 'Trip Reminders', desc: 'Reminders before your upcoming trips' },
                    aiSuggestions: { title: 'AI Suggestions', desc: 'Personalized money-saving tips from AI' },
                    weeklyReports: { title: 'Weekly Reports', desc: 'Weekly summary of your travel spending' },
                    marketingEmails: { title: 'Marketing Emails', desc: 'News, offers, and product updates' },
                  };
                  return (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{labels[key].title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{labels[key].desc}</div>
                      </div>
                      <button
                        onClick={() => setNotifications(p => ({ ...p, [key]: !p[key] }))}
                        style={{ width: 44, height: 24, borderRadius: 999, background: val ? 'var(--primary)' : 'var(--border)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}
                      >
                        <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'white', position: 'absolute', top: 3, left: val ? 23 : 3, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === 'privacy' && (
            <div className="card">
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Privacy & Security</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { title: 'Change Password', desc: 'Update your account password', action: 'Change' },
                  { title: 'Two-Factor Authentication', desc: 'Add an extra layer of security', action: 'Enable' },
                  { title: 'Download My Data', desc: 'Export all your trip and expense data', action: 'Download' },
                  { title: 'Delete Account', desc: 'Permanently delete your account and data', action: 'Delete', danger: true },
                ].map(item => (
                  <div key={item.title} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'var(--bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: item.danger ? 'var(--danger)' : 'var(--text-primary)', marginBottom: 2 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
                    </div>
                    <button className={item.danger ? 'btn btn-danger btn-sm' : 'btn btn-secondary btn-sm'}>
                      {item.action} <ChevronRight size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="card">
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Appearance</h3>
              <div style={{ fontSize: 14, color: 'var(--text-muted)', padding: '40px 0', textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🎨</div>
                <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Theme Customization</div>
                <div>Dark mode and custom themes coming soon!</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .profile-layout-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
      `}</style>
    </div>
  );
}
