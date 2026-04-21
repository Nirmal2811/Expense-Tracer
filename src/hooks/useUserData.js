import { useState, useEffect, useCallback, useRef } from 'react';
import {
  collection, query, where, onSnapshot,
  addDoc, updateDoc, deleteDoc, doc,
  serverTimestamp, increment,
} from 'firebase/firestore';
import { FiShoppingCart, FiTruck, FiShoppingBag, FiMusic, FiZap, FiHeart, FiBook, FiGlobe, FiBriefcase, FiCode, FiTrendingUp, FiBox } from 'react-icons/fi';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

/* ── UI constants ── */
export const CATEGORY_COLORS = {
  'Food & Dining': '#6366f1', Transport: '#ec4899', Shopping: '#f59e0b',
  Entertainment: '#10b981', Utilities: '#3b82f6', Healthcare: '#ef4444',
  Education: '#8b5cf6', Travel: '#06b6d4', Salary: '#10b981',
  Freelance: '#6366f1', Investment: '#f59e0b', Others: '#64748b',
};

// Category Icon Components
const CATEGORY_ICON_COMPONENTS = {
  'Food & Dining': FiShoppingCart,
  'Transport': FiTruck,
  'Shopping': FiShoppingBag,
  'Entertainment': FiMusic,
  'Utilities': FiZap,
  'Healthcare': FiHeart,
  'Education': FiBook,
  'Travel': FiGlobe,
  'Salary': FiBriefcase,
  'Freelance': FiCode,
  'Investment': FiTrendingUp,
  'Others': FiBox,
};

export const CATEGORY_ICONS = {
  'Food & Dining': '🍽️', Transport: '🚗', Shopping: '🛍️',
  Entertainment: '🎬', Utilities: '💡', Healthcare: '❤️‍🩹',
  Education: '📚', Travel: '✈️', Salary: '💼',
  Freelance: '💻', Investment: '📈', Others: '📦',
};

// Helper to get category icon component
export const getCategoryIcon = (categoryName) => {
  return CATEGORY_ICON_COMPONENTS[categoryName] || FiBox;
};

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', icon: '🍽️', type: 'expense', color: '#6366f1' },
  { name: 'Transport',     icon: '🚗', type: 'expense', color: '#ec4899' },
  { name: 'Shopping',      icon: '🛍️', type: 'expense', color: '#f59e0b' },
  { name: 'Entertainment', icon: '🎬', type: 'expense', color: '#10b981' },
  { name: 'Utilities',     icon: '💡', type: 'expense', color: '#3b82f6' },
  { name: 'Healthcare',    icon: '❤️‍🩹', type: 'expense', color: '#ef4444' },
  { name: 'Education',     icon: '📚', type: 'expense', color: '#8b5cf6' },
  { name: 'Travel',        icon: '✈️', type: 'expense', color: '#06b6d4' },
  { name: 'Salary',        icon: '💼', type: 'income',  color: '#10b981' },
  { name: 'Freelance',     icon: '💻', type: 'income',  color: '#6366f1' },
  { name: 'Investment',    icon: '📈', type: 'income',  color: '#f59e0b' },
  { name: 'Others',        icon: '📦', type: 'expense', color: '#64748b' },
];

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* ── Helpers ── */
function parseDate(dateStr) {
  if (!dateStr) return new Date(0);
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date(0) : d;
}

function computeMonthlyData(transactions) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { month: MONTH_LABELS[d.getMonth()], monthIdx: d.getMonth(), year: d.getFullYear(), income: 0, expense: 0 };
  });
  transactions.forEach(tx => {
    const d = parseDate(tx.date);
    const idx = months.findIndex(m => m.monthIdx === d.getMonth() && m.year === d.getFullYear());
    if (idx === -1) return;
    if (tx.type === 'income') months[idx].income += Math.abs(tx.amount || 0);
    else months[idx].expense += Math.abs(tx.amount || 0);
  });
  return months.map(({ month, income, expense }) => ({ month, income, expense }));
}

function computeWeeklyData(transactions) {
  const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return { day: DAY_NAMES[d.getDay()], dateStr: d.toDateString(), amount: 0 };
  });
  transactions.forEach(tx => {
    if (tx.type !== 'expense') return;
    const d = parseDate(tx.date);
    d.setHours(0, 0, 0, 0);
    const idx = days.findIndex(r => r.dateStr === d.toDateString());
    if (idx !== -1) days[idx].amount += Math.abs(tx.amount || 0);
  });
  return days.map(({ day, amount }) => ({ day, amount }));
}

