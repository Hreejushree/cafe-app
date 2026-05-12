import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import './AuthPages.css';

export default function ForgotPasswordPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpRequested, setOtpRequested] = useState(false);
  const navigate = useNavigate();

  const handleRequestOtp = async () => {
    if (!username || !email) {
      toast.error('Username and email are required to request an OTP');
      return;
    }
    setOtpSending(true);
    try {
      const response = await api.post('otp/request/', {
        username,
        email,
        purpose: 'password_reset',
      });
      setOtpRequested(true);
      toast.success(response.data.message || 'OTP sent. Check your email.');
    } catch (err) {
      const msg = err.response?.data?.error || 'Unable to send OTP';
      toast.error(msg);
    } finally {
      setOtpSending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (!otp) {
      toast.error('OTP code is required');
      return;
    }
    setLoading(true);
    try {
      await api.post('forgot-password/', {
        username,
        email,
        new_password: newPassword,
        otp,
      });
      toast.success('Password updated! Please log in.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.error || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left branding panel */}
      <div className="auth-brand-panel">
        <div className="brand-content">
          <div className="brand-logo">🔑</div>
          <h1 className="brand-title">Reset Password</h1>
          <p className="brand-tagline">
            Verify your identity and<br />set a new password.
          </p>
          <div className="brand-dots">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot active"></span>
          </div>
        </div>
        <div className="brand-circles">
          <div className="circle c1"></div>
          <div className="circle c2"></div>
          <div className="circle c3"></div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-title">Forgot your password?</h2>
            <p className="auth-subtitle">Request an OTP and reset your password securely.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label className="auth-label">Username</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  className="auth-input"
                  placeholder="Enter your username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Email</label>
              <div className="input-wrapper">
                <span className="input-icon">✉️</span>
                <input
                  type="email"
                  className="auth-input"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field auth-otp-row">
              <div className="auth-field">
                <label className="auth-label">OTP Code</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔑</span>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="Enter the OTP"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    required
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
                An OTP has been sent to your registered email. Use it to reset your password.
              </div>
            )}

            <div className="auth-field">
              <label className="auth-label">New Password</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  required
                />
                <button type="button" className="eye-toggle" onClick={() => setShowPass(p => !p)}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Confirm New Password</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className={`auth-submit-btn ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? <span className="btn-spinner"></span> : <>Reset Password <span className="btn-arrow">→</span></>}
            </button>
          </form>

          <div className="auth-divider"><span>or</span></div>

          <p className="auth-switch">
            Remembered it?{' '}
            <Link to="/login" className="auth-link-text">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
