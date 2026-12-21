import React, { useState } from 'react';
import {
  Plus,
  MapPin,
  Calendar,
  Trash2,
  Edit3,
  PlaneTakeoff,
  Plane,
  Navigation,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  Wallet
} from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { getInitialTripDates } from '../services/travelResearchEngine';
import { PageHeader, Card, Button, Input, BudgetBar } from '../components/ui';

const STATUSES = ['upcoming', 'active', 'completed', 'cancelled'];
const STATUS_ICONS = {
  upcoming: Clock,
  active: Plane,
  completed: CheckCircle2,
  cancelled: XCircle,
};
const STATUS_LABELS = {
  upcoming: 'Upcoming',
  active: 'Active',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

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
  status: 'upcoming',
};

export default function Trips() {
  const { trips, addTrip, updateTrip, deleteTrip } = useApp();
  const [filterStatus, setFilterStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = filterStatus === 'All' ? trips : trips.filter((t) => t.status === filterStatus);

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
      budget: parseFloat(form.budget) || 0,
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
    return Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1);
  };

  return (
    <div
      className="page-content"
      style={{
        paddingTop: 'calc(var(--header-height, 72px) + 24px)',
        maxWidth: '1140px',
        margin: '0 auto',
        paddingLeft: 'clamp(16px, 4vw, 32px)',
        paddingRight: 'clamp(16px, 4vw, 32px)',
        paddingBottom: '88px',
        boxSizing: 'border-box',
      }}
    >
      <PageHeader
        eyebrow="EXPEDITION CATALOG · TICKET REGISTRY"
        title="Expeditions & Itineraries"
        subtitle="Manage, inspect, and update your active, upcoming, and past travel ledgers."
        actions={
          <Button onClick={openAdd} variant="primary" size="md" icon={Plus}>
            New Expedition
          </Button>
        }
      />

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '26px',
          overflowX: 'auto',
          paddingBottom: '4px',
        }}
      >
        {['All', ...STATUSES].map((status) => {
          const isSelected = filterStatus === status;
          const count = status === 'All' ? trips.length : trips.filter((t) => t.status === status).length;
          const StatusIcon = STATUS_ICONS[status];

          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              style={{
                padding: '8px 18px',
                borderRadius: '9999px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                background: isSelected ? 'var(--tm-teal-accent, #0E6B5C)' : '#FFFFFF',
                color: isSelected ? '#FFFFFF' : 'var(--tm-muted, #2D3E3A)',
                border: `1px solid ${isSelected ? 'var(--tm-teal-accent, #0E6B5C)' : 'var(--tm-border, #D9E0DB)'}`,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              {StatusIcon && <StatusIcon size={13} strokeWidth={2.4} />}
              <span>{status === 'All' ? 'All Expeditions' : STATUS_LABELS[status]}</span>
              <span style={{ opacity: 0.8, fontSize: '0.75rem' }}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* Trips Grid */}
      {filtered.length === 0 ? (
        <Card
          variant="surface"
          style={{
            textAlign: 'center',
            padding: '64px 20px',
            border: '2px dashed var(--tm-border, #D9E0DB)',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'var(--tm-teal-soft, #DCEBE6)',
              margin: '0 auto 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--tm-teal-accent, #0E6B5C)',
            }}
          >
            <PlaneTakeoff size={26} strokeWidth={2} />
          </div>
          <h3
            style={{
              fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
              fontSize: '1.25rem',
              fontWeight: 800,
              color: 'var(--tm-ink, #0F1F1C)',
              margin: '0 0 8px 0',
            }}
          >
            No Expeditions Found
          </h3>
          <p style={{ color: 'var(--tm-muted, #2D3E3A)', margin: '0 auto 20px', maxWidth: '340px', fontSize: '0.875rem' }}>
            No itineraries match this filter. Create a new trip or plan one with the AI generator.
          </p>
          <Button onClick={openAdd} variant="primary" size="md" icon={Plus}>
            Plan an Expedition
          </Button>
        </Card>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 480px), 1fr))',
            gap: '24px',
          }}
        >
          {filtered.map((trip) => {
            const days = getDays(trip.startDate, trip.endDate);
            const spent = trip.actualCost || 0;
            const budget = trip.budget || 20000;
            const fromCode = (trip.from || trip.origin || 'DEP').slice(0, 3).toUpperCase();
            const toCode = trip.destination.slice(0, 3).toUpperCase();
            const StatusIcon = STATUS_ICONS[trip.status] || Clock;

            return (
              <Card
                key={trip.id}
                variant="surface"
                interactive
                style={{
                  padding: '0',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                {/* Boarding-Pass Top Strip */}
                <div
                  style={{
                    background: 'var(--tm-dark-bg, #0F1F1C)',
                    color: '#FFFFFF',
                    padding: '20px 22px 18px',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '14px',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        background: 'rgba(255, 255, 255, 0.08)',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        color: 'var(--tm-teal-soft, #DCEBE6)',
                      }}
                    >
                      <StatusIcon size={12} strokeWidth={2.4} />
                      {STATUS_LABELS[trip.status] || trip.status}
                    </span>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(trip);
                        }}
                        aria-label="Edit trip"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '8px',
                          background: 'rgba(255, 255, 255, 0.1)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteTrip(trip.id);
                        }}
                        aria-label="Delete trip"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '8px',
                          background: 'rgba(220, 38, 38, 0.2)',
                          border: '1px solid rgba(220, 38, 38, 0.3)',
                          color: '#F87171',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Route & Destination */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                          fontSize: '1.5rem',
                          fontWeight: 800,
                          lineHeight: 1,
                        }}
                      >
                        {fromCode}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--tm-dark-body, #D5E2DF)', marginTop: '2px' }}>
                        {trip.from || trip.origin || 'Origin'}
                      </div>
                    </div>

                    <div style={{ flex: 1, position: 'relative', textAlign: 'center' }}>
                      <div
                        style={{
                          borderTop: '2px dashed var(--tm-dark-border, #2E4540)',
                          width: '100%',
                          position: 'absolute',
                          top: '50%',
                          transform: 'translateY(-50%)',
                        }}
                      />
                      <Plane size={15} color="var(--tm-saffron, #E8961E)" style={{ position: 'relative', zIndex: 1 }} />
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                          fontSize: '1.5rem',
                          fontWeight: 800,
                          lineHeight: 1,
                          color: 'var(--tm-teal-soft, #DCEBE6)',
                        }}
                      >
                        {toCode}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--tm-dark-body, #D5E2DF)', marginTop: '2px' }}>
                        {trip.destination}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ledger Details */}
                <div style={{ padding: '20px 22px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.75rem',
                        color: 'var(--tm-muted, #2D3E3A)',
                        fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                        marginBottom: '14px',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Calendar size={13} /> {trip.startDate} → {trip.endDate} ({days}d)
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Users size={13} /> {trip.travelers} Pax · {trip.travelStyle || 'Standard'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div style={{ marginBottom: '16px' }}>
                      <BudgetBar spent={spent} total={budget} height={8} showLabels />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                    <Button to={`/expenses`} variant="secondary" size="sm" style={{ flex: 1 }}>
                      View Ledger
                    </Button>
                    <Button to={`/plan?destination=${encodeURIComponent(trip.destination)}`} variant="ghost" size="sm" style={{ flex: 1 }}>
                      Research
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Expedition Ticket' : 'Create Expedition Ticket'}
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', width: '100%' }}>
            <Button onClick={() => setModalOpen(false)} variant="secondary" size="md">
              Cancel
            </Button>
            <Button onClick={handleSubmit} variant="primary" size="md" icon={PlaneTakeoff}>
              {editId ? 'Update Expedition' : 'Confirm Expedition'}
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input
              label="Departure From (Origin)"
              placeholder="e.g. Mumbai, Ahmedabad"
              value={form.from}
              onChange={(e) => setForm((p) => ({ ...p, from: e.target.value }))}
            />
            <Input
              label="Destination *"
              placeholder="e.g. Bhavnagar, Goa, Jaipur"
              value={form.destination}
              onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input
              label="Start Date"
              type="date"
              min={todayStr}
              value={form.startDate}
              onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
            />
            <Input
              label="End Date"
              type="date"
              min={form.startDate || todayStr}
              value={form.endDate}
              onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input
              label="Travelers"
              type="number"
              min="1"
              value={form.travelers}
              onChange={(e) => setForm((p) => ({ ...p, travelers: parseInt(e.target.value) || 1 }))}
            />
            <Input
              label="Budget (₹)"
              type="number"
              placeholder="20000"
              value={form.budget}
              onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label
                style={{
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--tm-muted, #2D3E3A)',
                }}
              >
                Travel Style
              </label>
              <select
                className="form-input form-select"
                value={form.travelStyle}
                onChange={(e) => setForm((p) => ({ ...p, travelStyle: e.target.value }))}
                style={{ minHeight: '44px', height: '44px' }}
              >
                {['Budget', 'Standard', 'Premium'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label
                style={{
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--tm-muted, #2D3E3A)',
                }}
              >
                Status
              </label>
              <select
                className="form-input form-select"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                style={{ minHeight: '44px', height: '44px' }}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
