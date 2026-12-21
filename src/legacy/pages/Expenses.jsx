import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Trash2,
  Edit3,
  X,
  Check,
  Receipt,
  CreditCard,
  Building,
  Plane,
  Utensils,
  ShoppingBag,
  Activity,
  Layers,
  Calendar,
  Wallet,
  ArrowUpDown
} from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { PageHeader, StatCard, Card, Button, Input } from '../components/ui';

const CATEGORIES = ['Transportation', 'Accommodation', 'Food', 'Activities', 'Shopping', 'Other'];
const PAYMENT_METHODS = ['Cash', 'Card', 'UPI', 'Other'];

const CAT_ICONS = {
  Transportation: Plane,
  Accommodation: Building,
  Food: Utensils,
  Activities: Activity,
  Shopping: ShoppingBag,
  Other: Layers,
};

const emptyForm = {
  tripId: '',
  category: 'Food',
  amount: '',
  description: '',
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: 'UPI',
};

export default function Expenses() {
  const { expenses, trips, addExpense, updateExpense, deleteExpense } = useApp();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [filterDate, setFilterDate] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const activeTrip = trips.find((t) => t.status === 'active');

  const validate = () => {
    const e = {};
    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0) {
      e.amount = 'Enter a valid amount';
    }
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.date) e.date = 'Date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const openAdd = () => {
    setEditId(null);
    setForm({ ...emptyForm, tripId: activeTrip?.id || '' });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (expense) => {
    setEditId(expense.id);
    setForm({ ...expense });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (editId) {
      updateExpense(editId, { ...form, amount: parseFloat(form.amount) });
    } else {
      addExpense({ ...form, amount: parseFloat(form.amount), tripId: form.tripId || activeTrip?.id || null });
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    let list = [...expenses];
    if (search) {
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(search.toLowerCase()) ||
          e.category.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filterCat !== 'All') list = list.filter((e) => e.category === filterCat);
    if (filterDate) list = list.filter((e) => e.date === filterDate);
    switch (sortBy) {
      case 'amount-desc':
        list.sort((a, b) => b.amount - a.amount);
        break;
      case 'amount-asc':
        list.sort((a, b) => a.amount - b.amount);
        break;
      case 'date-desc':
        list.sort((a, b) => b.date.localeCompare(a.date));
        break;
      case 'date-asc':
        list.sort((a, b) => a.date.localeCompare(b.date));
        break;
    }
    return list;
  }, [expenses, search, filterCat, filterDate, sortBy]);

  const total = filtered.reduce((a, e) => a + e.amount, 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTotal = expenses.filter((e) => e.date === todayStr).reduce((a, e) => a + e.amount, 0);
  const largest = expenses.reduce((max, e) => (e.amount > (max?.amount || 0) ? e : max), null);
  const remaining = activeTrip
    ? activeTrip.budget - expenses.filter((e) => e.tripId === activeTrip.id).reduce((a, e) => a + e.amount, 0)
    : 0;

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
        eyebrow="EXPENSE JOURNAL · FINANCIAL RECONCILIATION"
        title="Travel Expense Ledger"
        subtitle="Itemized audit of all outbound transactions, payment modes, and categorical variances."
        actions={
          <Button onClick={openAdd} variant="primary" size="md" icon={Plus}>
            Record Expense
          </Button>
        }
      />

      {/* 4 Stat Cards */}
      <div
        className="stats-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '18px',
          marginBottom: '26px',
        }}
      >
        <StatCard
          code="TOTAL-DEBITS"
          label="Filtered Expenses"
          value={total}
          isCurrency={true}
          icon={Receipt}
          trend={`${filtered.length} audited items`}
        />

        <StatCard
          code="TODAY-OUTFLOW"
          label="Today's Outflow"
          value={todayTotal}
          isCurrency={true}
          icon={Calendar}
          trend="Same day settlement"
        />

        <StatCard
          code="PEAK-TRANSACTION"
          label="Largest Entry"
          value={largest ? largest.amount : 0}
          isCurrency={true}
          icon={CreditCard}
          trend={largest?.description || 'No entries'}
        />

        <StatCard
          code="BUDGET-BUFFER"
          label="Remaining Ceiling"
          value={remaining}
          isCurrency={true}
          icon={Wallet}
          trend={activeTrip ? activeTrip.destination : 'No active trip'}
          trendUp={remaining >= 0 ? true : false}
        />
      </div>

      {/* Filter Ledger Bar */}
      <Card
        variant="surface"
        style={{
          marginBottom: '22px',
          padding: '16px 20px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          {/* Search Box */}
          <div style={{ position: 'relative', flex: '2 1 220px', minWidth: '180px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--tm-muted, #2D3E3A)',
              }}
            />
            <input
              className="form-input"
              style={{
                paddingLeft: '38px',
                height: '42px',
                minHeight: '42px',
                fontSize: '0.875rem',
              }}
              placeholder="Search description or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Category filter */}
          <select
            className="form-input form-select"
            style={{
              flex: '1 1 150px',
              minWidth: '140px',
              height: '42px',
              minHeight: '42px',
              fontSize: '0.875rem',
            }}
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Date filter */}
          <input
            type="date"
            className="form-input"
            style={{
              flex: '1 1 150px',
              minWidth: '140px',
              height: '42px',
              minHeight: '42px',
              fontSize: '0.875rem',
            }}
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />

          {/* Sort filter */}
          <select
            className="form-input form-select"
            style={{
              flex: '1 1 150px',
              minWidth: '140px',
              height: '42px',
              minHeight: '42px',
              fontSize: '0.875rem',
            }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date-desc">Date (Newest)</option>
            <option value="date-asc">Date (Oldest)</option>
            <option value="amount-desc">Amount (Highest)</option>
            <option value="amount-asc">Amount (Lowest)</option>
          </select>

          {(search || filterCat !== 'All' || filterDate) && (
            <Button
              variant="ghost"
              size="sm"
              icon={X}
              onClick={() => {
                setSearch('');
                setFilterCat('All');
                setFilterDate('');
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </Card>

      {/* Boarding Pass / Ledger Table */}
      <Card variant="surface" style={{ padding: '0', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--tm-muted, #2D3E3A)' }}>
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
              <Receipt size={26} strokeWidth={2} />
            </div>
            <div
              style={{
                fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
                fontWeight: 800,
                fontSize: '1.25rem',
                marginBottom: '6px',
                color: 'var(--tm-ink, #0F1F1C)',
              }}
            >
              No Ledger Records Found
            </div>
            <div style={{ fontSize: '0.875rem' }}>Add a new expense or clear your active search filters.</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table
              className="expense-table"
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '0.875rem',
              }}
            >
              <thead>
                <tr
                  style={{
                    background: 'var(--tm-bg, #F4F6F1)',
                    borderBottom: '1px solid var(--tm-border, #D9E0DB)',
                  }}
                >
                  <th
                    style={{
                      padding: '14px 18px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.6875rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--tm-muted, #2D3E3A)',
                    }}
                  >
                    Date
                  </th>
                  <th
                    style={{
                      padding: '14px 18px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.6875rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--tm-muted, #2D3E3A)',
                    }}
                  >
                    Description
                  </th>
                  <th
                    style={{
                      padding: '14px 18px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.6875rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--tm-muted, #2D3E3A)',
                    }}
                  >
                    Category
                  </th>
                  <th
                    style={{
                      padding: '14px 18px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.6875rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--tm-muted, #2D3E3A)',
                    }}
                  >
                    Method
                  </th>
                  <th
                    style={{
                      padding: '14px 18px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.6875rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      textAlign: 'right',
                      color: 'var(--tm-muted, #2D3E3A)',
                    }}
                  >
                    Amount
                  </th>
                  <th
                    style={{
                      padding: '14px 18px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontSize: '0.6875rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      color: 'var(--tm-muted, #2D3E3A)',
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((expense) => {
                  const CatIcon = CAT_ICONS[expense.category] || Layers;
                  return (
                    <tr
                      key={expense.id}
                      style={{
                        borderBottom: '1px solid var(--tm-border, #D9E0DB)',
                        transition: 'background 0.12s ease',
                      }}
                    >
                      <td
                        style={{
                          padding: '14px 18px',
                          color: 'var(--tm-muted, #2D3E3A)',
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '0.8125rem',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {expense.date}
                      </td>
                      <td style={{ padding: '14px 18px', fontWeight: 600, color: 'var(--tm-ink, #0F1F1C)' }}>
                        {expense.description}
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '3px 10px',
                            borderRadius: '9999px',
                            background: 'var(--tm-bg, #F4F6F1)',
                            border: '1px solid var(--tm-border, #D9E0DB)',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: 'var(--tm-ink, #0F1F1C)',
                          }}
                        >
                          <CatIcon size={13} strokeWidth={2.2} color="var(--tm-teal-accent, #0E6B5C)" />
                          {expense.category}
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: 'var(--tm-teal-soft, #DCEBE6)',
                            color: 'var(--tm-teal-dark, #0B4A40)',
                            padding: '2px 8px',
                            borderRadius: '6px',
                          }}
                        >
                          {expense.paymentMethod}
                        </span>
                      </td>
                      <td
                        className="num-tabular"
                        style={{
                          padding: '14px 18px',
                          textAlign: 'right',
                          fontWeight: 700,
                          fontSize: '0.9375rem',
                          color: '#DC2626',
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                        }}
                      >
                        -₹{expense.amount.toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          <button
                            type="button"
                            onClick={() => openEdit(expense)}
                            aria-label="Edit transaction"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              border: '1px solid var(--tm-border, #D9E0DB)',
                              background: '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--tm-muted, #2D3E3A)',
                              cursor: 'pointer',
                            }}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteExpense(expense.id)}
                            aria-label="Delete transaction"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              border: '1px solid #FEE2E2',
                              background: '#FFF5F5',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#DC2626',
                              cursor: 'pointer',
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr
                  style={{
                    background: 'var(--tm-bg, #F4F6F1)',
                    borderTop: '2px solid var(--tm-border, #D9E0DB)',
                  }}
                >
                  <td
                    colSpan={4}
                    style={{
                      padding: '16px 18px',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                      fontWeight: 700,
                      color: 'var(--tm-ink, #0F1F1C)',
                    }}
                  >
                    NET SETTLED TOTAL ({filtered.length} TRANSACTIONS)
                  </td>
                  <td
                    className="num-tabular"
                    style={{
                      padding: '16px 18px',
                      textAlign: 'right',
                      fontWeight: 800,
                      fontSize: '1.05rem',
                      color: '#DC2626',
                      fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                    }}
                  >
                    -₹{total.toLocaleString('en-IN')}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Expense Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Ledger Record' : 'Record New Expense'}
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', width: '100%' }}>
            <Button onClick={() => setModalOpen(false)} variant="secondary" size="md">
              Cancel
            </Button>
            <Button onClick={handleSubmit} variant="primary" size="md" icon={Check}>
              {editId ? 'Update Record' : 'Record to Ledger'}
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input
              label="Amount (₹) *"
              type="number"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              error={errors.amount}
              required
            />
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
                Category
              </label>
              <select
                className="form-input form-select"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                style={{ minHeight: '44px', height: '44px' }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Description *"
            placeholder="e.g. Sunset Boat Cruise or IRCTC 3AC Ticket"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            error={errors.description}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input
              label="Date *"
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              error={errors.date}
              required
            />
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
                Payment Method
              </label>
              <select
                className="form-input form-select"
                value={form.paymentMethod}
                onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                style={{ minHeight: '44px', height: '44px' }}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {trips.length > 0 && (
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
                Associated Expedition
              </label>
              <select
                className="form-input form-select"
                value={form.tripId}
                onChange={(e) => setForm((p) => ({ ...p, tripId: e.target.value }))}
                style={{ minHeight: '44px', height: '44px' }}
              >
                <option value="">Default Active Expedition</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.destination} ({t.startDate})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
