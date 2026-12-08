import React from 'react';
import { Link } from 'react-router-dom';
import { FOOTER_QUICK_LINKS } from '../../types/navigation';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useSelectedDrug } from '../../context/SelectedDrugContext';

export const Footer: React.FC = () => {
  const { openPreferences } = useCookieConsent();
  const { selectedDrugId } = useSelectedDrug();

  const resolveFooterTarget = (path: string) => {
    if (path === '/learn' || path === '/quiz') {
      return `${path}?drug=${encodeURIComponent(selectedDrugId)}`;
    }
    return path;
  };

  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span
            className="material-symbols-outlined"
            style={{ fontSize: '18px', color: 'var(--color-primary-container)' }}
          >
            science
          </span>
          <span>DrugTrek • Pharmacokinetics Simulation Console</span>
        </div>

        <nav className="footer-links" aria-label="Footer Quick Links">
          {FOOTER_QUICK_LINKS.map((item) => (
            <Link key={item.label} to={resolveFooterTarget(item.path)} className="footer-link">
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={openPreferences}
            className="footer-link"
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', font: 'inherit' }}
          >
            Cookie Settings
          </button>
        </nav>
      </div>
    </footer>
  );
};
