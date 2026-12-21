import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Star, Clock, MapPin, ChevronRight, X, Plane,
  Waves, Mountain, Landmark, Sparkles, Trees, Globe, Sun, Compass
} from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const CATEGORIES = [
  { label: 'All', icon: Globe },
  { label: 'Beach', icon: Waves },
  { label: 'Adventure', icon: Mountain },
  { label: 'Cultural', icon: Landmark },
  { label: 'Spiritual', icon: Sparkles },
  { label: 'Nature', icon: Trees },
  { label: 'International', icon: Compass }
];

export default function Destinations() {
  const { destinations } = useApp();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = destinations.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || (d.country || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'All' || d.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1200 }}>
      {/* Header */}
      <PageHeader
        eyebrow="GLOBAL ITINERARY CATALOG"
        title="Destinations"
        subtitle="Curated travel corridors with benchmarked expense ledgers and daily burn rates"
      />

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-field"
            style={{ paddingLeft: 44, borderRadius: 'var(--radius-pill)', width: '100%', height: 44, border: '1px solid var(--border)', background: 'var(--bg-surface)' }}
            placeholder="Search destinations by city or country..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const isActive = filterCat === cat.label;
            return (
              <button
                key={cat.label}
                onClick={() => setFilterCat(cat.label)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: 12,
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600,
                  border: isActive ? '1px solid var(--accent-teal)' : '1px solid var(--border)',
                  background: isActive ? 'var(--accent-teal)' : 'var(--bg-surface)',
                  color: isActive ? '#FFFFFF' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  minHeight: 38
                }}
              >
                <Icon size={14} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Destinations Grid */}
      {filtered.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--text-muted)' }}>
          <Compass size={44} style={{ margin: '0 auto 14px auto', color: 'var(--accent-teal)', opacity: 0.6 }} />
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--ink)' }}>No destinations found</div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Try revising your search term or selecting another category filter.</p>
        </Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: 24 }}>
          {filtered.map(dest => (
            <Card
              key={dest.id}
              className="card-hover"
              style={{
                padding: 0,
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column'
              }}
              onClick={() => setSelected(dest)}
            >
              <div style={{ position: 'relative', overflow: 'hidden', height: 210 }}>
                <img
                  src={dest.image}
                  alt={dest.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                  onMouseEnter={e => e.target.style.transform = 'scale(1.04)'}
                  onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                  onError={e => {
                    e.target.parentElement.style.background = 'var(--bg-card-dark)';
                    e.target.parentElement.innerHTML = `<div style="height:100%;display:flex;align-items:center;justify-content:center;color:var(--accent-teal)"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg></div>`;
                  }}
                />
                <div style={{ position: 'absolute', top: 12, left: 12 }}>
                  <span style={{
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'rgba(15, 31, 28, 0.75)',
                    backdropFilter: 'blur(8px)',
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    letterSpacing: '0.04em'
                  }}>
                    {dest.category}
                  </span>
                </div>
                <div style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-pill)',
                  background: 'rgba(15, 31, 28, 0.75)',
                  backdropFilter: 'blur(8px)',
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700
                }}>
                  <Star size={12} fill="var(--saffron)" color="var(--saffron)" /> {dest.rating}
                </div>
              </div>

              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>
                    {dest.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-muted)' }}>
                    <MapPin size={13} color="var(--accent-teal)" />
                    <span>{dest.country}</span>
                  </div>
                </div>

                <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 16, flex: 1 }}>
                  {dest.description?.slice(0, 95)}...
                </p>

                {/* Ledger metadata */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: 'var(--bg-card-dark)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  marginBottom: 16
                }}>
                  <div>
                    <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>ESTIMATED LEDGER</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 800, color: 'var(--accent-teal)', fontVariantNumeric: 'tabular-nums' }}>
                      ₹{dest.estimatedCost.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>DURATION</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink)', fontWeight: 600 }}>
                      <Clock size={12} /> {dest.duration}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={(e) => { e.stopPropagation(); setSelected(dest); }}
                    icon={ChevronRight}
                  >
                    Details
                  </Button>
                  <Link
                    to={`/trips/new?${new URLSearchParams({ destination: dest.name, budget: dest.estimatedCost })}`}
                    style={{ flex: 1.3, textDecoration: 'none' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button variant="primary" size="sm" style={{ width: '100%', justifyContent: 'center' }} icon={Plane}>
                      Plan Trip
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="" size="lg">
        {selected && (
          <div style={{ marginTop: -8 }}>
            <div style={{ position: 'relative', borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: 20, height: 230 }}>
              <img
                src={selected.image}
                alt={selected.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => {
                  e.target.parentElement.style.background = 'var(--accent-dark-teal)';
                  e.target.style.display = 'none';
                }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 20%, rgba(15, 31, 28, 0.85))' }} />
              <div style={{ position: 'absolute', bottom: 18, left: 20, color: '#FFFFFF' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800 }}>{selected.name}</div>
                <div style={{ fontSize: 13, opacity: 0.9, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={13} color="var(--saffron)" /> {selected.country}
                </div>
              </div>
              <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8 }}>
                <span style={{
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-pill)',
                  background: 'rgba(15, 31, 28, 0.75)',
                  backdropFilter: 'blur(8px)',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}>
                  <Star size={12} fill="var(--saffron)" color="var(--saffron)" /> {selected.rating}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'ESTIMATED BUDGET', value: `₹${selected.estimatedCost.toLocaleString('en-IN')}` },
                { label: 'DURATION', value: selected.duration },
                { label: 'DAILY RUN-RATE', value: `₹${selected.dailyCost.toLocaleString('en-IN')}/day` },
              ].map(m => (
                <div key={m.label} style={{ textAlign: 'center', padding: '14px 10px', background: 'var(--bg-card-dark)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: 4 }}>{m.label}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 15, color: 'var(--accent-teal)', fontVariantNumeric: 'tabular-nums' }}>{m.value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: 'var(--ink)', marginBottom: 6 }}>Overview</div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7 }}>{selected.description}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 20 }}>
              <div style={{ background: 'var(--bg-card-dark)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--ink)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={14} color="var(--accent-teal)" /> Highlights & Activities
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selected.activities?.map(a => (
                    <li key={a} style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-teal)', flexShrink: 0 }} />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ background: 'var(--bg-card-dark)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--ink)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sun size={14} color="var(--saffron)" /> Field Notes & Tips
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selected.tips?.map(t => (
                    <li key={t} style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <span style={{ color: 'var(--saffron-text)', fontWeight: 700 }}>•</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: 'var(--soft-teal)', borderRadius: 'var(--radius-sm)', marginBottom: 20, fontSize: 13, color: 'var(--accent-dark-teal)' }}>
              <Sun size={16} color="var(--accent-teal)" />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>Optimal Window to Visit:</span>
              <strong style={{ color: 'var(--ink)' }}>{selected.bestTime}</strong>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <Link
                to={`/trips/new?${new URLSearchParams({ destination: selected.name, budget: selected.estimatedCost })}`}
                style={{ flex: 1, textDecoration: 'none' }}
              >
                <Button variant="primary" style={{ width: '100%', justifyContent: 'center' }} icon={Plane}>
                  Plan Trip to {selected.name}
                </Button>
              </Link>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Dismiss
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

