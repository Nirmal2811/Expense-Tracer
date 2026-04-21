import React, { useState, useEffect, useRef } from 'react';
import { FiMenu, FiSearch, FiBell, FiSun, FiMoon, FiPlus, FiLogOut, FiSettings, FiFolder, FiX, FiCheckCircle, FiAlertTriangle, FiInfo } from 'react-icons/fi';
import { MdAttachMoney, MdConstruction, MdTrendingUp } from 'react-icons/md';
import { BiBarChart, BiSolidBank } from 'react-icons/bi';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';
import { DataProvider, useData } from '../context/DataContext';
import Overview from '../components/dashboard/Overview';
import Expenses from '../components/dashboard/Expenses';
import Income from '../components/dashboard/Income';
import Categories from '../components/masters/Categories';
import Accounts from '../components/masters/Accounts';
import Budgets from '../components/masters/Budgets';
import Settings from '../components/settings/Settings';
import '../styles/Dashboard.css';

/* ── Nav config ────────────────────────────── */
const NAV = {
  main: [
    { id: 'overview',   Icon: BiBarChart,    label: 'Overview'   },
    { id: 'expenses',   Icon: MdAttachMoney, label: 'Expenses'   },
    { id: 'income',     Icon: MdTrendingUp,  label: 'Income'     },
  ],
  masters: [
    { id: 'categories', Icon: FiFolder,      label: 'Categories' },
    { id: 'accounts',   Icon: BiSolidBank,   label: 'Accounts'   },
    { id: 'budgets',    Icon: FiSettings,    label: 'Budgets'    },
  ],
  other: [
    { id: 'settings',   Icon: FiSettings,    label: 'Settings'   },
  ],
};

const PAGE_TITLES = {
  overview: 'Overview', expenses: 'Expenses', income: 'Income',
  categories: 'Categories', accounts: 'Accounts', budgets: 'Budgets', settings: 'Settings',
};

const NOTIF_READ_KEY = 'aiExpenseNotifRead';

const TYPE_STYLES = {
  warning: { bg: 'rgba(245,158,11,0.1)',  color: '#d97706', Icon: FiAlertTriangle },
  success: { bg: 'rgba(16,185,129,0.1)',  color: '#059669', Icon: FiCheckCircle   },
  tip:     { bg: 'rgba(99,102,241,0.1)',  color: '#6366f1', Icon: FiInfo          },
};

