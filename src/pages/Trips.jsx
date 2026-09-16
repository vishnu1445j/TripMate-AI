import React, { useState } from 'react';
import { Plus, MapPin, Calendar, Trash2, Edit3, PlaneTakeoff, Navigation } from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { getInitialTripDates } from '../services/travelResearchEngine';

const STATUSES = ['upcoming', 'active', 'completed', 'cancelled'];
const STATUS_COLORS = { upcoming: 'var(--primary)', active: 'var(--success)', completed: 'var(--text-muted)', cancelled: 'var(--danger)' };
const STATUS_LABELS = { upcoming: '🔜 Upcoming', active: '✈️ Active', completed: '✅ Completed', cancelled: '❌ Cancelled' };

const initialDates = getInitialTripDates(2);
const todayStr = new Date().toISOString().split('T')[0];

const emptyForm = {
  from: 'Mumbai',
  destination: 'Bhavnagar',
  startDate: initialDates.startDate,
  endDate: initialDates.endDate,
  travelers: 2,
  budget: 20000,
  travelStyle: 'Standard',
  status: 'upcoming'
};

export default function Trips() {
  const { trips, addTrip, updateTrip, deleteTrip } = useApp();
  const [filterStatus, setFilterStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = filterStatus === 'All' ? trips : trips.filter(t => t.status === filterStatus);

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (trip) => {
    setEditId(trip.id);
    setForm({
      from: trip.from || trip.origin || '',
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      travelers: trip.travelers,
      budget: trip.budget,
      travelStyle: trip.travelStyle,
      status: trip.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    const data = {
      ...form,
      from: form.from?.trim() || 'Mumbai',
      origin: form.from?.trim() || 'Mumbai',
      destination: form.destination?.trim() || 'Bhavnagar',
      budget: parseFloat(form.budget) || 0
    };
    if (editId) {
      updateTrip(editId, data);
    } else {
      addTrip(data);
    }
    setModalOpen(false);
  };

  const getDays = (start, end) => {
    if (!start || !end) return 0;
    return Math.max(0, Math.round((new Date(end) - new Date(start)) / 86400000));
  };

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1100, paddingBottom: 88 }}>
      <div className="page-header-wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>My Trips ✈️</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Manage, track, and review your travel itineraries.</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary"><Plus size={16} /> New Trip</button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {['All', ...STATUSES].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            style={{
              padding: '7px 16px',
              borderRadius: 'var(--radius)',
              fontSize: 13,
              fontWeight: 600,
              background: filterStatus === status ? 'var(--primary)' : 'var(--bg-card)',
              color: filterStatus === status ? 'white' : 'var(--text-secondary)',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease'
            }}
          >
            {status === 'All' ? 'All Trips' : STATUS_LABELS[status]}
            <span style={{ marginLeft: 6, fontSize: 11, opacity: 0.8 }}>
              ({status === 'All' ? trips.length : trips.filter(t => t.status === status).length})
            </span>
          </button>
        ))}
      </div>

      {/* Trips Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🗺️</div>
          <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text-secondary)', marginBottom: 8 }}>No trips found</div>
          <button onClick={openAdd} className="btn btn-primary"><Plus size={15} /> Plan a Trip</button>
        </div>
      ) : (
        <div className="grid-responsive-2" style={{ gap: 20 }}>
          {filtered.map(trip => {
            const days = getDays(trip.startDate, trip.endDate);
            const spentPct = trip.budget ? Math.min(100, Math.round((trip.actualCost || 0) / trip.budget * 100)) : 0;
            const routeLabel = trip.from ? `${trip.from} ➔ ${trip.destination}` : trip.destination;

            return (
              <div key={trip.id} className="trip-card card-hover" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ position: 'relative', height: 160, overflow: 'hidden' }}>
                  <img
                    src={trip.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=70'}
                    alt={trip.destination}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none'; e.target.parentElement.style.background = 'linear-gradient(135deg, var(--primary), #0A4BA8)'; }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.75))' }} />
                  <div style={{ position: 'absolute', top: 12, left: 12 }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', color: 'white', fontSize: 12, fontWeight: 600 }}>
                      {STATUS_LABELS[trip.status] || trip.status}
                    </span>
                  </div>
                  <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
                    <button onClick={e => { e.stopPropagation(); openEdit(trip); }} className="btn btn-ghost btn-sm" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(6px)', color: 'white', border: 'none', padding: '5px 8px' }}>
                      <Edit3 size={13} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); deleteTrip(trip.id); }} className="btn btn-ghost btn-sm" style={{ background: 'rgba(255,0,0,0.3)', backdropFilter: 'blur(6px)', color: 'white', border: 'none', padding: '5px 8px' }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div style={{ position: 'absolute', bottom: 12, left: 14, right: 14, color: 'white' }}>
                    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 17, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {routeLabel}
                    </div>
                  </div>
                </div>

                <div style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'flex', gap: 14, marginBottom: 14, fontSize: 12, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Calendar size={12} /> {trip.startDate} → {trip.endDate}</span>
                    <span>📅 {days} days</span>
                    <span>👥 {trip.travelers}</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
                    <div style={{ textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 8, padding: '8px 4px' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Budget</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>₹{(trip.budget || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 8, padding: '8px 4px' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Spent</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--warning)' }}>₹{(trip.actualCost || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 8, padding: '8px 4px' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Style</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{trip.travelStyle}</div>
                    </div>
                  </div>

                  {trip.budget > 0 && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                        <span>Budget used</span><span>{spentPct}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className={`progress-fill ${spentPct > 90 ? 'danger' : spentPct > 75 ? 'warning' : ''}`} style={{ width: `${spentPct}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Trip' : 'New Trip'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button onClick={handleSubmit} className="btn btn-primary"><PlaneTakeoff size={15} /> {editId ? 'Update' : 'Create'} Trip</button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="grid-responsive-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Departure From (Origin)</label>
              <input className="form-input" placeholder="e.g. Mumbai, Ahmedabad" value={form.from} onChange={e => setForm(p => ({ ...p, from: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Destination *</label>
              <input className="form-input" placeholder="e.g. Bhavnagar, Goa, Jaipur..." value={form.destination} onChange={e => setForm(p => ({ ...p, destination: e.target.value }))} required />
            </div>
          </div>
          <div className="grid-responsive-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" min={todayStr} className="form-input" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input type="date" min={form.startDate || todayStr} className="form-input" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
            </div>
          </div>
          <div className="grid-responsive-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Travelers</label>
              <input type="number" min="1" className="form-input" value={form.travelers} onChange={e => setForm(p => ({ ...p, travelers: parseInt(e.target.value) || 1 }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Budget (₹)</label>
              <input type="number" className="form-input" placeholder="20000" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))} />
            </div>
          </div>
          <div className="grid-responsive-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Travel Style</label>
              <select className="form-input form-select" value={form.travelStyle} onChange={e => setForm(p => ({ ...p, travelStyle: e.target.value }))}>
                {['Budget', 'Standard', 'Premium'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input form-select" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
