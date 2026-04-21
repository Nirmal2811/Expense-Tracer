import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { MdAttachMoney, MdTrendingUp, MdTrendingDown, MdWaterDrop, MdLocalDining, MdShoppingBag, MdLocalMovies, MdFlightTakeoff } from 'react-icons/md';
import { GiHeartBeats } from 'react-icons/gi';
import { FiBox, FiTrendingUp, FiSmile, FiPercent } from 'react-icons/fi';
import {
  AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';

/* ── Helpers ──────────────────────────────── */
const fmt = (n) =>
  '₹' + Math.abs(n).toLocaleString('en-IN');

const fmtK = (n) => {
  if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (n >= 1000) return '₹' + (n / 1000).toFixed(0) + 'K';
  return '₹' + n;
};

/* ── Get time-based greeting ───────────────── */
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 20) return 'Good evening';
  return 'Good night';
};

/* ── Custom tooltip ───────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--card-border)',
      borderRadius: 10,
      padding: '10px 14px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
      fontSize: '0.82rem',
    }}>
      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
          <span style={{ color: 'var(--text-secondary)' }}>{p.name}:</span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>₹{Number(p.value).toLocaleString('en-IN')}</span>
        </div>
      ))}
    </div>
  );
};

const WeekTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--card-border)',
      borderRadius: 10,
      padding: '8px 12px',
      fontSize: '0.82rem',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    }}>
      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{label}</div>
      <div style={{ color: '#6366f1', fontWeight: 600 }}>₹{Number(payload[0]?.value).toLocaleString('en-IN')}</div>
    </div>
  );
};

/* ── Stat Card ────────────────────────────── */
const StatCard = ({ icon: Icon, iconBg, label, value, delta, deltaUp, prefix = '₹' }) => {
  const valRef = useRef(null);
  useEffect(() => {
    if (valRef.current) {
      gsap.fromTo(valRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'back.out(1.4)' }
      );
    }
  }, []);
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className="stat-card-icon" style={{ background: iconBg }}>
          {typeof Icon === 'function' ? <Icon style={{ width: '24px', height: '24px' }} /> : Icon}
        </div>
        <div className={`stat-card-delta ${deltaUp ? 'up' : 'down'}`}>
          {deltaUp ? '↑' : '↓'} {Math.abs(delta)}%
        </div>
      </div>
      <div ref={valRef} className="stat-card-value">
        {prefix}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}
      </div>
      <div className="stat-card-label">{label}</div>
    </div>
  );
};

/* ── Overview ────────────────────────────── */
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/* ── Category Icon Mapper ─────────────────────────── */
const getCategoryIcon = (category, type) => {
  if (type === 'income') return MdAttachMoney;
  switch(category) {
    case 'Food & Dining': return MdLocalDining;
    case 'Transport': return MdFlightTakeoff;
    case 'Shopping': return MdShoppingBag;
    case 'Entertainment': return MdLocalMovies;
    case 'Utilities': return MdWaterDrop;
    case 'Healthcare': return GiHeartBeats;
    default: return FiBox;
  }
};

