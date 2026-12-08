import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiClient, ApiError } from '../api/client';
import { AuthService } from '../services/authService';
import type { UserProfile, AuthSessionResponse } from '../api/types';

export interface SessionMetadata {
  userId: string;
  role: string;
  loginAt: string;
  lastActiveAt: string;
  lastRoute: string;
}

const TOKEN_STORAGE_KEY = 'drug_path_auth_token';
const LEGACY_TOKEN_STORAGE_KEY = 'biolumen_auth_token';
const SESSION_META_KEY = 'drugtrek_session_meta';
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

function decodeJwtExpirationMs(jwtToken: string): number | null {
  try {
    const parts = jwtToken.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function readSessionMeta(): SessionMetadata | null {
  try {
    const raw = localStorage.getItem(SESSION_META_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionMetadata;
  } catch {
    return null;
  }
}

function writeSessionMeta(meta: SessionMetadata | null): void {
  try {
    if (meta) {
      localStorage.setItem(SESSION_META_KEY, JSON.stringify(meta));
    } else {
      localStorage.removeItem(SESSION_META_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  sessionMeta: SessionMetadata | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  loginWithGoogleIdToken: (idToken: string) => Promise<void>;
  loginWithPassword: (email: string, password: string) => Promise<UserProfile>;
  registerWithPassword: (email: string, password: string, name?: string) => Promise<UserProfile>;
  loginAdministrator: (email: string, password: string) => Promise<UserProfile>;
  loginWithDemoAccount: (role?: 'learner' | 'admin') => Promise<void>;
  loginAsAdmin: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem(LEGACY_TOKEN_STORAGE_KEY)
  );
  const [sessionMeta, setSessionMeta] = useState<SessionMetadata | null>(() => readSessionMeta());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const locationRef = useRef(location.pathname + location.search);
  const expiringRef = useRef(false);

  useEffect(() => {
    locationRef.current = location.pathname + location.search;
  }, [location.pathname, location.search]);

  // Synchronize session token and metadata with apiClient and localStorage
  const setSession = useCallback((session: AuthSessionResponse | null) => {
    if (session && session.token) {
      const nowIso = new Date().toISOString();
      const existingMeta = readSessionMeta();
      const currentRoute = locationRef.current;
      const isAuthRoute =
        currentRoute.startsWith('/login') ||
        currentRoute.startsWith('/signup') ||
        currentRoute.startsWith('/admin/login');

      const meta: SessionMetadata = {
        userId: session.user.id,
        role: session.user.role,
        loginAt: existingMeta?.userId === session.user.id ? existingMeta.loginAt : nowIso,
        lastActiveAt: nowIso,
        lastRoute: isAuthRoute ? existingMeta?.lastRoute || '/' : currentRoute
      };

      setToken(session.token);
      setUser(session.user);
      setSessionMeta(meta);
      apiClient.setAuthToken(session.token);
      localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
      localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
      writeSessionMeta(meta);
      expiringRef.current = false;
    } else {
      setToken(null);
      setUser(null);
      setSessionMeta(null);
      apiClient.setAuthToken(null);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
      writeSessionMeta(null);
    }
  }, []);

  // Gracefully handle session expiration or 401 invalidation
  const handleSessionExpired = useCallback(() => {
    if (expiringRef.current) return;
    expiringRef.current = true;

    const currentRoute = locationRef.current;
    const isAdminRoute = currentRoute.startsWith('/admin') && !currentRoute.startsWith('/admin/login');
    const isAuthRoute =
      currentRoute.startsWith('/login') ||
      currentRoute.startsWith('/signup') ||
      currentRoute.startsWith('/admin/login');

    setSession(null);
    AuthService.logout().catch(() => {});

    if (!isAuthRoute) {
      const target = isAdminRoute
        ? `/admin/login?expired=1`
        : `/login?expired=1&redirect=${encodeURIComponent(currentRoute)}`;
      navigate(target, { replace: true });
    }
  }, [navigate, setSession]);

  // Register global 401 handler on ApiClient
  useEffect(() => {
    apiClient.setUnauthorizedHandler(handleSessionExpired);
    return () => apiClient.setUnauthorizedHandler(null);
  }, [handleSessionExpired]);

  // Restore authenticated session from persistent storage on initial load
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem(LEGACY_TOKEN_STORAGE_KEY);
    if (savedToken && !user) {
      const expMs = decodeJwtExpirationMs(savedToken);
      const savedMeta = readSessionMeta();
      const lastActiveMs = savedMeta?.lastActiveAt ? Date.parse(savedMeta.lastActiveAt) : null;

      if ((expMs && Date.now() >= expMs) || (lastActiveMs && Date.now() - lastActiveMs > INACTIVITY_TIMEOUT_MS)) {
        handleSessionExpired();
        return;
      }

      setLoading(true);
      apiClient.setAuthToken(savedToken);
      AuthService.getMe()
        .then((profile) => {
          const nowIso = new Date().toISOString();
          const meta: SessionMetadata = {
            userId: profile.id,
            role: profile.role,
            loginAt: savedMeta?.loginAt || nowIso,
            lastActiveAt: nowIso,
            lastRoute: savedMeta?.lastRoute || locationRef.current
          };
          setUser(profile);
          setSessionMeta(meta);
          writeSessionMeta(meta);
          setError(null);
        })
        .catch((err) => {
          console.warn('[AuthContext] Stored session verification failed:', err);
          setSession(null);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, []);

  // Track current route in session metadata so users keep their place across refreshes
  useEffect(() => {
    if (!token || !user) return;
    const currentRoute = location.pathname + location.search;
    if (
      currentRoute.startsWith('/login') ||
      currentRoute.startsWith('/signup') ||
      currentRoute.startsWith('/admin/login')
    ) {
      return;
    }
    const currentMeta = readSessionMeta();
    const updated: SessionMetadata = {
      userId: user.id,
      role: user.role,
      loginAt: currentMeta?.loginAt || new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      lastRoute: currentRoute
    };
    setSessionMeta(updated);
    writeSessionMeta(updated);
  }, [location.pathname, location.search, token, user]);

  // Track user activity (throttled) and enforce inactivity/JWT expiration
  useEffect(() => {
    if (!token) return;

    let lastRecordedMs = Date.now();
    const touchActivity = () => {
      const now = Date.now();
      if (now - lastRecordedMs < 15000) return;
      lastRecordedMs = now;
      const currentMeta = readSessionMeta();
      if (currentMeta) {
        const updated = { ...currentMeta, lastActiveAt: new Date(now).toISOString() };
        writeSessionMeta(updated);
      }
    };

    const checkExpiration = () => {
      const expMs = decodeJwtExpirationMs(token);
      if (expMs && Date.now() >= expMs) {
        handleSessionExpired();
        return;
      }
      const meta = readSessionMeta();
      if (meta?.lastActiveAt) {
        const elapsed = Date.now() - Date.parse(meta.lastActiveAt);
        if (elapsed > INACTIVITY_TIMEOUT_MS) {
          handleSessionExpired();
        }
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkExpiration();
      }
    };

    window.addEventListener('pointerdown', touchActivity, { passive: true });
    window.addEventListener('keydown', touchActivity, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    const intervalId = window.setInterval(checkExpiration, 30000);

    return () => {
      window.removeEventListener('pointerdown', touchActivity);
      window.removeEventListener('keydown', touchActivity);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(intervalId);
    };
  }, [token, handleSessionExpired]);

  // Cross-tab session synchronization via storage events
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === TOKEN_STORAGE_KEY) {
        if (!e.newValue) {
          setToken(null);
          setUser(null);
          setSessionMeta(null);
          apiClient.setAuthToken(null);
          if (locationRef.current.startsWith('/admin') && !locationRef.current.startsWith('/admin/login')) {
            navigate('/admin/login', { replace: true });
          }
        } else {
          apiClient.setAuthToken(e.newValue);
          setToken(e.newValue);
          AuthService.getMe()
            .then((profile) => {
              setUser(profile);
              setSessionMeta(readSessionMeta());
            })
            .catch(() => {
              setSession(null);
            });
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [navigate, setSession]);

  // Listen for popup OAuth messages from callback page
  useEffect(() => {
    const handleAuthMessage = (event: MessageEvent) => {
      // Validate event origin
      if (event.origin !== window.location.origin && !event.origin.includes('localhost') && !event.origin.includes('127.0.0.1')) {
        return;
      }

      if (event.data?.type === 'DRUG_VISUALIZER_AUTH_SUCCESS' && event.data?.session) {
        setSession(event.data.session);
        setLoading(false);
        setError(null);
      } else if (event.data?.type === 'DRUG_VISUALIZER_AUTH_ERROR') {
        setError(event.data.error || 'Google authentication failed');
        setLoading(false);
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, [setSession]);

  // Check for auth_token query parameter in case of full-page redirect
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const authToken = urlParams.get('auth_token');
    if (authToken) {
      // Clean query parameter from URL without page reload
      window.history.replaceState({}, document.title, window.location.pathname);
      apiClient.setAuthToken(authToken);
      setToken(authToken);

      // Fetch user profile
      AuthService.getMe()
        .then((profile) => {
          setUser(profile);
          setError(null);
        })
        .catch((err) => {
          console.warn('[AuthContext] Failed to retrieve user profile from token:', err);
          setSession(null);
        });
    }
  }, [setSession]);

  // Initiate Google OAuth 2.0 Sign In
  const loginWithGoogle = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { url } = await AuthService.getGoogleAuthUrl();

      // Check if client_id is configured in Google URL
      let hasValidClientId = false;
      try {
        const parsed = new URL(url);
        const cid = parsed.searchParams.get('client_id');
        hasValidClientId = Boolean(cid && cid.trim() !== '');
      } catch {
        hasValidClientId = false;
      }

      if (!hasValidClientId) {
        setError(
          'Google OAuth Client ID is not configured in backend/.env. Add GOOGLE_CLIENT_ID to enable live Google login, or use Demo Sign In.'
        );
        setLoading(false);
        return;
      }

      // Open a centered popup for the Google consent flow
      const width = 500;
      const height = 650;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        url,
        'GoogleSignIn',
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,status=no`
      );

      if (!popup) {
        setError('Popup was blocked by your browser. Please allow popups for localhost to sign in with Google.');
        setLoading(false);
        return;
      }

      // Track if user manually closed popup without completing
      const timer = setInterval(() => {
        if (popup.closed) {
          clearInterval(timer);
          setLoading(false);
        }
      }, 500);
    } catch (err: unknown) {
      let message = 'Unable to connect to Google authentication service';
      if (err instanceof ApiError) {
        if (err.code === 'NETWORK_ERROR') {
          message = 'Cannot connect to backend server at http://localhost:3000. Ensure the backend server is running.';
        } else {
          message = `${err.message} (${err.code || `HTTP ${err.status}`})`;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      setLoading(false);
    }
  }, []);

  // Authenticate directly via GIS ID Token
  const loginWithGoogleIdToken = useCallback(
    async (idToken: string) => {
      setLoading(true);
      setError(null);

      try {
        const session = await AuthService.verifyGoogleIdToken(idToken);
        setSession(session);
      } catch (err: unknown) {
        let message = 'Google verification failed';
        if (err instanceof ApiError) {
          if (err.code === 'NETWORK_ERROR') {
            message = 'Cannot connect to backend server at http://localhost:3000. Ensure the backend server is running.';
          } else {
            message = `${err.message} (${err.code || `HTTP ${err.status}`})`;
          }
        } else if (err instanceof Error) {
          message = err.message;
        }
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [setSession]
  );

  // Authenticate as verified administrator for testing & content management
  const loginAsAdmin = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const adminToken = 'mock-google-token:google-demo-admin-biolumen:admin@biolumen.org:Admin';
      const session = await AuthService.verifyGoogleIdToken(adminToken);
      setSession(session);
      setError(null);
    } catch (err: unknown) {
      let message = 'Admin sign-in failed';
      if (err instanceof ApiError) {
        if (err.code === 'NETWORK_ERROR') {
          message = 'Cannot connect to backend server at http://localhost:3000. Ensure the backend server is running.';
        } else {
          message = `${err.message} (${err.code || `HTTP ${err.status}`})`;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [setSession]);

  // Authenticate with development demo account (learner or admin)
  const loginWithDemoAccount = useCallback(async (role: 'learner' | 'admin' = 'learner') => {
    if (role === 'admin') {
      return loginAsAdmin();
    }
    setLoading(true);
    setError(null);
    try {
      const demoToken = 'mock-google-token:google-demo-user:demo.learner@biolumen.org:Demo+Learner';
      const session = await AuthService.verifyGoogleIdToken(demoToken);
      setSession(session);
      setError(null);
    } catch (err: unknown) {
      let message = 'Demo sign-in failed';
      if (err instanceof ApiError) {
        if (err.code === 'NETWORK_ERROR') {
          message = 'Cannot connect to backend server at http://localhost:3000. Ensure the backend server is running.';
        } else {
          message = `${err.message} (${err.code || `HTTP ${err.status}`})`;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [setSession, loginAsAdmin]);

  // Log in regular user with email and password
  const loginWithPassword = useCallback(async (email: string, password: string): Promise<UserProfile> => {
    setLoading(true);
    setError(null);
    try {
      const session = await AuthService.loginWithPassword(email, password);
      setSession(session);
      return session.user;
    } catch (err: unknown) {
      let message = 'Login failed';
      if (err instanceof ApiError) {
        message = err.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setSession]);

  // Register regular user with username, email, and password (role = 'learner')
  // Does NOT start an authenticated session; user must sign in after registration.
  const registerWithPassword = useCallback(async (email: string, password: string, name?: string): Promise<UserProfile> => {
    setLoading(true);
    setError(null);
    try {
      const result = await AuthService.registerWithPassword(email, password, name);
      return result.user;
    } catch (err: unknown) {
      let message = 'Registration failed';
      if (err instanceof ApiError) {
        message = err.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Dedicated administrator login (strictly enforces database role = 'admin')
  const loginAdministrator = useCallback(async (email: string, password: string): Promise<UserProfile> => {
    setLoading(true);
    setError(null);
    try {
      const session = await AuthService.loginAdministrator(email, password);
      setSession(session);
      return session.user;
    } catch (err: unknown) {
      let message = 'Administrator login failed';
      if (err instanceof ApiError) {
        message = err.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setSession]);

  // Terminate session
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await AuthService.logout();
    } catch {
      // Safe client-side cleanup even if network fails
    } finally {
      setSession(null);
      setLoading(false);
      setError(null);
    }
  }, [setSession]);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        sessionMeta,
        isAuthenticated: Boolean(user && token),
        loading,
        error,
        loginWithGoogle,
        loginWithGoogleIdToken,
        loginWithPassword,
        registerWithPassword,
        loginAdministrator,
        loginWithDemoAccount,
        loginAsAdmin,
        logout,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
