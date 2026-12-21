import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Plane, ShieldCheck, Sparkles, Compass, ArrowRight, Receipt, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const { login, loginGoogle } = useApp();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!form.email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    const res = await login({ email: form.email, password: form.password });
    setLoading(false);
    if (res?.success) {
      navigate('/dashboard');
    } else if (res?.error) {
      setErrorMsg(res.error);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setGoogleLoading(true);
    const res = await loginGoogle();
    setGoogleLoading(false);
    if (res?.success) {
      navigate('/dashboard');
    } else if (res?.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', background: 'var(--bg-canvas)' }}>
      {/* Left Boarding Atelier Hero */}
      <div style={{
        background: 'var(--accent-dark-teal)',
        borderRight: '1px solid var(--dark-section-divider)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px 40px',
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle decorative ticket background */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.08, pointerEvents: 'none' }}>
          <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 440 }}>
          {/* Logo Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 36 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-teal)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <Plane size={24} color="#FFFFFF" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#FFFFFF'
              }}>
                TripMate
              </span>
              <span style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--ink)',
                color: 'var(--saffron)',
                letterSpacing: '0.08em'
              }}>
                AI
              </span>
            </div>
          </div>

          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            letterSpacing: '0.1em',
            color: 'var(--accent-teal-mid)',
            textTransform: 'uppercase',
            marginBottom: 10
          }}>
            INTELLIGENT TRAVEL ATELIER
          </div>

          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 40,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            marginBottom: 16,
            lineHeight: 1.15,
            color: '#FFFFFF'
          }}>
            Plan Smart.<br />
            <span style={{ color: 'var(--saffron)' }}>
              Travel with clarity.
            </span>
          </h2>

          <p style={{ fontSize: 15, color: 'var(--dark-section-body)', lineHeight: 1.7, marginBottom: 36 }}>
            Autonomous travel telemetry, intelligent expense ledgers, and dynamic multi-day itinerary synchronization.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { icon: Sparkles, title: 'AI Itinerary Generation', desc: 'Predictive routing for flights, trains, and boutique lodging' },
              { icon: Receipt, title: 'Ledger Synchronization', desc: 'Multi-category budget tracking with live variance alerts' },
              { icon: ShieldCheck, title: 'Cloud Encrypted Vault', desc: 'Persistent multi-device itinerary data backed by Firebase' }
            ].map(f => {
              const Icon = f.icon;
              return (
                <div key={f.title} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 18px',
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--dark-section-divider)'
                }}>
                  <div style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-pill)',
                    background: 'rgba(14, 107, 92, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-teal-mid)',
                    flexShrink: 0
                  }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>{f.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--dark-section-body)' }}>{f.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Login Form Card */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 24px' }}>
        <Card style={{ width: '100%', maxWidth: 440, padding: '36px 32px' }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: 4
            }}>
              AUTHENTICATION CHECKPOINT
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--ink)', marginBottom: 6 }}>
              Welcome back
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Sign in to access your synchronized itineraries & travel ledger
            </p>
          </div>

          {errorMsg && (
            <div style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--soft-saffron)',
              border: '1px solid rgba(232, 150, 30, 0.3)',
              color: 'var(--saffron-text)',
              fontSize: 13,
              marginBottom: 20,
              fontFamily: 'var(--font-mono)'
            }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
                EMAIL ADDRESS
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className="input-field"
                  style={{ width: '100%', height: 44, paddingLeft: 42, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-card-dark)' }}
                  placeholder="traveler@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)' }}>
                  PASSWORD
                </label>
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-teal)', cursor: 'pointer', fontWeight: 600 }}>
                  Forgot password?
                </span>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field"
                  style={{ width: '100%', height: 44, paddingLeft: 42, paddingRight: 42, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-card-dark)' }}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', height: 46, marginTop: 8 }}
              icon={Plane}
            >
              {loading ? 'Authenticating...' : 'Sign In to Ledger'}
            </Button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            style={{ width: '100%', justifyContent: 'center', height: 44 }}
          >
            <Compass size={16} color="var(--accent-teal)" />
            <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </Button>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: 'var(--accent-teal)', fontWeight: 700, textDecoration: 'none' }}>
              Create free account
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { register, loginGoogle } = useApp();
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e?.preventDefault();
    if (!form.email.trim() || !form.password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    if (form.password.length < 6) {
      setErrorMsg('Password should be at least 6 characters.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    const res = await register({ name: form.name, email: form.email, password: form.password });
    setLoading(false);
    if (res?.success) {
      navigate('/dashboard');
    } else if (res?.error) {
      setErrorMsg(res.error);
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMsg('');
    setGoogleLoading(true);
    const res = await loginGoogle();
    setGoogleLoading(false);
    if (res?.success) {
      navigate('/dashboard');
    } else if (res?.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', background: 'var(--bg-canvas)' }}>
      {/* Left Atelier Banner */}
      <div style={{
        background: 'var(--accent-dark-teal)',
        borderRight: '1px solid var(--dark-section-divider)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px 40px',
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.08, pointerEvents: 'none' }}>
          <img src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 440 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 36 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-teal)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <Plane size={24} color="#FFFFFF" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#FFFFFF'
              }}>
                TripMate
              </span>
              <span style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--ink)',
                color: 'var(--saffron)',
                letterSpacing: '0.08em'
              }}>
                AI
              </span>
            </div>
          </div>

          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            letterSpacing: '0.1em',
            color: 'var(--accent-teal-mid)',
            textTransform: 'uppercase',
            marginBottom: 10
          }}>
            COMMENCE NEW JOURNEY
          </div>

          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            marginBottom: 16,
            lineHeight: 1.15,
            color: '#FFFFFF'
          }}>
            Start your journey today.
          </h2>

          <p style={{ fontSize: 15, color: 'var(--dark-section-body)', lineHeight: 1.7, marginBottom: 36 }}>
            Join thousands of travelers who leverage autonomous Gemini research, cloud ledger synchronization, and total financial transparency.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[
              ['50K+', 'Trips Planned'],
              ['₹12Cr+', 'Tracked in Ledger'],
              ['100%', 'Cloud Persistence'],
              ['200+', 'Destinations']
            ].map(([val, lbl]) => (
              <div key={lbl} style={{
                padding: '16px',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--dark-section-divider)'
              }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 800, color: 'var(--saffron)' }}>{val}</div>
                <div style={{ fontSize: 12, color: 'var(--dark-section-body)', marginTop: 2 }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Card */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 24px' }}>
        <Card style={{ width: '100%', maxWidth: 440, padding: '36px 32px' }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: 4
            }}>
              NEW TRAVELER ONBOARDING
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--ink)', marginBottom: 6 }}>
              Create your account
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Set up your complimentary cloud traveler profile
            </p>
          </div>

          {errorMsg && (
            <div style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--soft-saffron)',
              border: '1px solid rgba(232, 150, 30, 0.3)',
              color: 'var(--saffron-text)',
              fontSize: 13,
              marginBottom: 20,
              fontFamily: 'var(--font-mono)'
            }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
                FULL NAME
              </label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="input-field"
                  style={{ width: '100%', height: 44, paddingLeft: 42, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-card-dark)' }}
                  placeholder="Arjun Sharma"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
                EMAIL ADDRESS
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className="input-field"
                  style={{ width: '100%', height: 44, paddingLeft: 42, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-card-dark)' }}
                  placeholder="traveler@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field"
                  style={{ width: '100%', height: 44, paddingLeft: 42, paddingRight: 42, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-card-dark)' }}
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', height: 46, marginTop: 8 }}
              icon={ArrowRight}
            >
              {loading ? 'Creating Cloud Account...' : 'Create Free Account'}
            </Button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={handleGoogleSignUp}
            disabled={googleLoading}
            style={{ width: '100%', justifyContent: 'center', height: 44 }}
          >
            <Compass size={16} color="var(--accent-teal)" />
            <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </Button>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-teal)', fontWeight: 700, textDecoration: 'none' }}>
              Sign in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