/* ── Notification Panel ─────────────────────── */
const NotificationPanel = ({ onClose }) => {
  const { aiInsights } = useData();
  const [readIds, setReadIds] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(NOTIF_READ_KEY)) || []); }
    catch { return new Set(); }
  });

  const markAllRead = () => {
    const all = new Set(aiInsights.map(n => n.id));
    setReadIds(all);
    localStorage.setItem(NOTIF_READ_KEY, JSON.stringify([...all]));
  };

  const dismiss = (id) => {
    const next = new Set([...readIds, id]);
    setReadIds(next);
    localStorage.setItem(NOTIF_READ_KEY, JSON.stringify([...next]));
  };

  const unreadCount = aiInsights.filter(n => !readIds.has(n.id)).length;

  return (
    <div style={{
      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
      width: 340, background: 'var(--card-bg)',
      border: '1px solid var(--card-border)', borderRadius: 14,
      boxShadow: '0 8px 32px rgba(0,0,0,0.15)', zIndex: 500,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.875rem 1rem', borderBottom: '1px solid var(--card-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Notifications</span>
          {unreadCount > 0 && (
            <span style={{
              background: '#6366f1', color: '#fff', borderRadius: 20,
              fontSize: '0.68rem', fontWeight: 700, padding: '1px 7px',
            }}>{unreadCount}</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {unreadCount > 0 && (
            <button onClick={markAllRead} style={{
              background: 'none', border: 'none', fontSize: '0.75rem',
              color: '#6366f1', cursor: 'pointer', fontWeight: 600, padding: 0,
            }}>Mark all read</button>
          )}
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-secondary)', display: 'flex', padding: 2,
          }}>
            <FiX style={{ width: 15, height: 15 }} />
          </button>
        </div>
      </div>

      {/* Items */}
      <div style={{ maxHeight: 360, overflowY: 'auto' }}>
        {aiInsights.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            No notifications right now
          </div>
        ) : (
          aiInsights.map(notif => {
            const s = TYPE_STYLES[notif.type] || TYPE_STYLES.tip;
            const isRead = readIds.has(notif.id);
            return (
              <div key={notif.id} style={{
                display: 'flex', gap: '0.75rem', padding: '0.875rem 1rem',
                borderBottom: '1px solid var(--card-border)',
                background: isRead ? 'transparent' : 'rgba(99,102,241,0.03)',
                opacity: isRead ? 0.6 : 1,
                transition: 'opacity 0.2s',
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                  background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <s.Icon style={{ width: 15, height: 15, color: s.color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    margin: 0, fontSize: '0.8rem', color: 'var(--text-primary)',
                    lineHeight: 1.45, wordBreak: 'break-word',
                  }}>{notif.text}</p>
                </div>
                {!isRead && (
                  <button onClick={() => dismiss(notif.id)} style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-tertiary)', flexShrink: 0, padding: '2px',
                    alignSelf: 'flex-start',
                  }}>
                    <FiX style={{ width: 13, height: 13 }} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: '0.625rem 1rem', textAlign: 'center',
        borderTop: '1px solid var(--card-border)',
        fontSize: '0.75rem', color: 'var(--text-secondary)',
      }}>
        Powered by AI insights
      </div>
    </div>
  );
};

/* ── NotifBell (needs DataContext) ─────────── */
const NotifBell = () => {
  const { aiInsights } = useData();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const [readIds, setReadIds] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(NOTIF_READ_KEY)) || []); }
    catch { return new Set(); }
  });

  /* sync readIds when localStorage changes (e.g. panel dismisses) */
  useEffect(() => {
    const sync = () => {
      try { setReadIds(new Set(JSON.parse(localStorage.getItem(NOTIF_READ_KEY)) || [])); }
      catch { /* ignore */ }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  /* recompute badge after panel closes */
  useEffect(() => {
    if (!open) {
      try { setReadIds(new Set(JSON.parse(localStorage.getItem(NOTIF_READ_KEY)) || [])); }
      catch { /* ignore */ }
    }
  }, [open]);

  /* close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const unread = aiInsights.filter(n => !readIds.has(n.id)).length;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="topbar-icon-btn"
        title="Notifications"
        onClick={() => setOpen(v => !v)}
        style={{ position: 'relative' }}
      >
        <FiBell style={{ width: '16px', height: '16px' }} />
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: 4, right: 4,
            width: 8, height: 8, borderRadius: '50%',
            background: '#ef4444', border: '1.5px solid var(--topbar-bg, var(--bg-primary))',
          }} />
        )}
      </button>
      {open && <NotificationPanel onClose={() => setOpen(false)} />}
    </div>
  );
};

/* ── Inner dashboard (has DataContext) ──────── */
const DashboardInner = ({ onLogout }) => {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [active, setActive]       = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch]       = useState('');

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const email       = user?.email || '';
  const initials    = displayName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

  const handleNav = (id) => { setActive(id); setMobileOpen(false); setSearch(''); };

  // Auto-navigate to expenses when topbar search is used from another page
  useEffect(() => {
    if (search.trim() && active !== 'expenses' && active !== 'income') {
      setActive('expenses');
    }
  }, [search]);

  const renderContent = () => {
    switch (active) {
      case 'overview':   return <Overview   onNavigate={handleNav} />;
      case 'expenses':   return <Expenses   topbarSearch={search} />;
      case 'income':     return <Income     topbarSearch={search} />;
      case 'categories': return <Categories />;
      case 'accounts':   return <Accounts   />;
      case 'budgets':    return <Budgets    />;
      case 'settings':   return <Settings   onLogout={onLogout} />;
      default:
        return (
          <div className="empty-state" style={{ minHeight: '60vh' }}>
            <div className="empty-state-icon"><MdConstruction style={{ fontSize: '2rem' }} /></div>
            <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Coming Soon</p>
            <p>This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="dashboard-layout">
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 199 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <FiSettings style={{ width: '20px', height: '20px', color: 'white' }} />
          </div>
          <div className="sidebar-brand-text">
            <strong>AI Expense</strong>
            <span>Tracker Pro</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Main</span>
          {NAV.main.map(item => (
            <button key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`} onClick={() => handleNav(item.id)}>
              <span className="nav-icon"><item.Icon style={{ width: '20px', height: '20px' }} /></span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}

          <span className="nav-section-label" style={{ marginTop: '0.5rem' }}>Masters</span>
          {NAV.masters.map(item => (
            <button key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`} onClick={() => handleNav(item.id)}>
              <span className="nav-icon"><item.Icon style={{ width: '20px', height: '20px' }} /></span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}

          <span className="nav-section-label" style={{ marginTop: '0.5rem' }}>System</span>
          {NAV.other.map(item => (
            <button key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`} onClick={() => handleNav(item.id)}>
              <span className="nav-icon"><item.Icon style={{ width: '20px', height: '20px' }} /></span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={onLogout} title="Sign out">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <strong>{displayName}</strong>
              <span>{email}</span>
            </div>
            <FiLogOut style={{ width: '16px', height: '16px' }} />
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main-content">
        <header className="topbar">
          <button className="topbar-toggle" onClick={() => {
            if (window.innerWidth <= 900) setMobileOpen(v => !v);
            else setCollapsed(v => !v);
          }}>
            <FiMenu style={{ width: '16px', height: '16px' }} />
          </button>

          <div className="topbar-title">
            <h3>{PAGE_TITLES[active]}</h3>
          </div>

          <div className="topbar-search">
            <FiSearch style={{ width: '15px', height: '15px' }} />
            <input
              placeholder="Search transactions…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="topbar-actions">
            <button className="topbar-icon-btn" onClick={toggleTheme} title="Toggle theme">
              {isDark ? <FiSun style={{ width: '15px', height: '15px' }} /> : <FiMoon style={{ width: '15px', height: '15px' }} />}
            </button>
            <NotifBell />
          </div>
        </header>

        <main className="content-area">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

/* ── Dashboard (provides DataContext) ───────── */
const Dashboard = ({ onLogout }) => (
  <DataProvider>
    <DashboardInner onLogout={onLogout} />
  </DataProvider>
);

export default Dashboard;
