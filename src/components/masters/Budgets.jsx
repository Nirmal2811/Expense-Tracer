import React, { useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTarget, FiX } from 'react-icons/fi';
import { MdWarning } from 'react-icons/md';
import { toast } from 'react-toastify';
import { useData } from '../../context/DataContext';
import { getCategoryIcon } from '../../hooks/useUserData';

const fmt = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const PlusIcon = () => <FiPlus style={{ width: '15px', height: '15px' }} />;
const EditIcon = () => <FiEdit2 style={{ width: '13px', height: '13px' }} />;
const TrashIcon = () => <FiTrash2 style={{ width: '13px', height: '13px' }} />;

const BLANK = { category: 'Food & Dining', budgeted: '' };

/* ── Bar ── */
const BudgetBar = ({ budgeted, spent, color }) => {
  const pct  = budgeted > 0 ? Math.min(Math.round((spent / budgeted) * 100), 100) : 0;
  const over = pct >= 90;
  const warn = pct >= 75;
  const fill = over ? 'var(--danger)' : warn ? 'var(--warning)' : color;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          {fmt(spent)} <span style={{ color: 'var(--text-tertiary)' }}>of {fmt(budgeted)}</span>
        </span>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: over ? 'var(--danger)' : warn ? 'var(--warning)' : 'var(--success)' }}>
          {pct}%
        </span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%`, background: fill }} />
      </div>
      {over && spent > budgeted && (
        <div style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: '0.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <MdWarning style={{ width: '12px', height: '12px' }} /> {fmt(spent - budgeted)} over budget
        </div>
      )}
    </div>
  );
};

/* ── Modal ── */
const BudgetModal = ({ budget, categories, onClose, onSave }) => {
  const [form, setForm] = useState(budget ? { category: budget.category, budgeted: budget.budgeted } : BLANK);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.budgeted || isNaN(form.budgeted) || Number(form.budgeted) <= 0) {
      toast.error('Enter a valid budget amount'); return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch {
      toast.error('Failed to save budget');
    } finally {
      setSaving(false);
    }
  };

  const cat = categories.find((c) => c.name === form.category);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-title">{budget ? 'Edit Budget' : 'Set Budget'}</span>
          <button className="modal-close" onClick={onClose}><FiX style={{ width: '18px', height: '18px' }} /></button>
        </div>
        <div className="modal-form">
          <div className="modal-field">
            <label className="modal-label">Category</label>
            <select className="modal-select" value={form.category}
              onChange={(e) => set('category', e.target.value)} disabled={!!budget}>
              {categories.filter((c) => c.type === 'expense').map((c) => (
                <option key={c.id} value={c.name}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
          <div className="modal-field">
            <label className="modal-label">Monthly Budget (₹)</label>
            <input className="modal-input" type="number" placeholder="0" value={form.budgeted}
              onChange={(e) => set('budgeted', e.target.value)} min="0" />
          </div>
          {cat && Number(form.budgeted) > 0 && (
            <div style={{ background: 'var(--bg-secondary)', borderRadius: 10, padding: '0.75rem 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Spent amount will be tracked automatically from your transactions.
            </div>
          )}
          <div className="modal-footer">
            <button className="btn-modal-cancel" onClick={onClose}>Cancel</button>
            <button className="btn-modal-save" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : budget ? 'Save Changes' : 'Set Budget'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Budgets ── */
const Budgets = () => {
  const { budgets, categories, addBudget, updateBudget, deleteBudget } = useData();
  const [modalOpen, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const now = new Date();
  const currentMonthLabel = `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;

  const totalBudgeted = budgets.reduce((s, b) => s + b.budgeted, 0);
  const totalSpent    = budgets.reduce((s, b) => s + b.spent, 0);
  const overBudget    = budgets.filter((b) => b.spent > b.budgeted).length;
  const remaining     = totalBudgeted - totalSpent;

  const handleSave = async (form) => {
    const cat = categories.find((c) => c.name === form.category);
    const payload = {
      category: form.category,
      budgeted: Number(form.budgeted),
      icon:     cat?.icon  || 'box',
      color:    cat?.color || '#6366f1',
    };
    if (editing) {
      await updateBudget(editing.id, payload);
      toast.success('Budget updated');
    } else {
      await addBudget(payload);
      toast.success('Budget set');
    }
    setEditing(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteBudget(id);
      toast.success('Budget removed');
    } catch {
      toast.error('Failed to remove budget');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Budgets</h2>
          <p>Set and track monthly spending limits by category</p>
        </div>
        <button className="btn-primary-action" onClick={() => { setEditing(null); setModal(true); }}>
          <PlusIcon /> Set Budget
        </button>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Budgeted', value: fmt(totalBudgeted),              color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
          { label: 'Total Spent',    value: fmt(totalSpent),                 color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
          { label: 'Remaining',      value: fmt(Math.max(remaining, 0)),     color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
          { label: 'Over Budget',    value: `${overBudget} categories`,      color: overBudget > 0 ? '#ef4444' : '#10b981', bg: overBudget > 0 ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.12)' },
        ].map((s) => (
          <div key={s.label} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 16, padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>{s.label}</span>
              <span style={{ width: 36, height: 36, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, fontSize: '1.2rem', fontWeight: 700 }}>₹</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Overall progress */}
      {budgets.length > 0 && (
        <div className="chart-card" style={{ marginBottom: '1.25rem' }}>
          <div className="chart-header" style={{ marginBottom: '1rem' }}>
            <div>
              <div className="chart-title">Monthly Overview — {currentMonthLabel}</div>
              <div className="chart-subtitle">{fmt(totalSpent)} spent of {fmt(totalBudgeted)} total budget</div>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: totalSpent <= totalBudgeted ? 'var(--success)' : 'var(--danger)' }}>
              {totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0}%
            </div>
          </div>
          <BudgetBar budgeted={totalBudgeted} spent={totalSpent} color="#6366f1" />
        </div>
      )}

      {/* Budget cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
        {budgets.map((b) => {
          const over = b.spent > b.budgeted;
          return (
            <div key={b.id} className="chart-card" style={{ transition: 'all 0.22s' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div className="item-with-icon">
                  <div className="item-icon-box" style={{ background: b.color + '20', width: 42, height: 42 }}>
                    {b.icon}
                  </div>
                  <div>
                    <div className="item-name">{b.category}</div>
                    <div className="item-sub">
                      {over
                        ? <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Over budget!</span>
                        : <span>{fmt(b.budgeted - b.spent)} remaining</span>
                      }
                    </div>
                  </div>
                </div>
                <div className="action-btns">
                  <button className="action-btn edit" onClick={() => { setEditing({ ...b }); setModal(true); }} title="Edit"><EditIcon /></button>
                  <button className="action-btn delete" onClick={() => handleDelete(b.id)} title="Delete"><TrashIcon /></button>
                </div>
              </div>
              <BudgetBar budgeted={b.budgeted} spent={b.spent} color={b.color} />
            </div>
          );
        })}

        {budgets.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-state-icon"><FiTarget style={{ width: '3rem', height: '3rem' }} /></div>
            <p>No budgets set. Click "Set Budget" to get started.</p>
          </div>
        )}
      </div>

      {modalOpen && (
        <BudgetModal
          budget={editing}
          categories={categories}
          onClose={() => { setModal(false); setEditing(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Budgets;
