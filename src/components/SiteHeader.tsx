import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import type { PortalUser } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import { ComoviaHeaderBrand } from './BrandMark';
import { LanguageSelector } from './LanguageSelector';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
} from '../utils/catalogPricing';

interface SiteHeaderProps {
  currentUser: PortalUser | null;
  onOpenLogin: () => void;
  onOpenPortal: () => void;
  onOpenWorkspace: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentUser,
  onOpenLogin,
  onOpenPortal,
  onOpenWorkspace,
}) => {
  const { activeLanguage } = useLanguage();
  const st = getStoryText(activeLanguage.baseCode);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryLinks = [
    { to: '/', label: st.chrome.home, end: true },
    { to: '/commodities', label: st.chrome.commodities, end: false },
    { to: '/quality', label: st.chrome.quality, end: false },
    { to: '/about', label: st.chrome.about, end: false },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const waHref = buildWhatsAppUrl(
    COMOVIA_ADMIN_WHATSAPP,
    'Halo Admin COMOVIA® (PT. TUNAS BERTUMBUH GROUP), saya ingin berdiskusi mengenai pengadaan komoditas atau RFQ.'
  );
  const telHref = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#E5E2DC] bg-[#FAF9F6]/95 backdrop-blur-md'
          : 'border-b border-[#E5E2DC]/60 bg-[#FAF9F6]/90 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-14 md:h-[72px] max-w-[1200px] items-center justify-between gap-1.5 sm:gap-6 px-2.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <Link
          to="/"
          aria-label="COMOVIA — Home"
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          <ComoviaHeaderBrand />
        </Link>

        {/* Zone 2: 4 Clean Single-Line Text Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8 text-[13.5px] font-medium text-[#5A5A60]"
        >
          {primaryLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#1C1C1E] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#6B1D2F]'
                    : 'hover:text-[#1C1C1E]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary Deep Maroon CTA */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <LanguageSelector variant="light" align="right" />
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#FAF9F6] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#521422]"
          >
            {st.chrome.contactRfq}
          </Link>
        </div>

        {/* Mobile Actions & Drawer Toggle */}
        <div className="flex md:hidden items-center gap-1 shrink-0">
          <LanguageSelector variant="light" align="auto" />
          <Link
            to="/contact"
            className="rounded-sm bg-[#6B1D2F] px-2.5 py-2 text-[11px] font-semibold text-[#FAF9F6] whitespace-nowrap shrink-0 hover:bg-[#521422]"
          >
            RFQ
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] text-[#1C1C1E]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E5E2DC] bg-[#FAF9F6] px-4 py-5 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {primaryLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-sm px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F4F2ED] text-[#6B1D2F]'
                      : 'text-[#1C1C1E] hover:bg-[#F4F2ED]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/business-model"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#5A5A60] hover:bg-[#F4F2ED] hover:text-[#1C1C1E]"
            >
              {st.chrome.businessModel}
            </NavLink>
            <NavLink
              to="/suppliers"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#5A5A60] hover:bg-[#F4F2ED] hover:text-[#1C1C1E]"
            >
              {st.chrome.suppliers}
            </NavLink>
            <NavLink
              to="/buyers"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#5A5A60] hover:bg-[#F4F2ED] hover:text-[#1C1C1E]"
            >
              {st.chrome.buyers}
            </NavLink>
            <NavLink
              to="/partners"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#6B1D2F] hover:bg-[#F4F2ED]"
            >
              COMOVIA Partner Hub
            </NavLink>
            <NavLink
              to="/hub"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#5A5A60] hover:bg-[#F4F2ED] hover:text-[#1C1C1E]"
            >
              {activeLanguage.baseCode === 'id' ? 'Workspace Mitra (/hub)' : 'Supplier Hub (/hub)'}
            </NavLink>
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#E5E2DC] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (currentUser) onOpenPortal();
                else onOpenLogin();
              }}
              className="flex-1 rounded-sm border border-[#E5E2DC] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C1C1E] whitespace-nowrap"
            >
              {currentUser ? st.chrome.portalAccount : st.chrome.signInRegister}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWorkspace();
              }}
              className="flex-1 rounded-sm border border-[#E5E2DC] bg-[#F4F2ED] px-4 py-2.5 text-xs font-semibold text-[#1C1C1E] whitespace-nowrap"
            >
              {st.chrome.workspace}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] pt-3 text-xs text-[#5A5A60]">
            {telHref && (
              <a href={telHref} className="font-medium text-[#1C1C1E] hover:text-[#6B1D2F]">
                {st.chrome.callLabel} {COMOVIA_ADMIN_PHONE_DISPLAY}
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#6B1D2F] hover:underline"
              >
                {st.chrome.whatsappLabel}
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