function computeCategorySpend(transactions) {
  const now = new Date();
  const map = {};
  transactions.forEach(tx => {
    if (tx.type !== 'expense') return;
    const d = parseDate(tx.date);
    if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return;
    const cat = tx.category || 'Others';
    if (!map[cat]) map[cat] = { name: cat, value: 0, color: CATEGORY_COLORS[cat] || '#64748b' };
    map[cat].value += Math.abs(tx.amount || 0);
  });
  return Object.values(map).sort((a, b) => b.value - a.value);
}

function computeStatSummary(transactions, accounts) {
  const now = new Date();
  const sameMonth = (tx, offset = 0) => {
    const d = parseDate(tx.date);
    const ref = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
  };

  const totalBalance   = accounts.reduce((s, a) => s + Number(a.balance || 0), 0);
  const thisTx         = transactions.filter(t => sameMonth(t, 0));
  const lastTx         = transactions.filter(t => sameMonth(t, 1));

  const sum = (arr, type) => arr.filter(t => t.type === type).reduce((s, t) => s + Math.abs(t.amount || 0), 0);

  const monthlyIncome  = sum(thisTx, 'income');
  const monthlyExpense = sum(thisTx, 'expense');
  const lastIncome     = sum(lastTx,  'income');
  const lastExpense    = sum(lastTx,  'expense');
  const savingsRate    = monthlyIncome > 0 ? +((( monthlyIncome - monthlyExpense) / monthlyIncome) * 100).toFixed(1) : 0;
  const lastSavings    = lastIncome > 0    ? (((lastIncome - lastExpense)          / lastIncome)    * 100) : 0;
  const pctDelta       = (cur, prev) => prev > 0 ? +(((cur - prev) / prev) * 100).toFixed(1) : 0;

  return {
    totalBalance, monthlyIncome, monthlyExpense, savingsRate,
    balanceDelta: 0,
    incomeDelta:  pctDelta(monthlyIncome,  lastIncome),
    expenseDelta: pctDelta(monthlyExpense, lastExpense),
    savingsDelta: +((savingsRate - lastSavings).toFixed(1)),
  };
}

