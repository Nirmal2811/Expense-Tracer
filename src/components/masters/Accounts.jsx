import React, { useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiBriefcase, FiX, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useData } from '../../context/DataContext';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const PlusIcon = () => <FiPlus style={{ width: '15px', height: '15px' }} />;
const EditIcon = () => <FiEdit2 style={{ width: '13px', height: '13px' }} />;
const TrashIcon = () => <FiTrash2 style={{ width: '13px', height: '13px' }} />;

const ACCOUNT_TYPES  = ['Bank', 'Cash', 'Wallet', 'Investment', 'Credit Card', 'Other'];
const ACCOUNT_COLORS = ['#6366f1','#10b981','#f59e0b','#ec4899','#3b82f6','#8b5cf6','#ef4444','#06b6d4'];
const BLANK = { name: '', type: 'Bank', balance: '', icon: 'briefcase', color: '#6366f1', accountNo: '' };

// Helper to render account icon
const renderAccountIcon = (iconName) => {
  if (!iconName || iconName === 'briefcase') return <FiBriefcase style={{ width: '1.2rem', height: '1.2rem' }} />;
  // If it's an emoji, render it as text
  if (/\p{Emoji}/u.test(iconName)) return <span style={{ fontSize: '1.2rem' }}>{iconName}</span>;
  return <FiBriefcase style={{ width: '1.2rem', height: '1.2rem' }} />;
};

