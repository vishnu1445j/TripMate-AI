import React, { useState } from 'react';
import { Plus, MapPin, Calendar, Trash2, Edit3, PlaneTakeoff } from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';

const STATUSES = ['upcoming', 'active', 'completed', 'cancelled'];
const STATUS_COLORS = { upcoming: 'var(--primary)', active: 'var(--success)', completed: 'var(--text-muted)', cancelled: 'var(--danger)' };
const STATUS_LABELS = { upcoming: '🔜 Upcoming', active: '✈️ Active', completed: '✅ Completed', cancelled: '❌ Cancelled' };

const emptyForm = { destination: '', startDate: '', endDate: '', travelers: 2, budget: '', travelStyle: 'Standard', status: 'upcoming' };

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
    const data = { ...form, budget: parseFloat(form.budget) || 0 };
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
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>My Trips ✈️</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage all your travel plans in one place</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary"><Plus size={16} /> New Trip</button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
        {['All', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            style={{ padding: '7px 16px', borderRadius: 999, fontSize: 13, fontWeight: 600, border: 'none', background: filterStatus === s ? 'var(--primary-light)' : 'transparent', color: filterStatus === s ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s', textTransform: 'capitalize' }}>
            {s === 'All' ? 'All Trips' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Trips Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✈️</div>
          <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text-secondary)', marginBottom: 8 }}>No trips found</div>
          <button onClick={openAdd} className="btn btn-primary"><Plus size={15} /> Plan a Trip</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
          {filtered.map(trip => {
            const days = getDays(trip.startDate, trip.endDate);
            const spentPct = trip.budget ? Math.min(100, Math.round((trip.actualCost || 0) / trip.budget * 100)) : 0;

            return (
              <div key={trip.id} className="trip-card card-hover">
                <div style={{ position: 'relative', height: 160, overflow: 'hidden', borderRadius: '12px 12px 0 0' }}>
                  <img
                    src={trip.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=70'}
                    alt={trip.destination}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none'; e.target.parentElement.style.background = 'linear-gradient(135deg, var(--primary), #0A4BA8)'; e.target.parentElement.innerHTML += '<div style="height:100%;display:flex;align-items:center;justify-content:center;color:white;font-size:48px">✈️</div>'; }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.6))' }} />
                  <div style={{ position: 'absolute', top: 12, left: 12 }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: 'white', fontSize: 12, fontWeight: 600 }}>
                      {STATUS_LABELS[trip.status]}
                    </span>
                  </div>
                  <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
                    <button onClick={e => { e.stopPropagation(); openEdit(trip); }} className="btn btn-ghost btn-sm" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(6px)', color: 'white', border: 'none', padding: '5px 8px' }}>
                      <Edit3 size={13} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); deleteTrip(trip.id); }} className="btn btn-ghost btn-sm" style={{ background: 'rgba(255,0,0,0.2)', backdropFilter: 'blur(6px)', color: 'white', border: 'none', padding: '5px 8px' }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div style={{ position: 'absolute', bottom: 12, left: 14, color: 'white' }}>
                    <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 18, fontWeight: 800 }}>{trip.destination}</div>
                  </div>
                </div>

                <div style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'flex', gap: 14, marginBottom: 14, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Calendar size={12} /> {trip.startDate} → {trip.endDate}</span>
                    <span>📅 {days} days</span>
                    <span>👥 {trip.travelers}</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
                    <div style={{ textAlign: 'center', background: 'var(--bg)', borderRadius: 8, padding: '8px 4px' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Budget</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>₹{(trip.budget || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ textAlign: 'center', background: 'var(--bg)', borderRadius: 8, padding: '8px 4px' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Spent</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--warning)' }}>₹{(trip.actualCost || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ textAlign: 'center', background: 'var(--bg)', borderRadius: 8, padding: '8px 4px' }}>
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
          <div className="form-group">
            <label className="form-label">Destination *</label>
            <input className="form-input" placeholder="Goa, Manali, Dubai..." value={form.destination} onChange={e => setForm(p => ({ ...p, destination: e.target.value }))} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-input" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input type="date" className="form-input" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Travelers</label>
              <input type="number" min="1" className="form-input" value={form.travelers} onChange={e => setForm(p => ({ ...p, travelers: parseInt(e.target.value) || 1 }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Budget (₹)</label>
              <input type="number" className="form-input" placeholder="25000" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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