function computeBudgetsWithSpent(budgets, transactions) {
  const now = new Date();
  return budgets.map(b => {
    const spent = transactions
      .filter(tx => {
        if (tx.type !== 'expense' || tx.category !== b.category) return false;
        const d = parseDate(tx.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, t) => s + Math.abs(t.amount || 0), 0);
    return { ...b, spent };
  });
}

function generateInsights(transactions, budgets, statSummary) {
  const insights = [];
  const now = new Date();

  /* ── Budget Alerts ── */
  budgets.forEach(b => {
    const pct = b.budgeted > 0 ? Math.round((b.spent / b.budgeted) * 100) : 0;
    if (pct >= 90) {
      insights.push({
        id: `budget-${b.id}`, type: 'warning', icon: '⚠️',
        text: `${b.category} budget ${pct}% used — ₹${Math.max(b.budgeted - b.spent, 0).toLocaleString('en-IN')} remaining this month.`,
      });
    } else if (pct >= 75) {
      insights.push({
        id: `budget-caution-${b.id}`, type: 'tip', icon: '💡',
        text: `${b.category} budget at ${pct}%. Keep an eye on spending this month.`,
      });
    }
  });

  /* ── Spending Patterns ── */
  if (transactions.length > 4) {
    const wkend = transactions.filter(t => t.type === 'expense' && [0,6].includes(parseDate(t.date).getDay())).reduce((s, t) => s + Math.abs(t.amount || 0), 0);
    const wkday = transactions.filter(t => t.type === 'expense' && ![0,6].includes(parseDate(t.date).getDay())).reduce((s, t) => s + Math.abs(t.amount || 0), 0);
    const avgWE = wkend / 2, avgWD = wkday / 5;
    if (avgWD > 0 && avgWE > avgWD * 1.2) {
      const pctMore = Math.round(((avgWE - avgWD) / avgWD) * 100);
      insights.push({ id: 'weekend', type: 'tip', icon: '📊', text: `You spend ${pctMore}% more on weekends. Try setting weekend spending limits.` });
    }
  }

  /* ── Category Analysis ── */
  const categoryTotals = {};
  transactions.forEach(t => {
    if (t.type === 'expense') {
      const d = parseDate(t.date);
      if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
        const cat = t.category || 'Others';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + Math.abs(t.amount || 0);
      }
    }
  });

  const topExpenseCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  if (topExpenseCategory && statSummary.monthlyExpense > 0 && topExpenseCategory[1] > statSummary.monthlyExpense * 0.3) {
    insights.push({
      id: 'top-category', type: 'tip', icon: '🎯',
      text: `${topExpenseCategory[0]} is your top expense at ₹${topExpenseCategory[1].toLocaleString('en-IN')} (${Math.round((topExpenseCategory[1] / statSummary.monthlyExpense) * 100)}% of total).`,
    });
  }

  /* ── Savings Rate ── */
  if (statSummary.savingsRate > 50) {
    insights.push({ id: 'savings-excellent', type: 'success', icon: '🚀', text: `Excellent savings rate of ${statSummary.savingsRate}%! You're building wealth effectively.` });
  } else if (statSummary.savingsRate > 20) {
    insights.push({ id: 'savings-good', type: 'success', icon: '✅', text: `Good savings rate of ${statSummary.savingsRate}%. Keep up the discipline!` });
  } else if (statSummary.savingsRate > 0) {
    insights.push({ id: 'savings-low', type: 'warning', icon: '⚠️', text: `Low savings rate at ${statSummary.savingsRate}%. Consider reviewing your expenses.` });
  } else if (statSummary.monthlyIncome > 0) {
    insights.push({ id: 'no-savings', type: 'warning', icon: '⚠️', text: `No savings this month. Your expenses equal or exceed income.` });
  }

  /* ── Income vs Expense ── */
  if (statSummary.monthlyIncome > 0 && statSummary.monthlyExpense > statSummary.monthlyIncome * 0.8) {
    const remaining = statSummary.monthlyIncome - statSummary.monthlyExpense;
    insights.push({
      id: 'high-expense-ratio', type: 'warning', icon: '💸',
      text: `Expenses are ₹${Math.abs(remaining).toLocaleString('en-IN')} from your income. Monitor spending closely.`,
    });
  }

  /* ── Transaction Frequency ── */
  const thisMonthTx = transactions.filter(t => {
    const d = parseDate(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  
  if (thisMonthTx > 30) {
    insights.push({
      id: 'high-frequency', type: 'tip', icon: '📈',
      text: `You've made ${thisMonthTx} transactions this month. Consider consolidating similar purchases.`,
    });
  }

  /* ── Daily Average ── */
  if (thisMonthTx > 0 && statSummary.monthlyExpense > 0) {
    const dailyAvg = statSummary.monthlyExpense / now.getDate();
    insights.push({
      id: 'daily-average', type: 'tip', icon: '📅',
      text: `Daily average spending: ₹${dailyAvg.toLocaleString('en-IN', { maximumFractionDigits: 0 })}. Adjust budgets accordingly.`,
    });
  }

  /* ── Default Message ── */
  if (insights.length === 0) {
    insights.push({ id: 'start', type: 'tip', icon: '💡', text: 'Add transactions and set budgets to unlock personalized financial insights.' });
  }

  return insights.slice(0, 5);
}

/* ── Hook ── */
export const useUserData = () => {
  const { user } = useAuth();
  const [transactions,       setTransactions]       = useState([]);
  const [budgets,            setBudgets]            = useState([]);
  const [accounts,           setAccounts]           = useState([]);
  const [categories,         setCategories]         = useState([]);
  const [recurringTemplates, setRecurringTemplates] = useState([]);
  const [loading,            setLoading]            = useState(true);

  const autoGenDone = useRef(new Set()); // Track months we've already generated (e.g., "2024-04")

  useEffect(() => {
    if (!user?.uid) { setLoading(false); return; }

    /* Clear stale state from the previous session so auto-gen never
       runs against stale/empty data before fresh snapshots arrive. */
    setTransactions([]);
    setBudgets([]);
    setAccounts([]);
    setCategories([]);
    setRecurringTemplates([]);
    setLoading(true);
    // Keep autoGenDone.current intact — don't reset the Set across sign-in/sign-out

    const uid = user.uid;
    let loaded = 0;
    const onLoad = () => { loaded += 1; if (loaded >= 4) setLoading(false); };

    /* safety net — never block UI for more than 5 s */
    const timeout = setTimeout(() => setLoading(false), 5000);

    let f1 = true, f2 = true, f3 = true, f4 = true;

    const u1 = onSnapshot(
      query(collection(db, 'transactions'), where('userId', '==', uid)),
      s => { setTransactions(s.docs.map(d => ({ id: d.id, ...d.data() }))); if (f1) { f1 = false; onLoad(); } },
      () => { if (f1) { f1 = false; onLoad(); } }
    );
    const u2 = onSnapshot(
      query(collection(db, 'budgets'), where('userId', '==', uid)),
      s => { setBudgets(s.docs.map(d => ({ id: d.id, ...d.data() }))); if (f2) { f2 = false; onLoad(); } },
      () => { if (f2) { f2 = false; onLoad(); } }
    );
    const u3 = onSnapshot(
      query(collection(db, 'accounts'), where('userId', '==', uid)),
      s => { setAccounts(s.docs.map(d => ({ id: d.id, ...d.data() }))); if (f3) { f3 = false; onLoad(); } },
      () => { if (f3) { f3 = false; onLoad(); } }
    );
    const u4 = onSnapshot(
      query(collection(db, 'categories'), where('userId', '==', uid)),
      s => { setCategories(s.docs.map(d => ({ id: d.id, ...d.data() }))); if (f4) { f4 = false; onLoad(); } },
      () => { if (f4) { f4 = false; onLoad(); } }
    );

    /* recurring templates — also part of initial load to ensure auto-gen has data */
    const u5 = onSnapshot(
      query(collection(db, 'recurringTransactions'), where('userId', '==', uid)),
      s => setRecurringTemplates(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      () => {}
    );

    return () => { u1(); u2(); u3(); u4(); u5(); clearTimeout(timeout); };
  }, [user?.uid]);

  /* ── Auto-generate recurring transactions for the current month ── */
  useEffect(() => {
    /* Wait for a genuine post-load state: loading must be false, user present,
       and recurring templates must have arrived (guard against premature fire
       when user?.uid just changed but snapshots haven't returned yet). */
    if (loading || !user?.uid) return;
    if (recurringTemplates.length === 0) return;

    const now      = new Date();
    const curYear  = now.getFullYear();
    const curMonth = now.getMonth();
    const monthKey = `${curYear}-${String(curMonth + 1).padStart(2, '0')}`; // e.g., "2024-04"
    const nextMonthDate = new Date(curYear, curMonth + 1, 1);
    const nextMonthKey  = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}`;

    /* Skip if we've already generated for this month */
    if (autoGenDone.current.has(monthKey)) return;
    autoGenDone.current.add(monthKey);

    (async () => {
      /* Migrate legacy templates that have no startYearMonth: set them to start
         next month so they don't unexpectedly generate for the current month. */
      const toMigrate = recurringTemplates.filter(t => !t.startYearMonth);
      if (toMigrate.length > 0) {
        await Promise.all(
          toMigrate.map(t =>
            updateDoc(doc(db, 'recurringTransactions', t.id), { startYearMonth: nextMonthKey })
          )
        );
      }

      /* Use state values directly — always reflects the latest Firestore data.
         For just-migrated templates, treat their effective start as nextMonthKey
         (Firestore update hasn't propagated to state yet). */
      const pending = recurringTemplates.filter(t => {
        const effectiveStart = t.startYearMonth || nextMonthKey;
        if (monthKey < effectiveStart) return false;
        if (now.getDate() < t.dayOfMonth) return false;
        return !transactions.some(tx => {
          const d = parseDate(tx.date);
          return tx.recurringId === t.id &&
                 d.getMonth() === curMonth &&
                 d.getFullYear() === curYear;
        });
      });

      if (pending.length === 0) return;

      await Promise.all(
        pending.map(async t => {
          const dueDate = new Date(curYear, curMonth, t.dayOfMonth);
          const amt = t.type === 'expense' ? -Math.abs(t.amount) : Math.abs(t.amount);
          await addDoc(collection(db, 'transactions'), {
            userId: user.uid,
            title: t.title,
            category: t.category,
            amount: amt,
            type: t.type,
            note: t.note || 'Auto-generated monthly recurring',
            date: dueDate.toISOString().split('T')[0],
            status: 'completed',
            recurringId: t.id,
            accountId: t.accountId || null,
            createdAt: serverTimestamp(),
          });
          if (t.accountId) {
            await updateDoc(doc(db, 'accounts', t.accountId), {
              balance: increment(amt), updatedAt: serverTimestamp(),
            });
          }
        })
      );
    })().catch(err => console.error('Recurring auto-gen error:', err));
  }, [loading, user?.uid]);

  /* ── Initialize data on first login ── */
  const initDone = useRef(false);
  useEffect(() => {
    if (loading || !user?.uid || initDone.current) return;
    if (accounts.length > 0) {
      initDone.current = true;
      return;
    }

    initDone.current = true;

    const today = new Date();
    const nextMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const nextMonthKey  = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}`;

    (async () => {
      try {
        // 1. Create main account with ₹73,594
        const accountRef = await addDoc(collection(db, 'accounts'), {
          userId: user.uid,
          name: 'Main Account',
          type: 'Bank',
          balance: 73594,
          icon: 'briefcase',
          color: '#6366f1',
          accountNo: '****7420',
          createdAt: serverTimestamp(),
        });

        const accountId = accountRef.id;

        // 2. Recurring Monthly Salary (₹17,250 on 3rd, starting next month)
        await addDoc(collection(db, 'recurringTransactions'), {
          userId: user.uid,
          title: 'Monthly Salary',
          category: 'Salary',
          amount: 17250,
          type: 'income',
          dayOfMonth: 3,
          note: '',
          accountId,
          startYearMonth: nextMonthKey,
          createdAt: serverTimestamp(),
        });

        // 3. Recurring Fuel expense (₹1,400 on 3rd, starting next month)
        await addDoc(collection(db, 'recurringTransactions'), {
          userId: user.uid,
          title: 'Fuel',
          category: 'Transport',
          amount: -1400,
          type: 'expense',
          dayOfMonth: 3,
          note: '',
          accountId,
          startYearMonth: nextMonthKey,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('Init data error:', err);
      }
    })();
  }, [loading, user?.uid, accounts.length]);

  /* ── Transactions ── */
  /* Future-dated transactions must NOT touch the stored account balance — the
     balance reflects only settled (past/today) activity.  The Accounts page
     derives the displayed balance by subtracting any future-linked amounts. */
  const isFutureDate = (dateStr) => dateStr > new Date().toISOString().split('T')[0];

  const addTransaction = useCallback(async (form) => {
    const amt = form.type === 'expense' ? -Math.abs(Number(form.amount)) : Math.abs(Number(form.amount));
    await addDoc(collection(db, 'transactions'), {
      userId: user.uid, title: form.title, category: form.category,
      amount: amt, type: form.type, date: form.date,
      note: form.note || '', status: 'completed', createdAt: serverTimestamp(),
      accountId: form.accountId || null,
    });
    if (form.accountId && !isFutureDate(form.date)) {
      await updateDoc(doc(db, 'accounts', form.accountId), {
        balance: increment(amt), updatedAt: serverTimestamp(),
      });
    }
  }, [user?.uid]);

  const updateTransaction = useCallback(async (id, form) => {
    const oldTx = transactions.find(t => t.id === id);
    const newAmt = form.type === 'expense' ? -Math.abs(Number(form.amount)) : Math.abs(Number(form.amount));
    const oldAmt = Number(oldTx?.amount || 0);
    const oldAccountId = oldTx?.accountId || null;
    const newAccountId = form.accountId || null;
    const oldWasFuture = isFutureDate(oldTx?.date || '');
    const newIsFuture  = isFutureDate(form.date);

    await updateDoc(doc(db, 'transactions', id), {
      title: form.title, category: form.category, amount: newAmt,
      type: form.type, date: form.date, note: form.note || '',
      accountId: newAccountId, updatedAt: serverTimestamp(),
    });

    if (oldAccountId === newAccountId) {
      if (oldAccountId) {
        if (!oldWasFuture && !newIsFuture) {
          await updateDoc(doc(db, 'accounts', oldAccountId), {
            balance: increment(newAmt - oldAmt), updatedAt: serverTimestamp(),
          });
        } else if (!oldWasFuture && newIsFuture) {
          await updateDoc(doc(db, 'accounts', oldAccountId), {
            balance: increment(-oldAmt), updatedAt: serverTimestamp(),
          });
        } else if (oldWasFuture && !newIsFuture) {
          await updateDoc(doc(db, 'accounts', oldAccountId), {
            balance: increment(newAmt), updatedAt: serverTimestamp(),
          });
        }
        // both future → no balance change
      }
    } else {
      if (oldAccountId && !oldWasFuture) {
        await updateDoc(doc(db, 'accounts', oldAccountId), {
          balance: increment(-oldAmt), updatedAt: serverTimestamp(),
        });
      }
      if (newAccountId && !newIsFuture) {
        await updateDoc(doc(db, 'accounts', newAccountId), {
          balance: increment(newAmt), updatedAt: serverTimestamp(),
        });
      }
    }
  }, [transactions]);

  const deleteTransaction = useCallback(async (id) => {
    const tx = transactions.find(t => t.id === id);
    await deleteDoc(doc(db, 'transactions', id));
    if (tx?.accountId && !isFutureDate(tx.date || '')) {
      await updateDoc(doc(db, 'accounts', tx.accountId), {
        balance: increment(-Number(tx.amount || 0)), updatedAt: serverTimestamp(),
      });
    }
  }, [transactions]);

  /* ── Budgets ── */
  const addBudget = useCallback(async (payload) => {
    await addDoc(collection(db, 'budgets'), { userId: user.uid, ...payload, createdAt: serverTimestamp() });
  }, [user?.uid]);

  const updateBudget = useCallback(async (id, payload) => {
    await updateDoc(doc(db, 'budgets', id), { ...payload, updatedAt: serverTimestamp() });
  }, []);

  const deleteBudget = useCallback(async (id) => {
    await deleteDoc(doc(db, 'budgets', id));
  }, []);

  /* ── Accounts ── */
  const addAccount = useCallback(async (payload) => {
    await addDoc(collection(db, 'accounts'), { userId: user.uid, ...payload, createdAt: serverTimestamp() });
  }, [user?.uid]);

  const updateAccount = useCallback(async (id, payload) => {
    await updateDoc(doc(db, 'accounts', id), { ...payload, updatedAt: serverTimestamp() });
  }, []);

  const deleteAccount = useCallback(async (id) => {
    await deleteDoc(doc(db, 'accounts', id));
  }, []);

  /* ── Recurring Templates ── */
  const addRecurring = useCallback(async (payload) => {
    const amt = payload.type === 'expense' ? -Math.abs(Number(payload.amount)) : Math.abs(Number(payload.amount));
    const now = new Date();
    const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const nextMonthKey  = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}`;
    await addDoc(collection(db, 'recurringTransactions'), {
      userId: user.uid,
      title: payload.title,
      category: payload.category,
      amount: amt,
      type: payload.type,
      note: payload.note || '',
      dayOfMonth: Number(payload.dayOfMonth),
      accountId: payload.accountId || null,
      startYearMonth: payload.startYearMonth || nextMonthKey,
      createdAt: serverTimestamp(),
    });
  }, [user?.uid]);

  const deleteRecurring = useCallback(async (id) => {
    await deleteDoc(doc(db, 'recurringTransactions', id));
  }, []);

  /* ── Categories ── */
  const addCategory = useCallback(async (payload) => {
    await addDoc(collection(db, 'categories'), { userId: user.uid, ...payload, txCount: 0, createdAt: serverTimestamp() });
  }, [user?.uid]);

  const updateCategory = useCallback(async (id, payload) => {
    await updateDoc(doc(db, 'categories', id), { ...payload, updatedAt: serverTimestamp() });
  }, []);

  const deleteCategory = useCallback(async (id) => {
    await deleteDoc(doc(db, 'categories', id));
  }, []);

  /* ── Derived ── */
  const budgetsWithSpent  = computeBudgetsWithSpent(budgets, transactions);
  const statSummary       = computeStatSummary(transactions, accounts);
  const monthlyData       = computeMonthlyData(transactions);
  const weeklyData        = computeWeeklyData(transactions);
  const categorySpendData = computeCategorySpend(transactions);
  const aiInsights        = generateInsights(transactions, budgetsWithSpent, statSummary);

  const categoryTxCounts = transactions.reduce((acc, tx) => {
    if (tx.category) acc[tx.category] = (acc[tx.category] || 0) + 1;
    return acc;
  }, {});

  return {
    loading,
    transactions,
    budgets: budgetsWithSpent,
    accounts,
    categories,
    statSummary,
    monthlyData,
    weeklyData,
    categorySpendData,
    aiInsights,
    categoryTxCounts,
    addTransaction, updateTransaction, deleteTransaction,
    addBudget,      updateBudget,      deleteBudget,
    addAccount,     updateAccount,     deleteAccount,
    addCategory,    updateCategory,    deleteCategory,
    recurringTemplates, addRecurring, deleteRecurring,
  };
};

/* ── Seed default data on sign-up ── */
export const initializeUserData = async (userId) => {
  try {
    await Promise.all(
      DEFAULT_CATEGORIES.map(cat =>
        addDoc(collection(db, 'categories'), { userId, ...cat, txCount: 0, createdAt: serverTimestamp() })
      )
    );
  } catch (err) {
    console.error('Error initializing user data:', err);
  }
};
