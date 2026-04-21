import React, { useState, useMemo, useEffect } from 'react';
import { FiSearch, FiEdit2, FiTrash2, FiPlus, FiTrendingUp, FiX, FiList, FiBarChart2, FiAward, FiLoader, FiRepeat, FiDollarSign, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { MdTrendingUp, MdRepeat } from 'react-icons/md';
import { toast } from 'react-toastify';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { useData } from '../../context/DataContext';
import { CATEGORY_ICONS, getCategoryIcon } from '../../hooks/useUserData';

/* ── Helpers ──────────────────────────────── */
const fmt = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');
const fmtK = (n) => {
  if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (n >= 1000)   return '₹' + (n / 1000).toFixed(0) + 'K';
  return '₹' + n;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const ordinal = (n) => {
  const s = ['th','st','nd','rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const INCOME_COLORS = ['#10b981','#6366f1','#f59e0b','#3b82f6','#ec4899','#06b6d4','#8b5cf6'];

/* ── Custom Tooltip ───────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--card-bg)', border: '1px solid var(--card-border)',
      borderRadius: 10, padding: '10px 14px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.15)', fontSize: '0.82rem',
    }}>
      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
          <span style={{ color: 'var(--text-secondary)' }}>{p.name}:</span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>₹{Number(p.value).toLocaleString('en-IN')}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Income Transaction Modal ─────────────── */
const BLANK = { title: '', category: 'Salary', amount: '', type: 'income', date: '', note: '', accountId: '' };

const IncomeModal = ({ tx, categories, accounts, onClose, onSave }) => {
  const incomeCats = categories.filter(c => c.type === 'income');
  const defaultCat = incomeCats[0]?.name || 'Salary';
  const [form, setForm] = useState(tx || { ...BLANK, category: defaultCat });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim())                                          { toast.error('Title is required'); return; }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    if (!form.date)                                                  { toast.error('Date is required'); return; }
    setSaving(true);
    try {
      await onSave({ ...form, type: 'income' });
      onClose();
    } catch {
      toast.error('Failed to save income');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><FiDollarSign style={{ width: '16px', height: '16px' }} /> {tx ? 'Edit Income' : 'Add Income'}</span>
          <button className="modal-close" onClick={onClose}><FiX style={{ width: '18px', height: '18px' }} /></button>
        </div>
        <div className="modal-form">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Title</label>
              <input className="modal-input" placeholder="e.g. Monthly Salary" value={form.title}
                onChange={e => set('title', e.target.value)} />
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
                  onChange={e => set('amount', e.target.value)}
                  min="0"
                  style={{
                    paddingLeft: '2rem',
                    paddingRight: '2.5rem'
                  }}
                />
                <div style={{ position: 'absolute', right: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => set('amount', String(Number(form.amount || 0) + 1))}
                    style={{
                      width: '24px', height: '20px', border: 'none', background: 'none',
                      cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'var(--text-secondary)',
                      transition: 'color 0.15s'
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
                      justifyContent: 'center', color: 'var(--text-secondary)',
                      transition: 'color 0.15s'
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
              <select className="modal-select" value={form.category} onChange={e => set('category', e.target.value)}>
                {(incomeCats.length > 0 ? incomeCats : categories).map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Date</label>
              <input className="modal-input" type="date" value={form.date}
                onChange={e => set('date', e.target.value)} />
            </div>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Note (optional)</label>
              <input className="modal-input" placeholder="e.g. Q1 bonus included" value={form.note}
                onChange={e => set('note', e.target.value)} />
            </div>
            {accounts?.length > 0 && (
              <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
                <label className="modal-label">Account (optional)</label>
                <select className="modal-select" value={form.accountId || ''} onChange={e => set('accountId', e.target.value)}>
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
              {saving ? 'Saving…' : tx ? 'Save Changes' : 'Add Income'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Recurring Income Modal ───────────────── */
const REC_BLANK = { title: '', category: 'Salary', amount: '', type: 'income', dayOfMonth: '1', note: '', accountId: '' };

const RecurringIncomeModal = ({ categories, accounts, onClose, onSave }) => {
  const incomeCats = categories.filter(c => c.type === 'income');
  const [form, setForm] = useState({ ...REC_BLANK, category: incomeCats[0]?.name || 'Salary' });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim())                                              { toast.error('Title is required'); return; }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    if (!form.dayOfMonth || Number(form.dayOfMonth) < 1 || Number(form.dayOfMonth) > 31)
      { toast.error('Day must be between 1 and 31'); return; }
    setSaving(true);
    try {
      await onSave({ ...form, type: 'income' });
      onClose();
    } catch {
      toast.error('Failed to save recurring income');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><FiRepeat style={{ width: '16px', height: '16px' }} /> Add Recurring Income</span>
          <button className="modal-close" onClick={onClose}><FiX style={{ width: '18px', height: '18px' }} /></button>
        </div>
        <div className="modal-form">
          <div style={{
            background: 'rgba(16,185,129,0.08)', borderRadius: 10,
            padding: '0.65rem 0.9rem', fontSize: '0.8rem', color: 'var(--text-secondary)',
            marginBottom: '0.25rem',
          }}>
            This income will be added automatically on the chosen day every month.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Title</label>
              <input className="modal-input" placeholder="e.g. Monthly Salary" value={form.title}
                onChange={e => set('title', e.target.value)} />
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
                  onChange={e => set('amount', e.target.value)}
                  min="0"
                  style={{
                    paddingLeft: '2rem',
                    paddingRight: '2.5rem'
                  }}
                />
                <div style={{ position: 'absolute', right: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => set('amount', String(Number(form.amount || 0) + 1))}
                    style={{
                      width: '24px', height: '20px', border: 'none', background: 'none',
                      cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'var(--text-secondary)',
                      transition: 'color 0.15s'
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
                      justifyContent: 'center', color: 'var(--text-secondary)',
                      transition: 'color 0.15s'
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
              <select className="modal-select" value={form.category} onChange={e => set('category', e.target.value)}>
                {(incomeCats.length > 0 ? incomeCats : categories).map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Day of Month (1–31)</label>
              <input className="modal-input" type="number" placeholder="1" value={form.dayOfMonth}
                onChange={e => set('dayOfMonth', e.target.value)} min="1" max="31" />
            </div>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Note (optional)</label>
              <input className="modal-input" placeholder="e.g. Company salary" value={form.note}
                onChange={e => set('note', e.target.value)} />
            </div>
            {accounts?.length > 0 && (
              <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
                <label className="modal-label">Account (optional)</label>
                <select className="modal-select" value={form.accountId || ''} onChange={e => set('accountId', e.target.value)}>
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
              {saving ? 'Saving…' : 'Add Recurring Income'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Income Page ──────────────────────────── */
const Income = ({ topbarSearch = '' }) => {
  const {
    loading, transactions, categories, accounts, monthlyData,
    addTransaction, updateTransaction, deleteTransaction,
    recurringTemplates, addRecurring, deleteRecurring,
  } = useData();

  const [search, setSearch]     = useState('');

  useEffect(() => { setSearch(topbarSearch); }, [topbarSearch]);
  const [catFilter, setCat]     = useState('all');
  const [modalOpen, setModal]   = useState(false);
  const [editing, setEditing]   = useState(null);
  const [recOpen, setRecOpen]   = useState(false);
  const [showRec, setShowRec]   = useState(true);

  /* Filter to income-only transactions */
  const incomeTransactions = useMemo(() =>
    [...transactions]
      .filter(tx => tx.type === 'income')
      .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [transactions]
  );

  const recurringIncome = useMemo(() =>
    recurringTemplates.filter(t => t.type === 'income'),
    [recurringTemplates]
  );

  /* Filtered list */
  const filtered = useMemo(() => incomeTransactions.filter(tx => {
    const searchLower = search.toLowerCase();
    const matchSearch = !search.trim() ||
      tx.title?.toLowerCase().includes(searchLower) ||
      tx.category?.toLowerCase().includes(searchLower) ||
      tx.note?.toLowerCase().includes(searchLower) ||
      String(Math.abs(tx.amount || 0)).includes(search) ||
      fmt(tx.amount)?.includes(search);
    
    const matchCat = catFilter === 'all' || tx.category === catFilter;
    return matchSearch && matchCat;
  }), [incomeTransactions, search, catFilter]);

  /* Stat summary */
  const now = new Date();
  const thisMonthIncome = useMemo(() =>
    incomeTransactions
      .filter(tx => {
        const d = new Date(tx.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, t) => s + Math.abs(t.amount), 0),
    [incomeTransactions]
  );

  const lastMonthIncome = useMemo(() => {
    const ref = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return incomeTransactions
      .filter(tx => {
        const d = new Date(tx.date);
        return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
      })
      .reduce((s, t) => s + Math.abs(t.amount), 0);
  }, [incomeTransactions]);

  const totalAllTime   = useMemo(() => incomeTransactions.reduce((s, t) => s + Math.abs(t.amount), 0), [incomeTransactions]);
  const avgPerTx       = incomeTransactions.length > 0 ? totalAllTime / incomeTransactions.length : 0;
  const monthDelta     = lastMonthIncome > 0 ? +(((thisMonthIncome - lastMonthIncome) / lastMonthIncome) * 100).toFixed(1) : 0;

  /* Income by category this month */
  const categoryBreakdown = useMemo(() => {
    const map = {};
    incomeTransactions.forEach(tx => {
      const d = new Date(tx.date);
      if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return;
      const cat = tx.category || 'Others';
      map[cat] = (map[cat] || 0) + Math.abs(tx.amount);
    });
    return Object.entries(map)
      .map(([name, value], i) => ({ name, value, color: INCOME_COLORS[i % INCOME_COLORS.length] }))
      .sort((a, b) => b.value - a.value);
  }, [incomeTransactions]);

  const topSource = categoryBreakdown[0]?.name || '—';

  /* Income categories for filter dropdown */
  const incomeCategories = useMemo(() =>
    categories.filter(c => c.type === 'income'),
    [categories]
  );

  const handleSave = async (form) => {
    if (editing) {
      await updateTransaction(editing.id, form);
      toast.success('Income updated');
    } else {
      await addTransaction(form);
      toast.success('Income added');
    }
    setEditing(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
      toast.success('Income deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (tx) => {
    setEditing({ ...tx, amount: Math.abs(tx.amount), date: tx.date || '' });
    setModal(true);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '40vh' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}><FiLoader style={{ animation: 'spin 1s linear infinite' }} /></div>
          <p>Loading income data…</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Income</h2>
          <p>Track all your income sources and trends</p>
        </div>
        <button className="btn-primary-action" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
          onClick={() => { setEditing(null); setModal(true); }}>
          <FiPlus style={{ width: 15, height: 15 }} /> Add Income
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          {
            label: 'This Month',
            value: fmtK(thisMonthIncome),
            sub: monthDelta !== 0 ? `${monthDelta > 0 ? '+' : ''}${monthDelta}% vs last month` : 'No prior month data',
            color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: <FiDollarSign style={{ width: 18, height: 18 }} />,
          },
          {
            label: 'Total Transactions',
            value: incomeTransactions.length,
            sub: `${filtered.length} matching filters`,
            color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: <FiList style={{ width: 18, height: 18 }} />,
          },
          {
            label: 'Avg per Transaction',
            value: fmtK(avgPerTx),
            sub: 'All-time average',
            color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: <FiBarChart2 style={{ width: 18, height: 18 }} />,
          },
          {
            label: 'Top Source',
            value: topSource,
            sub: `This month — ${categoryBreakdown.length} source${categoryBreakdown.length !== 1 ? 's' : ''}`,
            color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', icon: <FiAward style={{ width: 18, height: 18 }} />,
          },
        ].map(s => (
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
            <div style={{ fontSize: '0.75rem', color: s.color, fontWeight: 600 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
        {/* Income Trend */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Income Trend</div>
              <div className="chart-subtitle">Last 6 months</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={fmtK} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2.5}
                fill="url(#incomeGrad)" dot={{ r: 3, fill: '#10b981', strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Income by Source */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">By Source</div>
              <div className="chart-subtitle">This month's breakdown</div>
            </div>
          </div>
          {categoryBreakdown.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
              No income recorded this month
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryBreakdown} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={fmtK} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Income" radius={[6, 6, 0, 0]}>
                  {categoryBreakdown.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recurring Income Panel */}
      <div className="chart-card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showRec ? '1rem' : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiRepeat style={{ width: 18, height: 18, color: '#10b981' }} />
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Recurring Income</span>
            {recurringIncome.length > 0 && (
              <span style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', borderRadius: 20, padding: '1px 8px', fontSize: '0.72rem', fontWeight: 700 }}>
                {recurringIncome.length}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => setRecOpen(true)} style={{
              background: 'rgba(16,185,129,0.1)', color: '#10b981', border: 'none',
              borderRadius: 8, padding: '0.35rem 0.75rem', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.3rem',
            }}>
              <FiPlus style={{ width: 14, height: 14 }} /> Add Recurring
            </button>
            <button onClick={() => setShowRec(v => !v)} style={{
              background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', fontSize: '0.8rem', padding: '0 0.25rem',
            }}>
              {showRec ? '▲' : '▼'}
            </button>
          </div>
        </div>

        {showRec && (
          recurringIncome.length === 0 ? (
            <div style={{ color: 'var(--text-tertiary)', fontSize: '0.82rem', paddingBottom: '0.25rem' }}>
              No recurring income set. Add your salary, freelance payments, dividends, etc.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {recurringIncome.map(t => (
                <div key={t.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'var(--bg-secondary)', borderRadius: 10, padding: '0.6rem 0.875rem',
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
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#10b981' }}>
                      +{fmt(t.amount)}
                    </span>
                    <button onClick={async () => {
                      try { await deleteRecurring(t.id); toast.success('Recurring removed'); }
                      catch { toast.error('Failed to remove'); }
                    }} style={{
                      background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none',
                      borderRadius: 6, padding: '0.25rem 0.5rem', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600,
                    }}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <FiSearch style={{ width: 15, height: 15 }} />
          <input placeholder="Search income…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={catFilter} onChange={e => setCat(e.target.value)}>
          <option value="all">All Sources</option>
          {incomeCategories.map(c => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="master-card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FiDollarSign style={{ fontSize: '2rem' }} /></div>
            <p>{incomeTransactions.length === 0
              ? 'No income recorded yet. Add your first income entry!'
              : 'No income matches your filters.'}</p>
          </div>
        ) : (
          <table className="master-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Source</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(tx => (
                <tr key={tx.id}>
                  <td>
                    <div className="item-with-icon">
                      <div className="item-icon-box" style={{ background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                        {React.createElement(getCategoryIcon(tx.category), { style: { width: '1.2rem', height: '1.2rem' } })}
                      </div>
                      <div>
                        <div className="item-name" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          {tx.title}
                          {tx.recurringId && (
                            <span style={{
                              fontSize: '0.65rem', background: 'rgba(16,185,129,0.12)',
                              color: '#10b981', borderRadius: 4, padding: '1px 5px', fontWeight: 600,
                              display: 'inline-flex', alignItems: 'center', gap: '3px',
                            }}><FiRepeat style={{ width: 10, height: 10 }} /> recurring</span>
                          )}
                        </div>
                        {tx.note && <div className="item-sub">{tx.note}</div>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="category-badge" style={{ background: 'rgba(16,185,129,0.1)', color: '#059669' }}>
                      {tx.category}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                    {formatDate(tx.date)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#10b981' }}>
                      +{fmt(tx.amount)}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns" style={{ justifyContent: 'center' }}>
                      <button className="action-btn edit" onClick={() => handleEdit(tx)} title="Edit">
                        <FiEdit2 style={{ width: 13, height: 13 }} />
                      </button>
                      <button className="action-btn delete" onClick={() => handleDelete(tx.id)} title="Delete">
                        <FiTrash2 style={{ width: 13, height: 13 }} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {modalOpen && (
        <IncomeModal
          tx={editing}
          categories={categories}
          accounts={accounts}
          onClose={() => { setModal(false); setEditing(null); }}
          onSave={handleSave}
        />
      )}
      {recOpen && (
        <RecurringIncomeModal
          categories={categories}
          accounts={accounts}
          onClose={() => setRecOpen(false)}
          onSave={addRecurring}
        />
      )}
    </div>
  );
};

export default Income;
