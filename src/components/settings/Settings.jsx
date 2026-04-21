import React, { useState, useEffect } from 'react';
import { FiUser, FiMoon, FiSun, FiBell, FiDownload, FiLogOut, FiCheck, FiEdit2, FiShield } from 'react-icons/fi';
import { MdOutlinePalette, MdOutlineNotifications, MdOutlineStorage, MdOutlineAccountCircle } from 'react-icons/md';
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { toast } from 'react-toastify';
import { auth } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import { useData } from '../../context/DataContext';

/* ── Section wrapper ──────────────────────── */
const Section = ({ icon: Icon, title, children }) => (
  <div style={{
    background: 'var(--card-bg)', border: '1px solid var(--card-border)',
    borderRadius: 16, padding: '1.5rem', marginBottom: '1rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--card-border)' }}>
      <span style={{
        width: 34, height: 34, borderRadius: 10,
        background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon style={{ width: 16, height: 16, color: '#6366f1' }} />
      </span>
      <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
    </div>
    {children}
  </div>
);

/* ── Toggle row ───────────────────────────── */
const ToggleRow = ({ label, sub, checked, onChange }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.625rem 0', borderBottom: '1px solid var(--card-border)' }}>
    <div>
      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</div>
      {sub && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>{sub}</div>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
        background: checked ? '#6366f1' : 'var(--card-border)',
        position: 'relative', transition: 'background 0.2s',
        flexShrink: 0,
      }}
    >
      <span style={{
        position: 'absolute', top: 3, left: checked ? 22 : 3,
        width: 18, height: 18, borderRadius: '50%', background: '#fff',
        transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
      }} />
    </button>
  </div>
);

/* ── Settings ─────────────────────────────── */
const PREFS_KEY = 'aiExpensePrefs';
const loadPrefs = () => {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch { return {}; }
};

const Settings = ({ onLogout }) => {
  const { user }          = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { transactions }  = useData();

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const email       = user?.email || '';
  const initials    = displayName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

  /* Profile edit state */
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName]         = useState(displayName);
  const [savingName, setSavingName]   = useState(false);

  /* Password change state */
  const [showPwForm, setShowPwForm]   = useState(false);
  const [pwForm, setPwForm]           = useState({ current: '', next: '', confirm: '' });
  const [savingPw, setSavingPw]       = useState(false);

  /* Preferences (stored in localStorage) */
  const [prefs, setPrefs] = useState(() => ({
    budgetAlerts:     true,
    monthlySummary:   true,
    weeklyDigest:     false,
    compactNumbers:   false,
    ...loadPrefs(),
  }));

  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs]);

  const setPref = (key, val) => setPrefs(p => ({ ...p, [key]: val }));

  /* Save display name */
  const saveName = async () => {
    if (!newName.trim()) { toast.error('Name cannot be empty'); return; }
    setSavingName(true);
    try {
      await updateProfile(auth.currentUser, { displayName: newName.trim() });
      toast.success('Display name updated');
      setEditingName(false);
    } catch {
      toast.error('Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  /* Change password */
  const changePassword = async () => {
    if (!pwForm.current)                           { toast.error('Enter your current password'); return; }
    if (pwForm.next.length < 6)                    { toast.error('New password must be at least 6 characters'); return; }
    if (pwForm.next !== pwForm.confirm)             { toast.error('Passwords do not match'); return; }
    setSavingPw(true);
    try {
      const cred = EmailAuthProvider.credential(user.email, pwForm.current);
      await reauthenticateWithCredential(auth.currentUser, cred);
      await updatePassword(auth.currentUser, pwForm.next);
      toast.success('Password changed successfully');
      setShowPwForm(false);
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        toast.error('Current password is incorrect');
      } else {
        toast.error('Failed to change password');
      }
    } finally {
      setSavingPw(false);
    }
  };

  /* Export transactions as CSV */
  const exportCSV = () => {
    if (transactions.length === 0) { toast.info('No transactions to export'); return; }
    const headers = ['Date', 'Title', 'Category', 'Type', 'Amount', 'Note'];
    const rows = transactions
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(tx => [
        tx.date,
        `"${(tx.title || '').replace(/"/g, '""')}"`,
        `"${(tx.category || '').replace(/"/g, '""')}"`,
        tx.type,
        Math.abs(tx.amount),
        `"${(tx.note || '').replace(/"/g, '""')}"`,
      ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${transactions.length} transactions`);
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div className="page-header-left">
          <h2>Settings</h2>
          <p>Manage your profile, preferences, and account</p>
        </div>
      </div>

      {/* ── Profile ── */}
      <Section icon={MdOutlineAccountCircle} title="Profile">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #ec4899)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.375rem', fontWeight: 800, color: '#fff',
            flexShrink: 0,
          }}>
            {initials}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{displayName}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{email}</div>
            <div style={{
              marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4,
              background: 'rgba(16,185,129,0.1)', color: '#10b981',
              borderRadius: 20, padding: '2px 10px', fontSize: '0.72rem', fontWeight: 700,
            }}>
              <FiCheck style={{ width: 11, height: 11 }} /> Verified
            </div>
          </div>
        </div>

        {/* Display Name */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '0.4rem' }}>
            Display Name
          </label>
          {editingName ? (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                className="modal-input"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveName()}
                style={{ flex: 1 }}
                autoFocus
              />
              <button onClick={saveName} disabled={savingName} style={{
                background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8,
                padding: '0 1rem', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
              }}>
                {savingName ? '…' : 'Save'}
              </button>
              <button onClick={() => { setEditingName(false); setNewName(displayName); }} style={{
                background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: 'none',
                borderRadius: 8, padding: '0 0.75rem', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
              }}>
                Cancel
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{displayName}</span>
              <button onClick={() => setEditingName(true)} style={{
                background: 'none', border: '1px solid var(--card-border)', borderRadius: 8,
                padding: '0.3rem 0.75rem', fontSize: '0.78rem', color: 'var(--text-secondary)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem',
              }}>
                <FiEdit2 style={{ width: 12, height: 12 }} /> Edit
              </button>
            </div>
          )}
        </div>

        {/* Email (read-only) */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '0.4rem' }}>
            Email Address
          </label>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{email}</span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', background: 'var(--bg-secondary)', borderRadius: 6, padding: '2px 8px' }}>
              Read-only
            </span>
          </div>
        </div>
      </Section>

      {/* ── Security ── */}
      <Section icon={FiShield} title="Security">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showPwForm ? '1rem' : 0 }}>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Password</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>Change your account password</div>
          </div>
          <button onClick={() => setShowPwForm(v => !v)} style={{
            background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: 'none',
            borderRadius: 8, padding: '0.4rem 0.875rem', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
          }}>
            {showPwForm ? 'Cancel' : 'Change'}
          </button>
        </div>

        {showPwForm && (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <div>
              <label className="modal-label">Current Password</label>
              <input className="modal-input" type="password" placeholder="••••••••"
                value={pwForm.current} onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label className="modal-label">New Password</label>
                <input className="modal-input" type="password" placeholder="Min 6 characters"
                  value={pwForm.next} onChange={e => setPwForm(p => ({ ...p, next: e.target.value }))} />
              </div>
              <div>
                <label className="modal-label">Confirm Password</label>
                <input className="modal-input" type="password" placeholder="Repeat new password"
                  value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button onClick={changePassword} disabled={savingPw} style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', border: 'none',
                borderRadius: 8, padding: '0.5rem 1.25rem', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
              }}>
                {savingPw ? 'Saving…' : 'Update Password'}
              </button>
            </div>
          </div>
        )}
      </Section>

      {/* ── Appearance ── */}
      <Section icon={MdOutlinePalette} title="Appearance">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.625rem 0' }}>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Theme</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Currently using {isDark ? 'dark' : 'light'} mode
            </div>
          </div>
          <button onClick={toggleTheme} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(245,158,11,0.1)',
            color: isDark ? '#818cf8' : '#d97706',
            border: `1px solid ${isDark ? 'rgba(99,102,241,0.3)' : 'rgba(245,158,11,0.3)'}`,
            borderRadius: 10, padding: '0.45rem 1rem',
            fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
          }}>
            {isDark
              ? <><FiSun style={{ width: 14, height: 14 }} /> Light Mode</>
              : <><FiMoon style={{ width: 14, height: 14 }} /> Dark Mode</>
            }
          </button>
        </div>
        <ToggleRow
          label="Compact Numbers"
          sub="Show ₹1.5L instead of ₹1,50,000"
          checked={prefs.compactNumbers}
          onChange={v => setPref('compactNumbers', v)}
        />
      </Section>

      {/* ── Notifications ── */}
      <Section icon={MdOutlineNotifications} title="Notifications">
        <ToggleRow
          label="Budget Alerts"
          sub="Notify when a budget category exceeds 90%"
          checked={prefs.budgetAlerts}
          onChange={v => setPref('budgetAlerts', v)}
        />
        <ToggleRow
          label="Monthly Summary"
          sub="Receive a monthly income vs expense summary"
          checked={prefs.monthlySummary}
          onChange={v => setPref('monthlySummary', v)}
        />
        <ToggleRow
          label="Weekly Digest"
          sub="Get a weekly spending digest every Sunday"
          checked={prefs.weeklyDigest}
          onChange={v => setPref('weeklyDigest', v)}
        />
        <div style={{ marginTop: '0.75rem', padding: '0.625rem 0.875rem', background: 'rgba(99,102,241,0.06)', borderRadius: 10, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          Notification preferences are stored locally on this device.
        </div>
      </Section>

      {/* ── Data & Export ── */}
      <Section icon={MdOutlineStorage} title="Data & Export">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Export Transactions</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Download all {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} as CSV
              </div>
            </div>
            <button onClick={exportCSV} style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              background: 'rgba(16,185,129,0.1)', color: '#10b981', border: 'none',
              borderRadius: 8, padding: '0.4rem 0.875rem', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
            }}>
              <FiDownload style={{ width: 13, height: 13 }} /> Export CSV
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '0.875rem' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Data Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
              {[
                { label: 'Transactions', value: transactions.length },
                { label: 'Income entries', value: transactions.filter(t => t.type === 'income').length },
                { label: 'Expense entries', value: transactions.filter(t => t.type === 'expense').length },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'var(--bg-secondary)', borderRadius: 10,
                  padding: '0.625rem 0.875rem', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{s.value}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── Account ── */}
      <Section icon={FiUser} title="Account">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.25rem 0' }}>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Sign Out</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Sign out from your account on this device
            </div>
          </div>
          <button onClick={onLogout} style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none',
            borderRadius: 8, padding: '0.45rem 1rem', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
          }}>
            <FiLogOut style={{ width: 13, height: 13 }} /> Sign Out
          </button>
        </div>
      </Section>
    </div>
  );
};

export default Settings;
