import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  preferences: boolean;
  updatedAt: string;
}

interface CookieConsentContextType {
  preferences: CookiePreferences | null;
  hasConsented: boolean;
  isPreferencesOpen: boolean;
  isPolicyOpen: boolean;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (analytics: boolean, preferencesEnabled: boolean) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  openPolicy: () => void;
  closePolicy: () => void;
}

const CONSENT_STORAGE_KEY = 'drugtrek_cookie_consent';
const CONSENT_COOKIE_NAME = 'drugtrek_consent';

const CookieConsentContext = createContext<CookieConsentContextType | undefined>(undefined);

function readStoredConsent(): CookiePreferences | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.analytics === 'boolean' && typeof parsed.preferences === 'boolean') {
      return {
        essential: true,
        analytics: parsed.analytics,
        preferences: parsed.preferences,
        updatedAt: parsed.updatedAt || new Date().toISOString()
      };
    }
    return null;
  } catch {
    return null;
  }
}

function persistConsent(prefs: CookiePreferences): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }

  try {
    const encoded = encodeURIComponent(
      JSON.stringify({
        e: 1,
        a: prefs.analytics ? 1 : 0,
        p: prefs.preferences ? 1 : 0
      })
    );
    const maxAge = 365 * 24 * 60 * 60; // 1 year
    document.cookie = `${CONSENT_COOKIE_NAME}=${encoded}; path=/; max-age=${maxAge}; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
}

export const CookieConsentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<CookiePreferences | null>(() => readStoredConsent());
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);

  // Sync consent across open browser tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_STORAGE_KEY) {
        setPreferences(readStoredConsent());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const applyConsent = useCallback((analytics: boolean, preferencesEnabled: boolean) => {
    const next: CookiePreferences = {
      essential: true,
      analytics,
      preferences: preferencesEnabled,
      updatedAt: new Date().toISOString()
    };
    persistConsent(next);
    setPreferences(next);
    setIsPreferencesOpen(false);
  }, []);

  const acceptAll = useCallback(() => applyConsent(true, true), [applyConsent]);
  const rejectNonEssential = useCallback(() => applyConsent(false, false), [applyConsent]);
  const savePreferences = useCallback(
    (analytics: boolean, preferencesEnabled: boolean) => applyConsent(analytics, preferencesEnabled),
    [applyConsent]
  );

  return (
    <CookieConsentContext.Provider
      value={{
        preferences,
        hasConsented: preferences !== null,
        isPreferencesOpen,
        isPolicyOpen,
        acceptAll,
        rejectNonEssential,
        savePreferences,
        openPreferences: () => setIsPreferencesOpen(true),
        closePreferences: () => setIsPreferencesOpen(false),
        openPolicy: () => setIsPolicyOpen(true),
        closePolicy: () => setIsPolicyOpen(false)
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
};

export function useCookieConsent(): CookieConsentContextType {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error('useCookieConsent must be used within a CookieConsentProvider');
  }
  return ctx;
}

