import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import './AuthPages.css';

function getStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score; // 0-4
}

const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const strengthColor = ['', '#e03131', '#f08c00', '#2b8a3e', '#2b8a3e'];

export default function SignupPage() {
  const [username, setUsername]       = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirm, setConfirm]         = useState('');
  const [otp, setOtp]                 = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpSending, setOtpSending]   = useState(false);
  const [showPass, setShowPass]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]         = useState(false);
  const navigate = useNavigate();

  const strength = getStrength(password);
  const passwordsMatch = confirm === '' || password === confirm;

  const handleRequestOtp = async () => {
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (strength < 2) {
      toast.error('Please choose a stronger password');
      return;
    }
    setOtpSending(true);
    try {
      await api.post('register/', { username, email, password });
      setOtpRequested(true);
      toast.success('OTP sent to your email. Check your inbox to activate your account.');
    } catch (err) {
      if (err.response?.data) {
        const msg = Object.values(err.response.data)[0];
        toast.error(Array.isArray(msg) ? msg[0] : 'Unable to send OTP');
      } else {
        toast.error('Unable to send OTP');
      }
    } finally {
      setOtpSending(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!otpRequested) {
      toast.error('Please request an OTP first');
      return;
    }
    if (!otp) {
      toast.error('Please enter the OTP from your email');
      return;
    }
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('register/', { username, email, password, otp });
      toast.success('Account activated! Please sign in. ☕');
      navigate('/login');
    } catch (err) {
      if (err.response?.data) {
        const msg = Object.values(err.response.data)[0];
        toast.error(Array.isArray(msg) ? msg[0] : 'Registration failed');
      } else {
        toast.error('Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left branding panel */}
      <div className="auth-brand-panel signup-brand">
        <div className="brand-content">
          <div className="brand-logo">☕</div>
          <h1 className="brand-title">Café Connect</h1>
          <p className="brand-tagline">
            Join our community of coffee lovers.<br />
            Create your account and start ordering.
          </p>
          <ul className="brand-perks">
            <li>✓ &nbsp;Track your orders in real-time</li>
            <li>✓ &nbsp;Browse our full seasonal menu</li>
            <li>✓ &nbsp;Scan QR codes at your table</li>
          </ul>
        </div>
        <div className="brand-circles">
          <div className="circle c1"></div>
          <div className="circle c2"></div>
          <div className="circle c3"></div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-form-panel">
        <div className="auth-card auth-card--wide">
          <div className="auth-card-header">
            <h2 className="auth-title">Create account</h2>
            <p className="auth-subtitle">Fill in the details below to get started</p>
          </div>

          <form onSubmit={handleSignup} className="auth-form" id="signup-form">
            {/* Username */}
            <div className="auth-field">
              <label htmlFor="signup-username" className="auth-label">Username</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  id="signup-username"
                  type="text"
                  className="auth-input"
                  placeholder="Choose a username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Email */}
            <div className="auth-field">
              <label htmlFor="signup-email" className="auth-label">Email address</label>
              <div className="input-wrapper">
                <span className="input-icon">✉️</span>
                <input
                  id="signup-email"
                  type="email"
                  className="auth-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="auth-field">
              <label htmlFor="signup-password" className="auth-label">Password</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  id="signup-password"
                  type={showPass ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="eye-toggle"
                  onClick={() => setShowPass(p => !p)}
                  aria-label="Toggle password visibility"
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
              {/* Strength meter */}
              {password.length > 0 && (
                <div className="strength-meter">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map(i => (
                      <div
                        key={i}
                        className="strength-bar"
                        style={{ background: i <= strength ? strengthColor[strength] : 'var(--border-color)' }}
                      />
                    ))}
                  </div>
                  <span className="strength-text" style={{ color: strengthColor[strength] }}>
                    {strengthLabel[strength]}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="auth-field">
              <label htmlFor="signup-confirm" className="auth-label">Confirm password</label>
              <div className={`input-wrapper ${!passwordsMatch ? 'input-error' : ''}`}>
                <span className="input-icon">🔐</span>
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Re-enter your password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="eye-toggle"
                  onClick={() => setShowConfirm(p => !p)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? '🙈' : '👁️'}
                </button>
              </div>
              {!passwordsMatch && (
                <span className="field-error-msg">Passwords don't match</span>
              )}
            </div>

            <div className="auth-field auth-otp-row">
              <div className="auth-field">
                <label htmlFor="signup-otp" className="auth-label">OTP Code</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔑</span>
                  <input
                    id="signup-otp"
                    type="text"
                    className="auth-input"
                    placeholder="Enter OTP from your email"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    required={otpRequested}
                    disabled={!otpRequested}
                  />
                </div>
              </div>
              <button
                type="button"
                className={`auth-secondary-btn ${otpSending ? 'loading' : ''}`}
                onClick={handleRequestOtp}
                disabled={otpSending}
              >
                {otpRequested ? 'Resend OTP' : 'Send OTP'}
              </button>
            </div>
            {otpRequested && (
              <div className="auth-note">
                An OTP has been sent to your email. Enter it above to activate your account.
              </div>
            )}

            <button
              type="submit"
              id="signup-submit-btn"
              className={`auth-submit-btn ${loading ? 'loading' : ''}`}
              disabled={loading || !passwordsMatch}
            >
              {loading ? (
                <span className="btn-spinner"></span>
              ) : (
                <>Create Account <span className="btn-arrow">→</span></>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" className="auth-link-text" id="go-to-login">
              Sign in instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
