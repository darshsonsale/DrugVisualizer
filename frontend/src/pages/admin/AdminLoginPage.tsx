import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  validateSignInIdentifier,
  validateSignInPassword,
  extractFieldErrors
} from '../../utils/validation';
import '../../styles/auth.css';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginAdministrator, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get('expired') === '1' ? 'Your session has expired. Please sign in again.' : null
  );
  const [successMessage] = useState<string | null>(
    searchParams.get('reset') === '1'
      ? 'Your administrator password has been reset successfully. Please sign in with your new password.'
      : null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // If already authenticated as admin, offer direct jump or redirect
  React.useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/admin/content', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nextErrors: Record<string, string> = {};
    const idErr = validateSignInIdentifier(email);
    if (idErr) nextErrors.email = idErr;

    const passErr = validateSignInPassword(password);
    if (passErr) nextErrors.password = passErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const loggedInUser = await loginAdministrator(email.trim(), password);
      if (loggedInUser.role === 'admin') {
        navigate('/admin/content', { replace: true });
      } else {
        setError('Access denied. Administrator privileges are required to access this portal.');
      }
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Administrator authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-brand-nav">
        <Link to="/" className="auth-home-link" title="Return to DrugTrek Home">
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
          <span>Back to DrugTrek</span>
        </Link>
      </div>
      <div className="auth-card admin-card">
        <span className="auth-badge admin">
          <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
            admin_panel_settings
          </span>
          Restricted Portal
        </span>

        <h1 className="auth-title">Administrator Sign In</h1>
        <p className="auth-subtitle">
          Secure identity verification for clinical reviewers, medical content editors, and system administrators.
        </p>

        {successMessage && (
          <div className="auth-success-box" role="status" style={{ marginBottom: '18px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary, #167D78)' }}>
              check_circle
            </span>
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="auth-error-box" role="alert" style={{ marginBottom: '18px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#ef4444' }}>
              gpp_bad
            </span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-field">
            <label htmlFor="admin-email">Administrator Email / Username</label>
            <input
              id="admin-email"
              type="text"
              className={`auth-input ${fieldErrors.email ? 'auth-input-error' : ''}`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.email;
                    return next;
                  });
                }
              }}
              onBlur={() => {
                if (email) {
                  const err = validateSignInIdentifier(email);
                  if (err) setFieldErrors((prev) => ({ ...prev, email: err }));
                }
              }}
              placeholder="e.g. admin"
              autoComplete="username"
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email && (
              <span className="auth-field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="auth-field">
            <div className="auth-label-row">
              <label htmlFor="admin-password">Administrator Password</label>
              <Link to="/forgot-password?portal=admin" className="auth-forgot-link">
                Forgot password?
              </Link>
            </div>
            <div className="auth-input-wrapper">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input auth-input-with-icon ${fieldErrors.password ? 'auth-input-error' : ''}`}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.password;
                      return next;
                    });
                  }
                }}
                placeholder="Enter administrator password"
                autoComplete="current-password"
                aria-invalid={Boolean(fieldErrors.password)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {fieldErrors.password && (
              <span className="auth-field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              security
            </span>
            <span>{loading ? 'Verifying Credentials...' : 'Sign In as Administrator'}</span>
          </button>
        </form>

        <div className="auth-footer-links">
          <span>Not an administrator?</span>
          <Link to="/login">Go to Learner Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
