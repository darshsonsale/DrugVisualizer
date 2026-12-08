import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { AuthService } from '../../services/authService';
import {
  validateEmailAddress,
  validatePasswordStrength,
  extractFieldErrors
} from '../../utils/validation';
import '../../styles/auth.css';

type OtpStep = 1 | 2 | 3;

export const ForgotPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const portal = searchParams.get('portal') === 'admin' ? 'admin' : 'learner';
  const backPath = portal === 'admin' ? '/admin/login' : '/login';
  const backLabel = portal === 'admin' ? 'Back to Administrator Sign In' : 'Back to Sign In';

  const [step, setStep] = useState<OtpStep>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [devPreviewUrl, setDevPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const emailErr = validateEmailAddress(email);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const res = await AuthService.requestPasswordReset(normalizedEmail, portal);
      setEmail(normalizedEmail);
      setStatusMessage(res.message);
      setDevPreviewUrl(res.devPreviewUrl || null);
      setStep(2);
      setResendCooldown(60);
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Unable to send OTP. Please check your email and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedOtp = otp.trim();
    if (!/^\d{6}$/.test(trimmedOtp)) {
      setFieldErrors({ otp: 'Please enter the exact 6-digit numeric OTP sent to your email.' });
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const res = await AuthService.verifyPasswordResetOtp(email.trim().toLowerCase(), trimmedOtp);
      setResetToken(res.resetToken);
      setStatusMessage(res.message);
      setStep(3);
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const nextErrors: Record<string, string> = {};
    const pwErr = validatePasswordStrength(newPassword);
    if (pwErr) nextErrors.newPassword = pwErr;
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      await AuthService.resetPassword(resetToken, newPassword, confirmPassword);
      navigate(backPath, {
        replace: true,
        state: {
          successMessage: 'Password updated successfully. Please sign in with your new password.'
        }
      });
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-brand-nav">
        <Link to={backPath} className="auth-home-link">
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
          <span>{backLabel}</span>
        </Link>
      </div>

      <div className={`auth-card ${portal === 'admin' ? 'admin-card' : ''}`}>
        <span className={`auth-badge ${portal === 'admin' ? 'admin' : 'learner'}`}>
          <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
            lock_reset
          </span>
          {portal === 'admin' ? 'Administrator Recovery' : 'Password Recovery'}
        </span>

        {/* 3-Step Indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '12px',
            fontSize: '11.5px',
            fontWeight: 700,
            color: '#64748B'
          }}
          aria-label={`Step ${step} of 3`}
        >
          <span style={{ color: step >= 1 ? '#167D78' : '#94A3B8' }}>1. Email</span>
          <span>&rarr;</span>
          <span style={{ color: step >= 2 ? '#167D78' : '#94A3B8' }}>2. Verify OTP</span>
          <span>&rarr;</span>
          <span style={{ color: step >= 3 ? '#167D78' : '#94A3B8' }}>3. New Password</span>
        </div>

        <h1 className="auth-title">
          {step === 1 && 'Forgot Password?'}
          {step === 2 && 'Verify 6-Digit OTP'}
          {step === 3 && 'Create New Password'}
        </h1>
        <p className="auth-subtitle">
          {step === 1 &&
            'Enter the email address associated with your DrugTrek account and we will send you a 6-digit verification code.'}
          {step === 2 &&
            `Enter the 6-digit code sent to ${email}. It expires in 10 minutes.`}
          {step === 3 &&
            'Your OTP is verified. Choose a strong new password for your DrugTrek account.'}
        </p>

        {statusMessage && (
          <div className="auth-success-box" role="status" style={{ marginBottom: '18px', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary, #167D78)' }}>
                mark_email_read
              </span>
              <span>{statusMessage}</span>
            </div>
            {step === 2 && devPreviewUrl && (
              <div style={{ fontSize: '12.5px', paddingTop: '6px', borderTop: '1px solid rgba(22, 125, 120, 0.2)', width: '100%' }}>
                <a
                  href={devPreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#167D78', fontWeight: 700, textDecoration: 'underline' }}
                >
                  Open Sent OTP Email (Dev Preview) &rarr;
                </a>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="auth-error-box" role="alert" style={{ marginBottom: '18px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#ef4444' }}>
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: ENTER REGISTERED EMAIL */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="forgot-email">Email Address</label>
              <input
                id="forgot-email"
                type="email"
                className={`auth-input ${fieldErrors.email ? 'auth-input-error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors({});
                }}
                onBlur={() => {
                  if (email) {
                    const err = validateEmailAddress(email);
                    if (err) setFieldErrors({ email: err });
                  }
                }}
                placeholder="name@university.edu"
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <span className="auth-field-error" role="alert">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {loading ? 'hourglass_top' : 'send'}
              </span>
              <span>{loading ? 'Sending OTP...' : 'Send OTP'}</span>
            </button>
          </form>
        )}

        {/* STEP 2: VERIFY 6-DIGIT OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="forgot-otp">6-Digit OTP Code</label>
              <input
                id="forgot-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                className={`auth-input ${fieldErrors.otp ? 'auth-input-error' : ''}`}
                value={otp}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setOtp(digitsOnly);
                  if (fieldErrors.otp) setFieldErrors({});
                }}
                placeholder="123456"
                style={{ letterSpacing: '6px', fontSize: '18px', fontWeight: 700, textAlign: 'center' }}
                aria-invalid={Boolean(fieldErrors.otp)}
              />
              {fieldErrors.otp && (
                <span className="auth-field-error" role="alert">
                  {fieldErrors.otp}
                </span>
              )}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {loading ? 'hourglass_top' : 'verified_user'}
              </span>
              <span>{loading ? 'Verifying OTP...' : 'Verify OTP'}</span>
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', fontSize: '13px' }}>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp('');
                  setError(null);
                  setStatusMessage(null);
                }}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 0, fontWeight: 600 }}
              >
                Change email
              </button>

              <button
                type="button"
                disabled={loading || resendCooldown > 0}
                onClick={() => handleSendOtp()}
                style={{
                  background: 'none',
                  border: 'none',
                  color: resendCooldown > 0 ? '#94A3B8' : '#167D78',
                  cursor: resendCooldown > 0 ? 'not-allowed' : 'pointer',
                  padding: 0,
                  fontWeight: 700
                }}
              >
                {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: CREATE NEW PASSWORD */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="reset-new-pw">Create New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="reset-new-pw"
                  type={showNewPassword ? 'text' : 'password'}
                  className={`auth-input ${fieldErrors.newPassword ? 'auth-input-error' : ''}`}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (fieldErrors.newPassword) setFieldErrors((prev) => ({ ...prev, newPassword: '' }));
                  }}
                  placeholder="Min 8 chars, uppercase, lowercase & number"
                  autoComplete="new-password"
                  style={{ paddingRight: '44px' }}
                  aria-invalid={Boolean(fieldErrors.newPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#64748B',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '19px' }}>
                    {showNewPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {fieldErrors.newPassword && (
                <span className="auth-field-error" role="alert">
                  {fieldErrors.newPassword}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reset-confirm-pw">Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="reset-confirm-pw"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className={`auth-input ${fieldErrors.confirmPassword ? 'auth-input-error' : ''}`}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  placeholder="Re-enter your new password"
                  autoComplete="new-password"
                  style={{ paddingRight: '44px' }}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#64748B',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '19px' }}>
                    {showConfirmPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span className="auth-field-error" role="alert">
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {loading ? 'hourglass_top' : 'check_circle'}
              </span>
              <span>{loading ? 'Updating Password...' : 'Reset Password'}</span>
            </button>
          </form>
        )}

        <div className="auth-footer-links">
          <span>Remembered your password?</span>
          <Link to={backPath}>{backLabel}</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
