import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AuthService } from '../../services/authService';
import { validatePasswordStrength, extractFieldErrors } from '../../utils/validation';
import '../../styles/auth.css';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();
  const portal = searchParams.get('portal') === 'admin' ? 'admin' : 'learner';
  const backPath = portal === 'admin' ? '/admin/login' : '/login';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    !token ? 'Missing password reset token. Please request a new password reset link.' : null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token || !/^[a-fA-F0-9]{32,128}$/.test(token)) {
      setError('Invalid or malformed password reset token. Please request a new reset link.');
      return;
    }

    const nextErrors: Record<string, string> = {};
    const passErr = validatePasswordStrength(newPassword);
    if (passErr) nextErrors.newPassword = passErr;

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match. Please re-enter the same new password.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const res = await AuthService.resetPassword(token, newPassword, confirmPassword);
      const targetLogin = res.role === 'admin' || portal === 'admin' ? '/admin/login?reset=1' : '/login?reset=1';
      navigate(targetLogin, { replace: true });
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Unable to reset password. Your reset link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-brand-nav">
        <Link to={backPath} className="auth-home-link">
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
          <span>Back to Sign In</span>
        </Link>
      </div>

      <div className={`auth-card ${portal === 'admin' ? 'admin-card' : ''}`}>
        <span className={`auth-badge ${portal === 'admin' ? 'admin' : 'learner'}`}>
          <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
            password
          </span>
          Reset Password
        </span>

        <h1 className="auth-title">Create New Password</h1>
        <p className="auth-subtitle">
          Choose a strong new password for your DrugTrek account. Once saved, you will be redirected to sign in.
        </p>

        {error && (
          <div className="auth-error-box" role="alert" style={{ marginBottom: '18px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#ef4444' }}>
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-field">
            <label htmlFor="reset-new-password">New Password</label>
            <div className="auth-input-wrapper">
              <input
                id="reset-new-password"
                type={showNewPassword ? 'text' : 'password'}
                className={`auth-input auth-input-with-icon ${fieldErrors.newPassword ? 'auth-input-error' : ''}`}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  clearFieldError('newPassword');
                  if (confirmPassword && e.target.value === confirmPassword) {
                    clearFieldError('confirmPassword');
                  }
                }}
                onBlur={() => {
                  if (newPassword) {
                    const err = validatePasswordStrength(newPassword);
                    if (err) setFieldErrors((prev) => ({ ...prev, newPassword: err }));
                  }
                }}
                placeholder="At least 8 characters (letters & numbers)"
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.newPassword)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  {showNewPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {fieldErrors.newPassword ? (
              <span className="auth-field-error" role="alert">
                {fieldErrors.newPassword}
              </span>
            ) : (
              <span className="auth-field-hint">
                Minimum 8 characters with at least one letter and one number.
              </span>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="reset-confirm-password">Confirm New Password</label>
            <div className="auth-input-wrapper">
              <input
                id="reset-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                className={`auth-input auth-input-with-icon ${fieldErrors.confirmPassword ? 'auth-input-error' : ''}`}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (e.target.value === newPassword) {
                    clearFieldError('confirmPassword');
                  }
                }}
                onBlur={() => {
                  if (confirmPassword && confirmPassword !== newPassword) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      confirmPassword: 'Passwords do not match. Please re-enter the same new password.'
                    }));
                  }
                }}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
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

          <button type="submit" className="auth-submit-btn" disabled={loading || !token}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              check_circle
            </span>
            <span>{loading ? 'Resetting Password...' : 'Reset Password'}</span>
          </button>
        </form>

        <div className="auth-footer-links">
          <span>Need a new reset link?</span>
          <Link to={`/forgot-password${portal === 'admin' ? '?portal=admin' : ''}`}>Request New Link</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;

