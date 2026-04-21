import React, { useState, useEffect } from 'react';
import { FiSearch, FiEdit2, FiTrash2, FiPlus, FiList, FiTrendingDown, FiTrendingUp, FiCheckCircle, FiAlertCircle, FiX, FiRepeat, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useData } from '../../context/DataContext';
import { CATEGORY_ICONS, getCategoryIcon } from '../../hooks/useUserData';

const ordinal = (n) => {
  const s = ['th','st','nd','rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

/* ── Helpers ── */
const fmt = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const SearchIcon = () => <FiSearch style={{ width: '15px', height: '15px' }} />;
const EditIcon = () => <FiEdit2 style={{ width: '13px', height: '13px' }} />;
const TrashIcon = () => <FiTrash2 style={{ width: '13px', height: '13px' }} />;
const PlusIcon = () => <FiPlus style={{ width: '15px', height: '15px' }} />;

const BLANK = { title: '', category: 'Food & Dining', amount: '', type: 'expense', date: '', note: '', accountId: '' };

/* ── Modal ── */
const TxModal = ({ tx, categories, accounts, onClose, onSave }) => {
  const [form, setForm] = useState(tx || BLANK);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim())                                    { toast.error('Title is required'); return; }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    if (!form.date)                                            { toast.error('Date is required'); return; }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch {
      toast.error('Failed to save transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-title">{tx ? 'Edit Transaction' : 'Add Transaction'}</span>
          <button className="modal-close" onClick={onClose}><FiX style={{ width: '18px', height: '18px' }} /></button>
        </div>
        <div className="modal-form">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Title</label>
              <input className="modal-input" placeholder="e.g. Swiggy Order" value={form.title}
                onChange={(e) => set('title', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Type</label>
              <select className="modal-select" value={form.type} onChange={(e) => set('type', e.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Amount (₹)</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{
                  position: 'absolute', left: '0.875rem', fontSize: '1rem', fontWeight: 700,
                  color: 'var(--text-secondary)', pointerEvents: 'none'
                }}>
                  ₹
                </span>
                <input
                  className="modal-input"
                  type="number"
                  placeholder="0"
                  value={form.amount}
                  onChange={(e) => set('amount', e.target.value)}
                  min="0"
                  style={{ paddingLeft: '2rem', paddingRight: '2.5rem' }}
                />
                <div style={{ position: 'absolute', right: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => set('amount', String(Number(form.amount || 0) + 1))}
                    style={{
                      width: '24px', height: '20px', border: 'none', background: 'none',
                      cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'var(--text-secondary)', transition: 'color 0.15s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                    title="Increase"
                  >
                    <FiChevronUp style={{ width: '16px', height: '16px' }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => set('amount', String(Math.max(0, Number(form.amount || 0) - 1)))}
                    style={{
                      width: '24px', height: '20px', border: 'none', background: 'none',
                      cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'var(--text-secondary)', transition: 'color 0.15s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                    title="Decrease"
                  >
                    <FiChevronDown style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
                <style>{`
                  input[type="number"]::-webkit-outer-spin-button,
                  input[type="number"]::-webkit-inner-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                  }
                  input[type="number"] {
                    -moz-appearance: textfield;
                  }
                `}</style>
              </div>
            </div>
            <div className="modal-field">
              <label className="modal-label">Category</label>
              <select className="modal-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Date</label>
              <input className="modal-input" type="date" value={form.date}
                onChange={(e) => set('date', e.target.value)} />
            </div>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Note (optional)</label>
              <input className="modal-input" placeholder="Add a note…" value={form.note}
                onChange={(e) => set('note', e.target.value)} />
            </div>
            {accounts?.length > 0 && (
              <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
                <label className="modal-label">Account (optional)</label>
                <select className="modal-select" value={form.accountId || ''} onChange={(e) => set('accountId', e.target.value)}>
                  <option value="">— No account —</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name} (₹{Number(a.balance || 0).toLocaleString('en-IN')})</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn-modal-cancel" onClick={onClose}>Cancel</button>
            <button className="btn-modal-save" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : tx ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Recurring Modal ── */
const REC_BLANK = { title: '', category: 'Salary', amount: '', type: 'income', dayOfMonth: '3', note: '', accountId: '' };

const RecurringModal = ({ categories, accounts, onClose, onSave }) => {
  const [form, setForm] = useState(REC_BLANK);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim())                                              { toast.error('Title is required'); return; }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    if (!form.dayOfMonth || Number(form.dayOfMonth) < 1 || Number(form.dayOfMonth) > 31)
      { toast.error('Day must be between 1 and 31'); return; }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch {
      toast.error('Failed to save recurring transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><FiRepeat style={{ width: '16px', height: '16px' }} /> Add Recurring Transaction</span>
          <button className="modal-close" onClick={onClose}><FiX style={{ width: '18px', height: '18px' }} /></button>
        </div>
        <div className="modal-form">
          <div style={{
            background: 'rgba(99,102,241,0.08)', borderRadius: 10,
            padding: '0.65rem 0.9rem', fontSize: '0.8rem', color: 'var(--text-secondary)',
            marginBottom: '0.25rem',
          }}>
            This transaction will be added automatically on the chosen day every month.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Title</label>
              <input className="modal-input" placeholder="e.g. Monthly Salary" value={form.title}
                onChange={(e) => set('title', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Type</label>
              <select className="modal-select" value={form.type} onChange={(e) => set('type', e.target.value)}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Amount (₹)</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{
                  position: 'absolute', left: '0.875rem', fontSize: '1rem', fontWeight: 700,
                  color: 'var(--text-secondary)', pointerEvents: 'none'
                }}>
                  ₹
                </span>
                <input
                  className="modal-input"
                  type="number"
                  placeholder="0"
                  value={form.amount}
                  onChange={(e) => set('amount', e.target.value)}
                  min="0"
                  style={{ paddingLeft: '2rem', paddingRight: '2.5rem' }}
                />
                <div style={{ position: 'absolute', right: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => set('amount', String(Number(form.amount || 0) + 1))}
                    style={{
                      width: '24px', height: '20px', border: 'none', background: 'none',
                      cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'var(--text-secondary)', transition: 'color 0.15s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                    title="Increase"
                  >
                    <FiChevronUp style={{ width: '16px', height: '16px' }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => set('amount', String(Math.max(0, Number(form.amount || 0) - 1)))}
                    style={{
                      width: '24px', height: '20px', border: 'none', background: 'none',
                      cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'var(--text-secondary)', transition: 'color 0.15s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                    title="Decrease"
                  >
                    <FiChevronDown style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
                <style>{`
                  input[type="number"]::-webkit-outer-spin-button,
                  input[type="number"]::-webkit-inner-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                  }
                  input[type="number"] {
                    -moz-appearance: textfield;
                  }
                `}</style>
              </div>
            </div>
            <div className="modal-field">
              <label className="modal-label">Category</label>
              <select className="modal-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Day of Month (1–31)</label>
              <input className="modal-input" type="number" placeholder="3" value={form.dayOfMonth}
                onChange={(e) => set('dayOfMonth', e.target.value)} min="1" max="31" />
            </div>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Note (optional)</label>
              <input className="modal-input" placeholder="e.g. Company salary credit" value={form.note}
                onChange={(e) => set('note', e.target.value)} />
            </div>
            {accounts?.length > 0 && (
              <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
                <label className="modal-label">Account (optional)</label>
                <select className="modal-select" value={form.accountId || ''} onChange={(e) => set('accountId', e.target.value)}>
                  <option value="">— No account —</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name} (₹{Number(a.balance || 0).toLocaleString('en-IN')})</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn-modal-cancel" onClick={onClose}>Cancel</button>
            <button className="btn-modal-save" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Add Recurring'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Expenses ── */
const Expenses = ({ topbarSearch = '' }) => {
  const {
    loading, transactions, categories, accounts,
    addTransaction, updateTransaction, deleteTransaction,
    recurringTemplates, addRecurring, deleteRecurring,
  } = useData();

  const [search, setSearch]       = useState('');

  useEffect(() => { setSearch(topbarSearch); }, [topbarSearch]);
  const [typeFilter, setType]     = useState('all');
  const [catFilter, setCat]       = useState('all');
  const [modalOpen, setModal]     = useState(false);
  const [editing, setEditing]     = useState(null);
  const [recOpen, setRecOpen]     = useState(false);
  const [showRec, setShowRec]     = useState(true);

  const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  const filtered = sorted.filter((tx) => {
    const searchLower = search.toLowerCase();
    const matchSearch = !search.trim() ||
      tx.title?.toLowerCase().includes(searchLower) ||
      tx.category?.toLowerCase().includes(searchLower) ||
      tx.note?.toLowerCase().includes(searchLower) ||
      tx.type?.toLowerCase().includes(searchLower) ||
      String(Math.abs(tx.amount || 0)).includes(search) ||
      fmt(tx.amount)?.includes(search);
    
    const matchType = typeFilter === 'all' || tx.type === typeFilter;
    const matchCat  = catFilter  === 'all' || tx.category === catFilter;
    return matchSearch && matchType && matchCat;
  });

  const totalExpense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalIncome  = filtered.filter((t) => t.type === 'income' ).reduce((s, t) => s + t.amount, 0);

  const handleSave = async (form) => {
    if (editing) {
      await updateTransaction(editing.id, form);
      toast.success('Transaction updated');
    } else {
      await addTransaction(form);
      toast.success('Transaction added');
    }
    setEditing(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
      toast.success('Transaction deleted');
    } catch {
      toast.error('Failed to delete transaction');
    }
  };

  const handleEdit = (tx) => {
    setEditing({ ...tx, amount: Math.abs(tx.amount), date: tx.date || '' });
    setModal(true);
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Expenses</h2>
          <p>Track and manage all your transactions</p>
        </div>
        <button className="btn-primary-action" onClick={() => { setEditing(null); setModal(true); }}>
          <PlusIcon /> Add Transaction
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Transactions', value: filtered.length,                color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: <FiList style={{ width: 18, height: 18 }} /> },
          { label: 'Total Expenses',     value: fmt(totalExpense),              color: '#ef4444', bg: 'rgba(239,68,68,0.12)', icon: <FiTrendingDown style={{ width: 18, height: 18 }} /> },
          { label: 'Total Income',       value: fmt(totalIncome),               color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: <FiTrendingUp style={{ width: 18, height: 18 }} /> },
          { label: 'Net Balance',        value: fmt(totalIncome - totalExpense), color: totalIncome >= totalExpense ? '#10b981' : '#ef4444', bg: totalIncome >= totalExpense ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', icon: totalIncome >= totalExpense ? <FiCheckCircle style={{ width: 18, height: 18 }} /> : <FiAlertCircle style={{ width: 18, height: 18 }} /> },
        ].map((s) => (
          <div key={s.label} style={{
            background: 'var(--card-bg)', border: '1px solid var(--card-border)',
            borderRadius: 16, padding: '1.25rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
                {s.label}
              </span>
              <span style={{
                width: 36, height: 36, borderRadius: 10, background: s.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color,
              }}>
                {s.icon}
              </span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* ── Recurring Transactions Panel ── */}
      <div className="chart-card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showRec ? '1rem' : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiRepeat style={{ width: 18, height: 18, color: '#6366f1' }} />
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              Recurring Transactions
            </span>
            {recurringTemplates.length > 0 && (
              <span style={{
                background: 'rgba(99,102,241,0.12)', color: '#6366f1',
                borderRadius: 20, padding: '1px 8px', fontSize: '0.72rem', fontWeight: 700,
              }}>
                {recurringTemplates.length}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setRecOpen(true)}
              style={{
                background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: 'none',
                borderRadius: 8, padding: '0.35rem 0.75rem', fontSize: '0.78rem',
                fontWeight: 600, cursor: 'pointer',
              }}
            >
              + Add Recurring
            </button>
            <button
              onClick={() => setShowRec(v => !v)}
              style={{
                background: 'none', border: 'none', color: 'var(--text-tertiary)',
                cursor: 'pointer', fontSize: '0.8rem', padding: '0 0.25rem',
              }}
            >
              {showRec ? '▲' : '▼'}
            </button>
          </div>
        </div>

        {showRec && (
          recurringTemplates.length === 0 ? (
            <div style={{ color: 'var(--text-tertiary)', fontSize: '0.82rem', paddingBottom: '0.25rem' }}>
              No recurring transactions set. Add your salary, EMIs, subscriptions, etc.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {recurringTemplates.map((t) => {
                const fmt = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');
                return (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    background: 'var(--bg-secondary)', borderRadius: 10,
                    padding: '0.6rem 0.875rem',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {React.createElement(getCategoryIcon(t.category), { style: { fontSize: '1.1rem', width: '1.1rem', height: '1.1rem' } })}
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{t.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                          Every month on the {ordinal(t.dayOfMonth)} · {t.category}
                          {t.note ? ` · ${t.note}` : ''}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{
                        fontWeight: 700, fontSize: '0.9rem',
                        color: t.type === 'income' ? '#10b981' : '#ef4444',
                      }}>
                        {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                      </span>
                      <button
                        onClick={async () => {
                          try { await deleteRecurring(t.id); toast.success('Recurring removed'); }
                          catch { toast.error('Failed to remove'); }
                        }}
                        style={{
                          background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                          border: 'none', borderRadius: 6, padding: '0.25rem 0.5rem',
                          fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600,
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <SearchIcon />
          <input placeholder="Search transactions…" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={typeFilter} onChange={(e) => setType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <select className="filter-select" value={catFilter} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="master-card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FiSearch style={{ width: '3rem', height: '3rem' }} /></div>
            <p>{transactions.length === 0 ? 'No transactions yet. Add your first one!' : 'No transactions match your filters.'}</p>
          </div>
        ) : (
          <table className="master-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr key={tx.id}>
                  <td>
                    <div className="item-with-icon">
                      <div className="item-icon-box" style={{ background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)' }}>
                        {React.createElement(getCategoryIcon(tx.category), { style: { width: '1.2rem', height: '1.2rem' } })}
                      </div>
                      <div>
                        <div className="item-name" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          {tx.title}
                          {tx.recurringId && (
                            <span style={{
                              fontSize: '0.65rem', background: 'rgba(99,102,241,0.12)',
                              color: '#6366f1', borderRadius: 4, padding: '1px 5px', fontWeight: 600,
                            }}>\n                              <FiRepeat style={{ width: 10, height: 10 }} /> recurring</span>
                          )}
                        </div>
                        {tx.note && <div className="item-sub">{tx.note}</div>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="category-badge" style={{
                      background: tx.type === 'income' ? 'rgba(16,185,129,0.1)' : 'rgba(99,102,241,0.1)',
                      color:      tx.type === 'income' ? '#059669' : '#6366f1',
                    }}>
                      {tx.category}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                    {formatDate(tx.date)}
                  </td>
                  <td>
                    <span className={`badge badge-${tx.type}`}>
                      {tx.type === 'expense' ? '↓ Expense' : '↑ Income'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span className={`tx-amount ${tx.type}`} style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns" style={{ justifyContent: 'center' }}>
                      <button className="action-btn edit" onClick={() => handleEdit(tx)} title="Edit"><EditIcon /></button>
                      <button className="action-btn delete" onClick={() => handleDelete(tx.id)} title="Delete"><TrashIcon /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Transaction modal */}
      {modalOpen && (
        <TxModal
          tx={editing}
          categories={categories}
          accounts={accounts}
          onClose={() => { setModal(false); setEditing(null); }}
          onSave={handleSave}
        />
      )}

      {/* Recurring modal */}
      {recOpen && (
        <RecurringModal
          categories={categories}
          accounts={accounts}
          onClose={() => setRecOpen(false)}
          onSave={addRecurring}
        />
      )}
    </div>
  );
};

export default Expenses;
