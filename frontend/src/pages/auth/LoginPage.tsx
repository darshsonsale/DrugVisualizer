import React, { useState } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  validateEmailAddress,
  validateSignInIdentifier,
  validateSignInPassword,
  validatePasswordStrength,
  validateFullName,
  extractFieldErrors
} from '../../utils/validation';
import '../../styles/auth.css';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';
  const initialMode =
    location.pathname === '/signup' ||
    searchParams.get('mode') === 'signup' ||
    searchParams.get('mode') === 'register'
      ? 'signup'
      : 'signin';

  const {
    loginWithPassword,
    registerWithPassword,
    loginWithGoogle,
    user,
    isAuthenticated
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get('expired') === '1' ? 'Your session has expired. Please sign in again.' : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(
    searchParams.get('registered') === '1'
      ? 'Account created successfully. Please sign in with your new credentials.'
      : searchParams.get('reset') === '1'
      ? 'Your password has been reset successfully. Please sign in with your new password.'
      : null
  );
  const [duplicateEmailConflict, setDuplicateEmailConflict] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (
      location.pathname === '/signup' ||
      searchParams.get('mode') === 'signup' ||
      searchParams.get('mode') === 'register'
    ) {
      setActiveTab('signup');
    } else if (location.pathname === '/login' && !searchParams.get('mode')) {
      setActiveTab('signin');
    }
  }, [location.pathname, searchParams]);

  React.useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        navigate('/admin/content', { replace: true });
      } else {
        navigate(redirectPath, { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate, redirectPath]);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const switchTab = (tab: 'signin' | 'signup') => {
    setActiveTab(tab);
    setError(null);
    setSuccessMessage(null);
    setDuplicateEmailConflict(false);
    setFieldErrors({});
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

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
      await loginWithPassword(email.trim(), password);
      // Navigation handled by useEffect
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setDuplicateEmailConflict(false);

    const nextErrors: Record<string, string> = {};
    const nameErr = validateFullName(name);
    if (nameErr) nextErrors.name = nameErr;

    const emailErr = validateEmailAddress(email);
    if (emailErr) nextErrors.email = emailErr;

    const passErr = validatePasswordStrength(password);
    if (passErr) nextErrors.password = passErr;

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match. Please re-enter the same password.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      await registerWithPassword(normalizedEmail, password, name.trim() || undefined);
      // Do NOT auto-login; redirect to Sign-In tab with clear success banner
      setEmail(normalizedEmail);
      setPassword('');
      setConfirmPassword('');
      setName('');
      setActiveTab('signin');
      setSuccessMessage('Account created successfully. Please sign in with your new credentials.');
      if (location.pathname !== '/login') {
        navigate('/login?registered=1', { replace: true });
      }
    } catch (err: any) {
      const apiFields = extractFieldErrors(err);
      if (err?.status === 409) {
        setDuplicateEmailConflict(true);
        if (!apiFields.email) {
          apiFields.email = err.message || 'An account with this email address already exists.';
        }
      }
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      }
      setError(err.message || 'Sign up failed. Please check your details.');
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
      <div className="auth-card">
        <span className="auth-badge learner">
          <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
            school
          </span>
          Learning Portal
        </span>

        <h1 className="auth-title">
          {activeTab === 'signin' ? 'Welcome Back' : 'Create an Account'}
        </h1>
        <p className="auth-subtitle">
          {activeTab === 'signin'
            ? 'Sign in to sync your molecular pharmacology progress, quiz mastery, and personalized insights.'
            : 'Sign up as a learner to track your pharmacokinetic pathways, quiz mastery, and study progress.'}
        </p>

        {/* Clearly Distinguishable Sign In & Sign Up Tabs */}
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'signin'}
            className={`auth-tab-btn ${activeTab === 'signin' ? 'active' : ''}`}
            onClick={() => switchTab('signin')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              login
            </span>
            <span>1. Sign In</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'signup'}
            className={`auth-tab-btn ${activeTab === 'signup' ? 'active' : ''}`}
            onClick={() => switchTab('signup')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              person_add
            </span>
            <span>2. Sign Up</span>
          </button>
        </div>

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
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'signin' ? (
          <form onSubmit={handleSignIn} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="signin-email">Email Address / Username</label>
              <input
                id="signin-email"
                type="text"
                className={`auth-input ${fieldErrors.email ? 'auth-input-error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                onBlur={() => {
                  if (email) {
                    const err = validateSignInIdentifier(email);
                    if (err) setFieldErrors((prev) => ({ ...prev, email: err }));
                  }
                }}
                placeholder="Enter your email or username"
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
                <label htmlFor="signin-password">Password</label>
                <Link to="/forgot-password" className="auth-forgot-link">
                  Forgot password?
                </Link>
              </div>
              <div className="auth-input-wrapper">
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`auth-input auth-input-with-icon ${fieldErrors.password ? 'auth-input-error' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  placeholder="Enter your password"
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
                arrow_forward
              </span>
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="reg-name">Full Name (Optional)</label>
              <input
                id="reg-name"
                type="text"
                className={`auth-input ${fieldErrors.name ? 'auth-input-error' : ''}`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError('name');
                }}
                onBlur={() => {
                  const err = validateFullName(name);
                  if (err) setFieldErrors((prev) => ({ ...prev, name: err }));
                }}
                placeholder="Alex Morgan"
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name && (
                <span className="auth-field-error" role="alert">
                  {fieldErrors.name}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                className={`auth-input ${fieldErrors.email ? 'auth-input-error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                  if (duplicateEmailConflict) setDuplicateEmailConflict(false);
                }}
                onBlur={() => {
                  if (email) {
                    const err = validateEmailAddress(email);
                    if (err) setFieldErrors((prev) => ({ ...prev, email: err }));
                  }
                }}
                placeholder="alex@university.edu"
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <span className="auth-field-error" role="alert">
                  <span>
                    {fieldErrors.email}
                    {duplicateEmailConflict && (
                      <>
                        {' '}
                        <button
                          type="button"
                          onClick={() => switchTab('signin')}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            color: 'var(--color-primary, #167D78)',
                            fontWeight: 700,
                            textDecoration: 'underline',
                            cursor: 'pointer',
                            font: 'inherit'
                          }}
                        >
                          Sign in
                        </button>
                        {' or '}
                        <Link
                          to="/forgot-password"
                          style={{
                            color: 'var(--color-primary, #167D78)',
                            fontWeight: 700,
                            textDecoration: 'underline'
                          }}
                        >
                          reset your password?
                        </Link>
                      </>
                    )}
                  </span>
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-password">Create Password</label>
              <div className="auth-input-wrapper">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`auth-input auth-input-with-icon ${fieldErrors.password ? 'auth-input-error' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                    if (confirmPassword && e.target.value === confirmPassword) {
                      clearFieldError('confirmPassword');
                    }
                  }}
                  onBlur={() => {
                    if (password) {
                      const err = validatePasswordStrength(password);
                      if (err) setFieldErrors((prev) => ({ ...prev, password: err }));
                    }
                  }}
                  placeholder="At least 8 characters (letters & numbers)"
                  autoComplete="new-password"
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
              {fieldErrors.password ? (
                <span className="auth-field-error" role="alert">
                  {fieldErrors.password}
                </span>
              ) : (
                <span className="auth-field-hint">
                  Minimum 8 characters with at least one letter and one number.
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-confirm-password">Confirm Password</label>
              <div className="auth-input-wrapper">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className={`auth-input auth-input-with-icon ${fieldErrors.confirmPassword ? 'auth-input-error' : ''}`}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (e.target.value === password) {
                      clearFieldError('confirmPassword');
                    }
                  }}
                  onBlur={() => {
                    if (confirmPassword && confirmPassword !== password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        confirmPassword: 'Passwords do not match. Please re-enter the same password.'
                      }));
                    }
                  }}
                  placeholder="Re-enter your password"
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

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                person_add
              </span>
              <span>{loading ? 'Creating Account...' : 'Create Learner Account'}</span>
            </button>
          </form>
        )}

        <div className="auth-divider">
          <span>or continue with</span>
        </div>

        <button
          type="button"
          className="auth-google-btn"
          onClick={() => loginWithGoogle()}
          disabled={loading}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>{activeTab === 'signin' ? 'Sign In with Google' : 'Sign Up with Google'}</span>
        </button>

        {/* Option 3: Clearly Distinguishable Administrator Sign-In Banner */}
        <div className="admin-switch-banner">
          <div className="admin-banner-text">
            <span className="admin-banner-title">3. Administrator Access</span>
            <span className="admin-banner-desc">Are you a clinical reviewer or content curator?</span>
          </div>
          <Link to="/admin/login" className="admin-banner-link">
            Administrator Sign In &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
