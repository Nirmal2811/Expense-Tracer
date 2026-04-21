import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { toast } from 'react-toastify';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { FiMail, FiLock, FiEye, FiEyeOff, FiSun, FiMoon } from 'react-icons/fi';
import { MdShowChart, MdNotifications, MdLock } from 'react-icons/md';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import '../styles/Form.css';

/* ── Google Icon (colored) ─────────────────────────────── */
const GoogleIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

/* ── Component ────────────────────────────────────────── */
const SignInForm = ({ onClose, onSwitchToSignUp }) => {
  const brandRef = useRef(null);
  const cardRef = useRef(null);
  const { isDark, toggleTheme } = useTheme();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const tl = gsap.timeline();
    if (brandRef.current) {
      tl.fromTo(
        brandRef.current,
        { opacity: 0, x: -50 },
        { opacity: 1, x: 0, duration: 0.75, ease: 'power3.out' }
      );
    }
    if (cardRef.current) {
      tl.fromTo(
        cardRef.current,
        { opacity: 0, y: 28, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'back.out(1.5)' },
        '-=0.35'
      );
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const displayName = user.displayName || email.split('@')[0].split('.').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
      login({ email: user.email, displayName, uid: user.uid });
      toast.success('Welcome back! 🎉', { autoClose: 3000 });
      setTimeout(() => onClose(), 1500);
    } catch (error) {
      let errorMessage = 'Sign in failed. Please try again.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'Email not found. Please sign up first.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      }
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* ── Left brand panel ── */}
      <div className="auth-brand" ref={brandRef}>
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-orb auth-orb-3" />

        <div className="brand-content">
          <div className="brand-logo">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="rgba(255,255,255,0.92)" />
              <path d="M2 17l10 5 10-5" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
              <path d="M2 12l10 5 10-5" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
            </svg>
          </div>

          <h1 className="brand-title">
            AI Expense<br />
            <span>Tracker</span>
          </h1>

          <p className="brand-subtitle">
            Take control of your finances with AI-powered insights, smart categorisation, and real-time budget tracking.
          </p>

          <div className="brand-features">
            <div className="brand-feature">
              <div className="brand-feature-icon" style={{ background: 'rgba(99,102,241,0.28)' }}>
                <MdShowChart style={{ width: '20px', height: '20px', color: 'rgba(99,102,241,0.8)' }} />
              </div>
              <div className="brand-feature-text">
                <strong>Smart Analytics</strong>
                <span>AI-powered spending insights</span>
              </div>
            </div>
            <div className="brand-feature">
              <div className="brand-feature-icon" style={{ background: 'rgba(236,72,153,0.28)' }}>
                <MdNotifications style={{ width: '20px', height: '20px', color: 'rgba(236,72,153,0.8)' }} />
              </div>
              <div className="brand-feature-text">
                <strong>Budget Alerts</strong>
                <span>Real-time notifications</span>
              </div>
            </div>
            <div className="brand-feature">
              <div className="brand-feature-icon" style={{ background: 'rgba(16,185,129,0.28)' }}>
                <MdLock style={{ width: '20px', height: '20px', color: 'rgba(16,185,129,0.8)' }} />
              </div>
              <div className="brand-feature-text">
                <strong>Bank-level Security</strong>
                <span>Your data, always protected</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="auth-form-panel">
        <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
          {isDark ? <FiSun style={{ width: '17px', height: '17px' }} /> : <FiMoon style={{ width: '17px', height: '17px' }} />}
        </button>

        <div className="form-card" ref={cardRef}>
          <div className="form-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="field-group">
              <label className="field-label" htmlFor="signin-email">
                Email address
              </label>
              <div className="field-input-wrap">
                <span className="field-icon">
                  <FiMail style={{ width: '17px', height: '17px' }} />
                </span>
                <input
                  id="signin-email"
                  type="email"
                  className="field-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="field-group">
              <label className="field-label" htmlFor="signin-password">
                Password
              </label>
              <div className="field-input-wrap">
                <span className="field-icon">
                  <FiLock style={{ width: '17px', height: '17px' }} />
                </span>
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="field-input has-right-icon"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="field-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff style={{ width: '17px', height: '17px' }} /> : <FiEye style={{ width: '17px', height: '17px' }} />}
                </button>
              </div>
            </div>

            {/* Remember me / Forgot password */}
            <div className="form-row-between">
              <div className="remember-check">
                <input type="checkbox" id="remember-me" />
                <label htmlFor="remember-me">Remember me</label>
              </div>
              <a href="#" className="forgot-link">
                Forgot password?
              </a>
            </div>

            {/* Submit */}
            <button type="submit" className="btn-auth-submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="btn-spinner" />
                  Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="auth-divider">or continue with</div>

          {/* Google */}
          <button type="button" className="btn-social-auth">
            <GoogleIcon />
            Continue with Google
          </button>

          {/* Footer */}
          <div className="auth-footer">
            Don't have an account?{' '}
            <button type="button" className="auth-switch-btn" onClick={onSwitchToSignUp}>
              Create one free
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInForm;
