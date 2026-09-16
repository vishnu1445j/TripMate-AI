import React, { useState, useMemo } from 'react';
import { Plus, Search, Filter, Trash2, Edit3, X, Check, ChevronDown } from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['Transportation', 'Accommodation', 'Food', 'Activities', 'Shopping', 'Other'];
const PAYMENT_METHODS = ['Cash', 'Card', 'UPI', 'Other'];

const CAT_EMOJI = {
  Transportation: '🚌', Accommodation: '🏨', Food: '🍽️',
  Activities: '🎯', Shopping: '🛍️', Other: '📦'
};

const emptyForm = { tripId: '', category: 'Food', amount: '', description: '', date: new Date().toISOString().slice(0, 10), paymentMethod: 'UPI' };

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

  const activeTrip = trips.find(t => t.status === 'active');

  const validate = () => {
    const e = {};
    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0) e.amount = 'Enter a valid amount';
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
      addExpense({ ...form, amount: parseFloat(form.amount), tripId: form.tripId || activeTrip?.id || 't3' });
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    let list = [...expenses];
    if (search) list = list.filter(e => e.description.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase()));
    if (filterCat !== 'All') list = list.filter(e => e.category === filterCat);
    if (filterDate) list = list.filter(e => e.date === filterDate);
    switch (sortBy) {
      case 'amount-desc': list.sort((a, b) => b.amount - a.amount); break;
      case 'amount-asc': list.sort((a, b) => a.amount - b.amount); break;
      case 'date-desc': list.sort((a, b) => b.date.localeCompare(a.date)); break;
      case 'date-asc': list.sort((a, b) => a.date.localeCompare(b.date)); break;
    }
    return list;
  }, [expenses, search, filterCat, filterDate, sortBy]);

  const total = filtered.reduce((a, e) => a + e.amount, 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTotal = expenses.filter(e => e.date === todayStr).reduce((a, e) => a + e.amount, 0);
  const largest = expenses.reduce((max, e) => e.amount > (max?.amount || 0) ? e : max, null);
  const remaining = activeTrip ? activeTrip.budget - expenses.filter(e => e.tripId === activeTrip.id).reduce((a, e) => a + e.amount, 0) : 0;

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Expenses</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Track and manage your travel spending</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary">
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: "Total Expenses", value: `₹${total.toLocaleString('en-IN')}`, sub: `${filtered.length} transactions` },
          { label: "Today's Spending", value: `₹${todayTotal.toLocaleString('en-IN')}`, sub: 'Today' },
          { label: "Largest Expense", value: largest ? `₹${largest.amount.toLocaleString('en-IN')}` : '—', sub: largest?.description || 'None' },
          { label: "Remaining Budget", value: activeTrip ? `₹${remaining.toLocaleString('en-IN')}` : '—', sub: activeTrip?.destination || 'No active trip', color: remaining < 0 ? 'var(--danger)' : 'var(--success)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ fontSize: 22, color: s.color || 'var(--text-primary)' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 18px' }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '2 1 200px', minWidth: 180 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search expenses..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {/* Category filter */}
          <select className="form-input form-select" style={{ flex: '1 1 140px', minWidth: 130 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>

          {/* Date filter */}
          <input type="date" className="form-input" style={{ flex: '1 1 140px', minWidth: 130 }} value={filterDate} onChange={e => setFilterDate(e.target.value)} />

          {/* Sort */}
          <select className="form-input form-select" style={{ flex: '1 1 140px', minWidth: 130 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date-desc">Date (Newest)</option>
            <option value="date-asc">Date (Oldest)</option>
            <option value="amount-desc">Amount (High–Low)</option>
            <option value="amount-asc">Amount (Low–High)</option>
          </select>

          {(search || filterCat !== 'All' || filterDate) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterCat('All'); setFilterDate(''); }}>
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Expense Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💸</div>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 6, color: 'var(--text-secondary)' }}>No expenses found</div>
            <div style={{ fontSize: 13 }}>Add your first expense or adjust filters.</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Payment</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(expense => (
                  <tr key={expense.id}>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{expense.date}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{expense.description}</div>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 999, background: 'var(--bg-surface)', fontSize: 12, fontWeight: 600 }}>
                        {CAT_EMOJI[expense.category] || '📦'} {expense.category}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{expense.paymentMethod}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--danger)', fontSize: 15 }}>
                      -₹{expense.amount.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        <button onClick={() => openEdit(expense)} className="btn btn-ghost btn-sm" style={{ padding: '5px 8px' }}>
                          <Edit3 size={14} />
                        </button>
                        <button onClick={() => deleteExpense(expense.id)} className="btn btn-danger btn-sm" style={{ padding: '5px 8px' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text-secondary)', borderTop: '2px solid var(--border)' }}>
                    Total ({filtered.length} items)
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 800, fontSize: 16, color: 'var(--danger)', borderTop: '2px solid var(--border)' }}>
                    -₹{total.toLocaleString('en-IN')}
                  </td>
                  <td style={{ borderTop: '2px solid var(--border)' }} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Expense' : 'Add Expense'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button onClick={handleSubmit} className="btn btn-primary">
              <Check size={16} /> {editId ? 'Update' : 'Add'} Expense
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-responsive-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Amount (₹) *</label>
              <input type="number" className="form-input" placeholder="0.00" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
              {errors.amount && <div className="form-error">{errors.amount}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input form-select" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <input className="form-input" placeholder="What did you spend on?" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            {errors.description && <div className="form-error">{errors.description}</div>}
          </div>
          <div className="grid-responsive-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" className="form-input" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
              {errors.date && <div className="form-error">{errors.date}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-input form-select" value={form.paymentMethod} onChange={e => setForm(p => ({ ...p, paymentMethod: e.target.value }))}>
                {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          {trips.length > 0 && (
            <div className="form-group">
              <label className="form-label">Trip</label>
              <select className="form-input form-select" value={form.tripId} onChange={e => setForm(p => ({ ...p, tripId: e.target.value }))}>
                <option value="">Select Trip</option>
                {trips.map(t => <option key={t.id} value={t.id}>{t.destination} ({t.startDate})</option>)}
              </select>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