/* ── Modal ── */
const AccModal = ({ acc, onClose, onSave }) => {
  const [form, setForm] = useState(acc || BLANK);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim())                              { toast.error('Account name is required'); return; }
    if (form.balance === '' || isNaN(form.balance))    { toast.error('Enter a valid balance'); return; }
    setSaving(true);
    try {
      await onSave(form);
      toast.success(acc ? 'Account updated' : 'Account added');
      onClose();
    } catch (error) {
      toast.error('Failed to save account');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-title">{acc ? 'Edit Account' : 'Add Account'}</span>
          <button className="modal-close" onClick={onClose}><FiX style={{ width: '18px', height: '18px' }} /></button>
        </div>
        <div className="modal-form">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
              <label className="modal-label">Account Name</label>
              <input className="modal-input" placeholder="e.g. HDFC Savings" value={form.name}
                onChange={(e) => set('name', e.target.value)} />
            </div>
            <div className="modal-field">
              <label className="modal-label">Type</label>
              <select className="modal-select" value={form.type} onChange={(e) => set('type', e.target.value)}>
                {ACCOUNT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Balance (₹)</label>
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
                  value={form.balance}
                  onChange={(e) => set('balance', e.target.value)}
                  min="0"
                  style={{
                    paddingLeft: '2rem',
                    paddingRight: '2.5rem'
                  }}
                />
                <div style={{ position: 'absolute', right: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => set('balance', String(Number(form.balance || 0) + 1))}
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
                    onClick={() => set('balance', String(Math.max(0, Number(form.balance || 0) - 1)))}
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
            {/* <div className="modal-field">
              <label className="modal-label">Icon (emoji or 'briefcase')</label>
              <input className="modal-input" placeholder="briefcase" value={form.icon}
                onChange={(e) => set('icon', e.target.value)} style={{ fontSize: '1.2rem' }} />
            </div> */}
            <div className="modal-field">
              <label className="modal-label">Account Number (last 4)</label>
              <input className="modal-input" placeholder="****1234" value={form.accountNo || ''}
                onChange={(e) => set('accountNo', e.target.value)} />
            </div>
          </div>
          <div className="modal-field">
            <label className="modal-label">Color</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
              {ACCOUNT_COLORS.map((c) => (
                <button key={c} onClick={() => set('color', c)} style={{
                  width: 28, height: 28, borderRadius: '50%', background: c, border: 'none',
                  cursor: 'pointer', outline: form.color === c ? `3px solid ${c}` : 'none',
                  outlineOffset: 2, transform: form.color === c ? 'scale(1.15)' : 'scale(1)',
                  transition: 'transform 0.15s',
                }} />
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-modal-cancel" onClick={onClose}>Cancel</button>
            <button className="btn-modal-save" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : acc ? 'Save Changes' : 'Add Account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Accounts ── */
const Accounts = () => {
  const { accounts, transactions, addAccount, updateAccount, deleteAccount } = useData();
  const [modalOpen, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  /* Effective balance = stored balance minus any future-dated linked transactions.
     Future income was pre-credited to the stored balance but hasn't settled yet;
     future expenses were pre-debited but haven't occurred yet — both are excluded
     from the displayed balance so the card shows the true current position. */
  const today = new Date().toISOString().split('T')[0];
  const effectiveBalance = (acc) => {
    const futureLinked = transactions
      .filter(t => t.accountId === acc.id && t.date > today)
      .reduce((s, t) => s + Number(t.amount || 0), 0); // amount is signed
    return Number(acc.balance || 0) - futureLinked;
  };

  const accountsTotal = accounts.reduce((s, a) => s + effectiveBalance(a), 0);

  // Unlinked transactions (no accountId) must be factored in separately
  const unlinkedIncome   = transactions.filter(t => t.type === 'income'  && !t.accountId && t.date <= today).reduce((s, t) => s + Math.abs(t.amount || 0), 0);
  const unlinkedExpense  = transactions.filter(t => t.type === 'expense' && !t.accountId && t.date <= today).reduce((s, t) => s + Math.abs(t.amount || 0), 0);
  const total            = accountsTotal + unlinkedIncome - unlinkedExpense;

  // Settled (past/today) totals for display
  const totalExpenses = transactions.filter(t => t.type === 'expense' && t.date <= today).reduce((s, t) => s + Math.abs(t.amount || 0), 0);
  const totalIncome   = transactions.filter(t => t.type === 'income'  && t.date <= today).reduce((s, t) => s + Math.abs(t.amount || 0), 0);

  const handleSave = async (form) => {
    const payload = { ...form, balance: Number(form.balance) };
    if (editing) {
      await updateAccount(editing.id, payload);
    } else {
      await addAccount(payload);
    }
    setEditing(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteAccount(id);
      toast.success('Account removed');
    } catch {
      toast.error('Failed to remove account');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Accounts</h2>
          <p>Manage your bank accounts, wallets, and cash</p>
        </div>
        <button className="btn-primary-action" onClick={() => { setEditing(null); setModal(true); }}>
          <PlusIcon /> Add Account
        </button>
      </div>

      {/* Total balance banner */}
      <div className="total-balance-banner">
        <div>
          <div className="total-balance-label">Total Net Worth</div>
          <div className="total-balance-value">{fmt(total)}</div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.65)', marginTop: '0.25rem' }}>
            {accounts.length} account{accounts.length !== 1 ? 's' : ''} linked
          </div>
        </div>
        <div className="total-balance-right" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.125rem' }}>Total Income</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#86efac' }}>{fmt(totalIncome)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.125rem' }}>Total Expenses</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#fca5a5' }}>{fmt(totalExpenses)}</div>
          </div>
        </div>
      </div>

      {/* Account cards */}
      {accounts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><FiBriefcase style={{ width: '3rem', height: '3rem' }} /></div>
          <p>No accounts yet. Add your first account to get started.</p>
        </div>
      ) : (
        <>
          <div className="account-cards-grid">
            {accounts.map((acc) => (
              <div key={acc.id} className="account-card">
                <div className="account-card-top">
                  <div className="account-card-icon" style={{ background: acc.color + '18' }}>
                    {renderAccountIcon(acc.icon)}
                  </div>
                  <div style={{ display: 'flex', gap: '0.375rem' }}>
                    <button className="action-btn edit" onClick={() => { setEditing({ ...acc, balance: effectiveBalance(acc) }); setModal(true); }} title="Edit">
                      <EditIcon />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDelete(acc.id)} title="Delete">
                      <TrashIcon />
                    </button>
                  </div>
                </div>
                <div className="account-card-balance" style={{ color: acc.color }}>
                  {fmt(effectiveBalance(acc))}
                </div>
                <div className="account-card-name">{acc.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                  {acc.accountNo
                    ? <div className="account-card-no">{acc.accountNo}</div>
                    : <div />
                  }
                  <span className="badge badge-neutral">{acc.type}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed table */}
          <div style={{ marginTop: '0.5rem' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
              Account Details
            </h3>
            <div className="master-card">
              <table className="master-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Type</th>
                    <th>Account No.</th>
                    <th style={{ textAlign: 'right' }}>Balance</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((acc) => (
                    <tr key={acc.id}>
                      <td>
                        <div className="item-with-icon">
                          <div className="item-icon-box" style={{ background: acc.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', color: acc.color }}>{renderAccountIcon(acc.icon)}</div>
                          <div className="item-name">{acc.name}</div>
                        </div>
                      </td>
                      <td><span className="badge badge-neutral">{acc.type}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', fontFamily: 'monospace' }}>
                        {acc.accountNo || '—'}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: acc.color, fontSize: '0.9rem' }}>
                        {fmt(effectiveBalance(acc))}
                      </td>
                      <td>
                        <div className="action-btns" style={{ justifyContent: 'center' }}>
                          <button className="action-btn edit" onClick={() => { setEditing({ ...acc, balance: effectiveBalance(acc) }); setModal(true); }} title="Edit"><EditIcon /></button>
                          <button className="action-btn delete" onClick={() => handleDelete(acc.id)} title="Delete"><TrashIcon /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {modalOpen && (
        <AccModal
          acc={editing}
          onClose={() => { setModal(false); setEditing(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Accounts;
