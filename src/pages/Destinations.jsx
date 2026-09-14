import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, MapPin, ChevronRight, X, Plane } from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['All', 'Beach', 'Adventure', 'Cultural', 'Spiritual', 'Nature', 'International'];

const CAT_EMOJIS = {
  Beach: '🏖️', Adventure: '⛰️', Cultural: '🏛️',
  Spiritual: '🙏', Nature: '🌿', International: '✈️'
};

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
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Destinations 🌍</h1>
        <p style={{ color: 'var(--text-muted)' }}>Discover amazing places with estimated budgets</p>
      </div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search destinations..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              style={{
                padding: '7px 16px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                border: filterCat === cat ? '1px solid #D4AF37' : '1px solid rgba(255,255,255,0.1)',
                background: filterCat === cat ? 'linear-gradient(135deg, #D4AF37, #B89028)' : 'var(--bg-surface)',
                color: filterCat === cat ? '#0B0F12' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s',
                boxShadow: filterCat === cat ? '0 0 12px rgba(212,175,55,0.3)' : 'none'
              }}
            >
              {cat !== 'All' && CAT_EMOJIS[cat] ? `${CAT_EMOJIS[cat]} ` : ''}{cat}
            </button>
          ))}
        </div>
      </div>

      {/* Destinations Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🌐</div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>No destinations found</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
          {filtered.map(dest => (
            <div
              key={dest.id}
              className="destination-card card-hover"
              onClick={() => setSelected(dest)}
            >
              <div style={{ position: 'relative', overflow: 'hidden', height: 200 }}>
                <img
                  src={dest.image}
                  alt={dest.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                  onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                  onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                  onError={e => {
                    e.target.parentElement.style.background = 'linear-gradient(135deg, var(--primary-tint), var(--primary-light))';
                    e.target.parentElement.innerHTML = `<div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:64px">${CAT_EMOJIS[dest.category] || '🌍'}</div>`;
                  }}
                />
                <div style={{ position: 'absolute', top: 12, left: 12 }}>
                  <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: 'white', fontSize: 12, fontWeight: 600 }}>
                    {CAT_EMOJIS[dest.category]} {dest.category}
                  </span>
                </div>
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: 'white', fontSize: 12, fontWeight: 600 }}>
                  <Star size={11} fill="white" color="white" /> {dest.rating}
                </div>
              </div>
              <div className="dest-body">
                <div className="dest-name">{dest.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                  <MapPin size={12} /> {dest.country}
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
                  {dest.description?.slice(0, 90)}...
                </p>
                <div className="dest-meta">
                  <div className="dest-cost">₹{dest.estimatedCost.toLocaleString('en-IN')}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-muted)' }}>
                    <Clock size={12} /> {dest.duration}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  <button 
                    type="button"
                    className="btn btn-ghost btn-sm" 
                    style={{ flex: 1, justifyContent: 'center', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.08)' }}
                    onClick={(e) => { e.stopPropagation(); setSelected(dest); }}
                  >
                    Details <ChevronRight size={13} />
                  </button>
                  <Link
                    to="/plan"
                    state={{ destination: dest.name, budget: dest.estimatedCost }}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1.2, justifyContent: 'center', textDecoration: 'none' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Plane size={13} /> Plan Trip
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="" size="lg">
        {selected && (
          <div style={{ marginTop: -8 }}>
            <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 20, height: 220 }}>
              <img
                src={selected.image}
                alt={selected.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => {
                  e.target.parentElement.style.background = 'linear-gradient(135deg, var(--primary-tint), var(--primary-light))';
                  e.target.style.display = 'none';
                }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.6))' }} />
              <div style={{ position: 'absolute', bottom: 16, left: 16, color: 'white' }}>
                <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 800 }}>{selected.name}</div>
                <div style={{ fontSize: 13, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={12} /> {selected.country}
                </div>
              </div>
              <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 8 }}>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: 'white' }}>
                  <Star size={11} fill="white" /> {selected.rating}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'Estimated Budget', value: `₹${selected.estimatedCost.toLocaleString('en-IN')}` },
                { label: 'Duration', value: selected.duration },
                { label: 'Daily Cost', value: `₹${selected.dailyCost.toLocaleString('en-IN')}/day` },
              ].map(m => (
                <div key={m.label} style={{ textAlign: 'center', padding: '12px', background: 'var(--bg)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>{m.label}</div>
                  <div style={{ fontFamily: "'Plus Jakarta Sans'", fontWeight: 700, fontSize: 15, color: 'var(--primary)' }}>{m.value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>About</div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{selected.description}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>✨ Popular Activities</div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selected.activities?.map(a => (
                    <li key={a} style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)' }} />{a}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>💡 Travel Tips</div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selected.tips?.map(t => (
                    <li key={t} style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                      <span style={{ color: 'var(--warning)', marginTop: 2 }}>•</span>{t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', background: 'var(--bg)', borderRadius: 'var(--radius-md)', marginBottom: 4, fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>
              <span>🌤️</span> Best Time to Visit: <span style={{ color: 'var(--text-primary)' }}>{selected.bestTime}</span>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <Link 
                to="/plan" 
                state={{ destination: selected.name, budget: selected.estimatedCost }}
                className="btn btn-primary" 
                style={{ flex: 1, justifyContent: 'center', textDecoration: 'none' }}
              >
                <Plane size={15} /> Plan Trip to {selected.name}
              </Link>
              <button onClick={() => setSelected(null)} className="btn btn-secondary" style={{ flex: 0 }}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
