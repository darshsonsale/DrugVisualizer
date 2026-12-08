import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCookieConsent } from '../../context/CookieConsentContext';
import '../../styles/cookie.css';

export const CookieConsentBanner: React.FC = () => {
  const location = useLocation();
  const isLoginPage =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/signup') ||
    location.pathname.startsWith('/admin/login');

  const {
    preferences,
    hasConsented,
    isPreferencesOpen,
    isPolicyOpen,
    acceptAll,
    rejectNonEssential,
    savePreferences,
    openPreferences,
    closePreferences,
    openPolicy,
    closePolicy
  } = useCookieConsent();

  const [analyticsDraft, setAnalyticsDraft] = useState<boolean>(preferences?.analytics ?? true);
  const [prefsDraft, setPrefsDraft] = useState<boolean>(preferences?.preferences ?? true);
  const [dismissedOnLoginVisit, setDismissedOnLoginVisit] = useState<boolean>(false);

  // Always show the consent banner when entering a login/sign-up page
  useEffect(() => {
    if (isLoginPage) {
      setDismissedOnLoginVisit(false);
    }
  }, [isLoginPage, location.pathname]);

  useEffect(() => {
    if (isPreferencesOpen) {
      setAnalyticsDraft(preferences?.analytics ?? true);
      setPrefsDraft(preferences?.preferences ?? true);
    }
  }, [isPreferencesOpen, preferences]);

  const handleAcceptAll = () => {
    acceptAll();
    setDismissedOnLoginVisit(true);
  };

  const handleRejectNonEssential = () => {
    rejectNonEssential();
    setDismissedOnLoginVisit(true);
  };

  const handleSavePreferences = () => {
    savePreferences(analyticsDraft, prefsDraft);
    setDismissedOnLoginVisit(true);
  };

  const showBanner = isLoginPage ? !dismissedOnLoginVisit : !hasConsented;

  return (
    <>
      {/* Fixed Bottom Cookie Banner (always shown on login pages until dismissed, and first time elsewhere) */}
      {showBanner && (
        <aside className="cookie-banner" role="region" aria-label="Cookie Consent">
          <div className="cookie-banner__info">
            <div className="cookie-banner__icon" aria-hidden="true">
              <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>
                cookie
              </span>
            </div>
            <div>
              <h4 className="cookie-banner__title">Your Privacy &amp; Cookie Settings</h4>
              <p className="cookie-banner__text">
                DrugTrek uses cookies to keep your session active, improve your learning experience,
                and analyze platform usage. Strictly necessary cookies remain active for sign-in and security.
                <button type="button" className="cookie-policy-link" onClick={openPolicy}>
                  Privacy &amp; Cookie Policy
                </button>
              </p>
            </div>
          </div>

          <div className="cookie-banner__actions">
            <button type="button" className="cookie-btn cookie-btn--outline" onClick={openPreferences}>
              Manage Preferences
            </button>
            <button type="button" className="cookie-btn cookie-btn--secondary" onClick={handleRejectNonEssential}>
              Essential Only
            </button>
            <button type="button" className="cookie-btn cookie-btn--primary" onClick={handleAcceptAll}>
              Accept All
            </button>
          </div>
        </aside>
      )}

      {/* Manage Preferences Modal */}
      {isPreferencesOpen && (
        <div
          className="cookie-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Manage Cookie Preferences"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreferences();
          }}
        >
          <div className="cookie-modal-card">
            <div className="cookie-modal-header">
              <h3>Manage Cookie Preferences</h3>
              <button type="button" className="cookie-modal-close" onClick={closePreferences} aria-label="Close">
                &times;
              </button>
            </div>

            <div className="cookie-modal-body">
              <div className="cookie-category-item">
                <div>
                  <div className="cookie-category-title">
                    <span>Essential Cookies</span>
                    <span className="cookie-always-badge">Always On</span>
                  </div>
                  <p className="cookie-category-desc">
                    Required for authentication, active session tracking, and security protections.
                    These remain active even if non-essential cookies are declined.
                  </p>
                </div>
                <label className="cookie-toggle" aria-label="Essential Cookies Always On">
                  <input type="checkbox" checked={true} disabled />
                  <span className="cookie-toggle-slider" />
                </label>
              </div>

              <div className="cookie-category-item">
                <div>
                  <div className="cookie-category-title">
                    <span>Preferences</span>
                  </div>
                  <p className="cookie-category-desc">
                    Remembers your selected medicine, food-condition mode, and interface settings across visits.
                  </p>
                </div>
                <label className="cookie-toggle" aria-label="Toggle Preference Cookies">
                  <input
                    type="checkbox"
                    checked={prefsDraft}
                    onChange={(e) => setPrefsDraft(e.target.checked)}
                  />
                  <span className="cookie-toggle-slider" />
                </label>
              </div>

              <div className="cookie-category-item">
                <div>
                  <div className="cookie-category-title">
                    <span>Analytics</span>
                  </div>
                  <p className="cookie-category-desc">
                    Helps us understand how learners use DrugTrek pathways and quizzes so we can improve educational clarity.
                  </p>
                </div>
                <label className="cookie-toggle" aria-label="Toggle Analytics Cookies">
                  <input
                    type="checkbox"
                    checked={analyticsDraft}
                    onChange={(e) => setAnalyticsDraft(e.target.checked)}
                  />
                  <span className="cookie-toggle-slider" />
                </label>
              </div>
            </div>

            <div className="cookie-modal-footer">
              <button type="button" className="cookie-btn cookie-btn--secondary" onClick={handleRejectNonEssential}>
                Essential Only
              </button>
              <button
                type="button"
                className="cookie-btn cookie-btn--primary"
                onClick={handleSavePreferences}
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy & Cookie Policy Modal */}
      {isPolicyOpen && (
        <div
          className="cookie-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="DrugTrek Privacy and Cookie Policy"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePolicy();
          }}
        >
          <div className="cookie-modal-card">
            <div className="cookie-modal-header">
              <h3>DrugTrek Privacy &amp; Cookie Policy</h3>
              <button type="button" className="cookie-modal-close" onClick={closePolicy} aria-label="Close">
                &times;
              </button>
            </div>

            <div className="cookie-modal-body">
              <p className="cookie-category-desc">
                <strong>1. Strictly Necessary Session Cookies:</strong> Used to maintain your authenticated
                session across pages and refreshes (`drugtrek_session` HTTP-only cookie and session metadata).
                These are required for Sign-In, Quiz Progress, and Admin Portal access.
              </p>
              <p className="cookie-category-desc">
                <strong>2. Consent &amp; Preference Storage:</strong> Your cookie preference choice is stored locally
                (`drugtrek_cookie_consent` and `drugtrek_consent` cookie) so we do not ask you repeatedly on reload.
              </p>
              <p className="cookie-category-desc">
                <strong>3. Optional Analytics &amp; Preferences:</strong> Only enabled if you choose &ldquo;Accept All&rdquo;
                or enable them under &ldquo;Manage Preferences&rdquo;. You can update or withdraw consent anytime via
                the &ldquo;Cookie Settings&rdquo; link in the footer.
              </p>
            </div>

            <div className="cookie-modal-footer">
              <button type="button" className="cookie-btn cookie-btn--secondary" onClick={closePolicy}>
                Close
              </button>
              <button
                type="button"
                className="cookie-btn cookie-btn--primary"
                onClick={() => {
                  closePolicy();
                  openPreferences();
                }}
              >
                Manage Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

