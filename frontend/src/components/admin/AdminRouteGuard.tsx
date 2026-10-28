import React from 'react';
import { useAuth } from '../../context/AuthContext';

interface AdminRouteGuardProps {
  children: React.ReactNode;
}

export const AdminRouteGuard: React.FC<AdminRouteGuardProps> = ({ children }) => {
  const { user, isAuthenticated, loading, logout } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ color: 'var(--color-primary-container)', fontWeight: 600 }}>
          Verifying administrative permissions...
        </div>
      </div>
    );
  }

  // If not authenticated, provide direct administrative sign-in options
  if (!isAuthenticated) {
    return (
      <div style={{
        maxWidth: '540px',
        margin: '80px auto',
        padding: '32px',
        borderRadius: '16px',
        background: 'var(--color-surface-container, #FFFFFF)',
        border: '1px solid var(--color-outline-sage, #E2E8F0)',
        textAlign: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.06)'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          margin: '0 auto 16px',
          borderRadius: '50%',
          background: 'rgba(22, 125, 120, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--color-primary, #167D78)'
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>
            admin_panel_settings
          </span>
        </div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-on-surface, #1E293B)', margin: '0 0 8px' }}>
          Administrator Portal
        </h2>
        <p style={{ color: 'var(--color-on-surface-variant, #475569)', fontSize: '14px', lineHeight: 1.6, margin: '0 0 24px' }}>
          This area is restricted to authorized platform administrators for managing pathway descriptions, transit milestones, and question bank clarity.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <a
            href="/admin/login"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '8px',
              background: 'var(--color-primary, #167D78)',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '15px',
              cursor: 'pointer'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              security
            </span>
            <span>Go to Dedicated Administrator Sign-In</span>
          </a>

          <a
            href="/login"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '8px',
              background: 'transparent',
              color: 'var(--color-on-surface, #1E293B)',
              border: '1px solid var(--color-outline-sage, #CBD5E1)',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <span>Return to Regular Sign In</span>
          </a>
        </div>
      </div>
    );
  }

  // If authenticated but not an admin, show explicit 403 Forbidden state with switch option
  if (user?.role !== 'admin') {
    return (
      <div style={{
        maxWidth: '540px',
        margin: '80px auto',
        padding: '32px',
        borderRadius: '16px',
        background: 'var(--color-surface-container, #FFFFFF)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        textAlign: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.06)'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          margin: '0 auto 16px',
          borderRadius: '50%',
          background: 'rgba(239, 68, 68, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ef4444'
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>
            lock
          </span>
        </div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-on-surface, #1E293B)', margin: '0 0 8px' }}>
          Administrative Access Denied
        </h2>
        <p style={{ color: 'var(--color-on-surface-variant, #475569)', fontSize: '14px', lineHeight: 1.6, margin: '0 0 16px' }}>
          Current session for <strong style={{ color: 'var(--color-on-surface, #1E293B)' }}>{user?.email}</strong> has role <span style={{ color: '#b45309', fontWeight: 700 }}>{user?.role}</span>, which lacks administrative permissions.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <a
            href="/admin/login"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '8px',
              background: 'var(--color-primary, #167D78)',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              security
            </span>
            <span>Sign In with an Administrator Account</span>
          </a>
          <button
            type="button"
            onClick={() => logout()}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'transparent',
              color: 'var(--color-on-surface, #1E293B)',
              border: '1px solid var(--color-outline-sage, #CBD5E1)',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
