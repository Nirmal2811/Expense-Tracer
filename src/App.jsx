import React, { useState, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/globals.css';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import SignInForm from './components/SignInForm';
import SignUpForm from './components/SignUpForm';
import Dashboard from './pages/Dashboard';

/* ── Inner app — needs access to AuthContext ── */
function AppContent() {
  const { user, authLoading, logout } = useAuth();
  const [view, setView] = useState('signin'); // 'signin' | 'signup'

  /* Sync view with Firebase auth state */
  useEffect(() => {
    if (!authLoading) {
      if (!user) setView('signin');
      /* when user signs in, onAuthStateChanged sets user → we render Dashboard */
    }
  }, [user, authLoading]);

  if (authLoading) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center',
        minHeight: '100vh', gap: '1rem',
        background: 'var(--bg-primary)', color: 'var(--text-secondary)',
      }}>
        <div style={{
          width: 44, height: 44, border: '3px solid var(--card-border)',
          borderTop: '3px solid #6366f1', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <span style={{ fontSize: '0.9rem' }}>Initialising…</span>
      </div>
    );
  }

  if (user) {
    return <Dashboard onLogout={logout} />;
  }

  if (view === 'signup') {
    return (
      <SignUpForm
        onClose={() => { /* onAuthStateChanged handles navigation */ }}
        onSwitchToSignIn={() => setView('signin')}
      />
    );
  }

  return (
    <SignInForm
      onClose={() => { /* onAuthStateChanged handles navigation */ }}
      onSwitchToSignUp={() => setView('signup')}
    />
  );
}

/* ── Root ── */
function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
        />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
