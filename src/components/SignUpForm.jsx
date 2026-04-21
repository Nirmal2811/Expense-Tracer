import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { toast } from 'react-toastify';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiSun, FiMoon, FiSettings } from 'react-icons/fi';
import { MdAutoFixHigh, MdShowChart } from 'react-icons/md';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { initializeUserData } from '../hooks/useUserData';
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

/* ── Password strength helper ─────────────────────────── */
const getStrength = (pwd) => {
  if (!pwd) return { score: 0, label: '', cls: '' };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const map = [
    { label: '', cls: '' },
    { label: 'Weak', cls: 's-weak' },
    { label: 'Fair', cls: 's-fair' },
    { label: 'Good', cls: 's-good' },
    { label: 'Strong', cls: 's-strong' },
  ];
  return { score, ...map[score] };
};

/* ── Component ────────────────────────────────────────── */
const SignUpForm = ({ onClose, onSwitchToSignIn }) => {
  const brandRef = useRef(null);
  const cardRef = useRef(null);
  const { isDark, toggleTheme } = useTheme();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = getStrength(formData.password);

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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (strength.score < 2) {
      toast.error('Please choose a stronger password');
      return;
    }
    if (!formData.agreeTerms) {
      toast.error('Please agree to the Terms & Conditions');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      await updateProfile(userCredential.user, { displayName: formData.fullName });
      await initializeUserData(userCredential.user.uid);
      login({ email: formData.email, displayName: formData.fullName, uid: userCredential.user.uid });
      toast.success('Account created! Welcome aboard 🎉', { autoClose: 3000 });
      setTimeout(() => onClose(), 1500);
    } catch (error) {
      let errorMessage = 'Sign up failed. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email already registered. Please sign in instead.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please choose a stronger password.';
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
            Start for<br />
            <span>free today</span>
          </h1>

          <p className="brand-subtitle">
            Join thousands of people who manage their money smarter with AI-powered expense tracking.
          </p>

          <div className="brand-features">
            <div className="brand-feature">
              <div className="brand-feature-icon" style={{ background: 'rgba(99,102,241,0.28)' }}>
                <FiSettings style={{ width: '20px', height: '20px', color: 'rgba(99,102,241,0.8)' }} />
              </div>
              <div className="brand-feature-text">
                <strong>Free to start</strong>
                <span>No credit card required</span>
              </div>
            </div>
            <div className="brand-feature">
              <div className="brand-feature-icon" style={{ background: 'rgba(236,72,153,0.28)' }}>
                <MdAutoFixHigh style={{ width: '20px', height: '20px', color: 'rgba(236,72,153,0.8)' }} />
              </div>
              <div className="brand-feature-text">
                <strong>AI Categorisation</strong>
                <span>Automatic expense sorting</span>
              </div>
            </div>
            <div className="brand-feature">
              <div className="brand-feature-icon" style={{ background: 'rgba(16,185,129,0.28)' }}>
                <MdShowChart style={{ width: '20px', height: '20px', color: 'rgba(16,185,129,0.8)' }} />
              </div>
              <div className="brand-feature-text">
                <strong>Wealth Insights</strong>
                <span>Know where every rupee goes</span>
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
            <h2>Create account</h2>
            <p>It's free and takes less than a minute</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Full name */}
            <div className="field-group">
              <label className="field-label" htmlFor="signup-name">
                Full name
              </label>
              <div className="field-input-wrap">
                <span className="field-icon">
                  <FiUser style={{ width: '17px', height: '17px' }} />
                </span>
                <input
                  id="signup-name"
                  type="text"
                  name="fullName"
                  className="field-input"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>
            </div>

            {/* Email */}
            <div className="field-group">
              <label className="field-label" htmlFor="signup-email">
                Email address
              </label>
              <div className="field-input-wrap">
                <span className="field-icon">
                  <FiMail style={{ width: '17px', height: '17px' }} />
                </span>
                <input
                  id="signup-email"
                  type="email"
                  name="email"
                  className="field-input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="field-group">
              <label className="field-label" htmlFor="signup-password">
                Password
              </label>
              <div className="field-input-wrap">
                <span className="field-icon">
                  <FiLock style={{ width: '17px', height: '17px' }} />
                </span>
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="field-input has-right-icon"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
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

              {/* Password strength meter */}
              {formData.password && (
                <div className="strength-wrapper">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`strength-bar-seg ${strength.score >= i ? strength.cls : ''}`}
                      />
                    ))}
                  </div>
                  <span className={`strength-text ${strength.cls}`}>{strength.label}</span>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div className="field-group">
              <label className="field-label" htmlFor="signup-confirm">
                Confirm password
              </label>
              <div className="field-input-wrap">
                <span className="field-icon">
                  <FiLock style={{ width: '17px', height: '17px' }} />
                </span>
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  className="field-input has-right-icon"
                  placeholder="Repeat your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="field-eye-btn"
                  onClick={() => setShowConfirm((v) => !v)}
                  tabIndex={-1}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <FiEyeOff style={{ width: '17px', height: '17px' }} /> : <FiEye style={{ width: '17px', height: '17px' }} />}
                </button>
              </div>
            </div>

            {/* Terms */}
            <div className="terms-check">
              <input
                type="checkbox"
                id="agree-terms"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
              />
              <label htmlFor="agree-terms">
                I agree to the{' '}
                <a href="#" onClick={(e) => e.preventDefault()}>
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" onClick={(e) => e.preventDefault()}>
                  Privacy Policy
                </a>
              </label>
            </div>

            {/* Submit */}
            <button type="submit" className="btn-auth-submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="btn-spinner" />
                  Creating account…
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="auth-divider">or sign up with</div>

          {/* Google */}
          <button type="button" className="btn-social-auth">
            <GoogleIcon />
            Continue with Google
          </button>

          {/* Footer */}
          <div className="auth-footer">
            Already have an account?{' '}
            <button type="button" className="auth-switch-btn" onClick={onSwitchToSignIn}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpForm;