const Overview = ({ onNavigate }) => {
  const pageRef = useRef(null);
  const { user } = useAuth();
  const {
    transactions, budgets, statSummary,
    monthlyData, weeklyData, categorySpendData, aiInsights,
  } = useData();

  const now = new Date();
  const currentMonthLabel = `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;

  useEffect(() => {
    if (pageRef.current) {
      gsap.fromTo(
        pageRef.current.querySelectorAll('.stat-card, .chart-card, .ai-insights-card'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' }
      );
    }
  }, []);

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const displayName = user?.displayName || 'User';


  const renderDonutLabel = ({ cx, cy }) => (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" fill="var(--text-primary)" fontSize={18} fontWeight={800}>
        {fmtK(categorySpendData.reduce((s, d) => s + d.value, 0))}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="var(--text-tertiary)" fontSize={11}>
        This Month
      </text>
    </g>
  );

  return (
    <div ref={pageRef}>
      <>
      {/* Greeting */}
      <div className="overview-greeting">
        <h2>{getGreeting()}, {displayName} <FiSmile style={{ display: 'inline', width: '24px', height: '24px', marginLeft: '0.5rem', verticalAlign: 'middle' }} /></h2>
        <p>{today}</p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="stat-cards-grid">
        <StatCard
          icon={MdAttachMoney} iconBg="rgba(99,102,241,0.12)"
          label="Total Balance"
          value={statSummary.totalBalance}
          delta={statSummary.balanceDelta} deltaUp
        />
        <StatCard
          icon={MdTrendingUp} iconBg="rgba(16,185,129,0.12)"
          label="Monthly Income"
          value={statSummary.monthlyIncome}
          delta={statSummary.incomeDelta} deltaUp
        />
        <StatCard
          icon={MdTrendingDown} iconBg="rgba(239,68,68,0.12)"
          label="Monthly Expenses"
          value={statSummary.monthlyExpense}
          delta={Math.abs(statSummary.expenseDelta)} deltaUp={statSummary.expenseDelta > 0}
        />
        <StatCard
          icon={FiPercent} iconBg="rgba(245,158,11,0.12)"
          label="Savings Rate"
          value={statSummary.savingsRate}
          delta={statSummary.savingsDelta} deltaUp
          prefix=""
        />
      </div>

      {/* ── Charts Row ── */}
      <div className="chart-row">
        {/* Area Chart — Income vs Expense */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Income vs Expenses</div>
              <div className="chart-subtitle">Last 6 months comparison</div>
            </div>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-dot" style={{ background: '#10b981' }} />
                Income
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: '#6366f1' }} />
                Expense
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={fmtK} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} width={52} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="income"  name="Income"  stroke="#10b981" strokeWidth={2.5} fill="url(#colorIncome)"  dot={{ fill: '#10b981', r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
              <Area type="monotone" dataKey="expense" name="Expense" stroke="#6366f1" strokeWidth={2.5} fill="url(#colorExpense)" dot={{ fill: '#6366f1', r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donut — Spending by category */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Spending by Category</div>
              <div className="chart-subtitle">{currentMonthLabel}</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={categorySpendData}
                cx="50%" cy="50%"
                innerRadius={52} outerRadius={78}
                paddingAngle={3}
                dataKey="value"
                labelLine={false}
                label={renderDonutLabel}
              >
                {categorySpendData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                contentStyle={{
                  background: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  borderRadius: 10,
                  fontSize: '0.82rem',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-legend">
            {categorySpendData.slice(0, 5).map((item) => (
              <div key={item.name} className="donut-legend-item">
                <div className="donut-legend-color" style={{ background: item.color }} />
                <span className="donut-legend-name">{item.name}</span>
                <span className="donut-legend-value">{fmt(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div className="bottom-row">
        {/* Recent Transactions */}
        <div className="chart-card">
          <div className="section-header">
            <span className="section-title">Recent Transactions</span>
            <button className="view-all-btn" onClick={() => onNavigate('expenses')}>
              View all →
            </button>
          </div>
          <table className="tx-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 7).map((tx) => (
                <tr key={tx.id}>
                  <td>
                    <div className="tx-info">
                      <div className="tx-icon">
                        {React.createElement(getCategoryIcon(tx.category, tx.type), { style: { width: '18px', height: '18px' } })}
                      </div>
                      <div>
                        <div className="tx-name">{tx.title}</div>
                        <div className="tx-date">{tx.note}</div>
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
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                    {formatDate(tx.date)}
                  </td>
                  <td>
                    <span className={`tx-amount ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Budget Progress + Weekly chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Weekly Spending Bar */}
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <div className="chart-title">This Week</div>
                <div className="chart-subtitle">Daily spending</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={weeklyData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<WeekTooltip />} cursor={{ fill: 'rgba(99,102,241,0.07)' }} />
                <Bar dataKey="amount" name="Spent" radius={[5, 5, 0, 0]}>
                  {weeklyData.map((_, i) => (
                    <Cell key={i} fill={i === weeklyData.length - 1 ? '#6366f1' : 'rgba(99,102,241,0.3)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Budget Progress */}
          <div className="chart-card">
            <div className="section-header">
              <span className="section-title">Budget Status</span>
              <button className="view-all-btn" onClick={() => onNavigate('budgets')}>Manage →</button>
            </div>
            <div className="budget-list">
              {budgets.slice(0, 4).map((b) => {
                const pct = Math.min(Math.round((b.spent / b.budgeted) * 100), 100);
                const over = pct >= 90;
                return (
                  <div key={b.id} className="budget-item">
                    <div className="budget-item-header">
                      <div className="budget-item-left">
                        <span className="budget-emoji">
                          {React.createElement(getCategoryIcon(b.category, 'expense'), { style: { width: '18px', height: '18px' } })}
                        </span>
                        <span className="budget-name">{b.category}</span>
                      </div>
                      <div className="budget-amounts">
                        <strong>{fmt(b.spent)}</strong> / {fmt(b.budgeted)}
                      </div>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${pct}%`,
                          background: over
                            ? 'var(--danger)'
                            : pct >= 75
                            ? 'var(--warning)'
                            : b.color,
                        }}
                      />
                    </div>
                    <div className="budget-pct" style={{ color: over ? 'var(--danger)' : 'var(--text-tertiary)' }}>
                      {pct}% used
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── AI Insights ── */}
      <div className="ai-insights-card">
        <div className="ai-insights-header">
          <span className="ai-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FiTrendingUp style={{ width: '14px', height: '14px' }} /> AI
          </span>
          <span className="ai-insights-title">Smart Insights</span>
        </div>
        <div className="ai-insights-list">
          {aiInsights.map((insight) => (
            <div key={insight.id} className="ai-insight-item">
              <span>{typeof insight.icon === 'string' ? insight.icon : React.createElement(insight.icon || FiBox, { style: { width: '16px', height: '16px' } })}</span>
              <span>{insight.text}</span>
            </div>
          ))}
        </div>
      </div>
      </>
    </div>
  );
};

export default Overview;
