import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/navigation/Navbar';
import { Footer } from '../components/navigation/Footer';
import { AuthProvider } from '../context/AuthContext';
import { CookieConsentProvider } from '../context/CookieConsentContext';
import { SelectedDrugProvider } from '../context/SelectedDrugContext';
import { CookieConsentBanner } from '../components/common/CookieConsentBanner';

export const AppShell: React.FC = () => {
  const location = useLocation();
  const isAuthPage =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/signup') ||
    location.pathname.startsWith('/forgot-password') ||
    location.pathname.startsWith('/reset-password') ||
    location.pathname.startsWith('/admin/login');

  return (
    <CookieConsentProvider>
      <AuthProvider>
        <SelectedDrugProvider>
          <div className="app-layout">
            {!isAuthPage && <Navbar />}
            <main className={`app-main ${isAuthPage ? 'auth-main' : ''}`}>
              <Outlet />
            </main>
            {!isAuthPage && <Footer />}
            <CookieConsentBanner />
          </div>
        </SelectedDrugProvider>
      </AuthProvider>
    </CookieConsentProvider>
  );
};

export default AppShell;
