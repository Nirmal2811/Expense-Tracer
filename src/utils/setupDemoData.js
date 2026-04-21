import {
  collection, addDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Sets up demo data for testing the expense tracker
 * - Account: ₹74,200 balance
 * - Current month expenses: T-shirt (₹600) + Cafe (₹600) = ₹1,200
 * - Next month income: Salary ₹17,250 on 3rd
 * - Recurring: Fuel ₹1,400 on 3rd of every month
 */
export const setupDemoData = async (userId) => {
  if (!userId) {
    console.error('User ID is required');
    return;
  }

  try {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 3);

    // 1. Create account with ₹74,200 balance
    const accountRef = await addDoc(collection(db, 'accounts'), {
      userId,
      name: 'Main Account',
      type: 'Bank',
      balance: 74200,
      icon: 'briefcase',
      color: '#6366f1',
      accountNo: '****7420',
      createdAt: serverTimestamp(),
    });

    const accountId = accountRef.id;

    // 2. Add T-shirt expense (₹600) - today
    await addDoc(collection(db, 'transactions'), {
      userId,
      title: 'T-shirt',
      category: 'Shopping',
      amount: -600,
      type: 'expense',
      date: today.toISOString().split('T')[0],
      note: 'Demo expense',
      status: 'completed',
      accountId,
      createdAt: serverTimestamp(),
    });

    // 3. Add Cafe expense (₹600) - today
    await addDoc(collection(db, 'transactions'), {
      userId,
      title: 'Cafe',
      category: 'Food & Dining',
      amount: -600,
      type: 'expense',
      date: today.toISOString().split('T')[0],
      note: 'Demo expense',
      status: 'completed',
      accountId,
      createdAt: serverTimestamp(),
    });

    // 4. Add Salary income (₹17,250) - next month 3rd
    await addDoc(collection(db, 'transactions'), {
      userId,
      title: 'Salary',
      category: 'Salary',
      amount: 17250,
      type: 'income',
      date: nextMonth.toISOString().split('T')[0],
      note: 'Demo income - next month',
      status: 'completed',
      accountId,
      createdAt: serverTimestamp(),
    });

    // 5. Add recurring Fuel expense (₹1,400 on 3rd of every month)
    await addDoc(collection(db, 'recurringTransactions'), {
      userId,
      title: 'Fuel',
      category: 'Transport',
      amount: -1400,
      type: 'expense',
      dayOfMonth: 3,
      note: 'Monthly fuel expense',
      accountId,
      createdAt: serverTimestamp(),
    });

    console.log('✅ Demo data setup complete!');
    return {
      success: true,
      message: 'Demo data created successfully',
      accountId,
    };
  } catch (error) {
    console.error('❌ Demo data setup failed:', error);
    return {
      success: false,
      message: error.message,
    };
  }
};
