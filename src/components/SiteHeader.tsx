import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { PortalUser } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import { ComoviaHeaderBrand } from './BrandMark';
import { LanguageSelector } from './LanguageSelector';
import { ThemeQuickToggle } from './ThemeQuickToggle';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
} from '../utils/catalogPricing';

interface SiteHeaderProps {
  currentUser: PortalUser | null;
  cartItemCount?: number;
  onOpenCart?: () => void;
  onOpenLogin: () => void;
  onOpenPortal: () => void;
  onOpenWorkspace: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentUser,
  cartItemCount = 0,
  onOpenCart,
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
          ? 'border-b border-[#E5E2DC] dark:border-[#363C46] bg-[#FAF9F6]/95 dark:bg-[#15171B]/95 backdrop-blur-md'
          : 'border-b border-[#E5E2DC]/60 dark:border-[#363C46]/60 bg-[#FAF9F6]/90 dark:bg-[#15171B]/90 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-14 md:h-[72px] max-w-[1200px] items-center justify-between gap-1 sm:gap-6 px-2.5 sm:px-6 lg:px-8">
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
          className="hidden md:flex items-center gap-7 lg:gap-8 text-[13.5px] font-medium text-[#5A5A60] dark:text-[#C1C7D0]"
        >
          {primaryLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#1C1C1E] dark:text-[#F3F4F6] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#6B1D2F] dark:after:bg-[#D47A91]'
                    : 'hover:text-[#1C1C1E] dark:hover:text-[#F3F4F6]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Cart + Theme Toggle + Language Switcher + Primary Deep Maroon CTA */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {onOpenCart && (
            <button
              type="button"
              data-testid="header-cart-trigger"
              onClick={onOpenCart}
              aria-label={`Buka Keranjang (${cartItemCount} item)`}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#E5E2DC] dark:border-[#363C46] bg-[#FAF9F6] dark:bg-[#202329] px-2.5 text-xs font-semibold text-[#1C1C1E] dark:text-[#F3F4F6] hover:border-[#6B1D2F] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#6B1D2F] dark:text-[#D47A91]" aria-hidden="true" />
              <span className="font-mono tabular-nums">{cartItemCount}</span>
            </button>
          )}
          <ThemeQuickToggle scope="public" showLabel={false} />
          <LanguageSelector variant="light" align="right" />
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-sm bg-[#6B1D2F] dark:bg-[#D47A91] dark:text-[#15171B] dark:hover:bg-[#E09AAF] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#FAF9F6] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#521422]"
          >
            {st.chrome.contactRfq}
          </Link>
        </div>

        {/* Mobile Actions & Drawer Toggle */}
        <div className="flex md:hidden items-center gap-1 shrink-0">
          {onOpenCart && (
            <button
              type="button"
              data-testid="header-cart-trigger-mobile"
              onClick={onOpenCart}
              aria-label={`Keranjang (${cartItemCount} item)`}
              className="inline-flex h-9 items-center gap-1 rounded-sm border border-[#E5E2DC] dark:border-[#363C46] bg-[#FAF9F6] dark:bg-[#202329] px-1.5 text-[11px] font-mono font-semibold text-[#1C1C1E] dark:text-[#F3F4F6] shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#6B1D2F] dark:text-[#D47A91]" aria-hidden="true" />
              <span className="tabular-nums">{cartItemCount}</span>
            </button>
          )}
          <ThemeQuickToggle scope="public" />
          <LanguageSelector variant="light" align="auto" />
          <Link
            to="/contact"
            className="hidden min-[460px]:inline-flex h-9 items-center rounded-sm bg-[#6B1D2F] dark:bg-[#D47A91] dark:text-[#15171B] px-2.5 text-[11px] font-semibold text-[#FAF9F6] whitespace-nowrap shrink-0 hover:bg-[#521422]"
          >
            RFQ
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#E5E2DC] dark:border-[#363C46] bg-[#FAF9F6] dark:bg-[#202329] text-[#1C1C1E] dark:text-[#F3F4F6] shrink-0"
          >
            {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-5 md:hidden">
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
                      ? 'bg-[var(--bg-surface-warm)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/business-model"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[var(--text-primary)]"
            >
              {st.chrome.businessModel}
            </NavLink>
            <NavLink
              to="/suppliers"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[var(--text-primary)]"
            >
              {st.chrome.suppliers}
            </NavLink>
            <NavLink
              to="/buyers"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[var(--text-primary)]"
            >
              {st.chrome.buyers}
            </NavLink>
            <NavLink
              to="/partners"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[var(--accent-primary)] hover:bg-[var(--bg-surface-warm)]"
            >
              COMOVIA Partner Hub
            </NavLink>
            <NavLink
              to="/hub"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[var(--text-primary)]"
            >
              {activeLanguage.baseCode === 'id' ? 'Workspace Mitra (/hub)' : 'Supplier Hub (/hub)'}
            </NavLink>
          </nav>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-4">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {activeLanguage.baseCode === 'id' ? 'Tema Tampilan' : 'Theme Mode'}:
            </span>
            <ThemeQuickToggle scope="public" showLabel={true} align="right" />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (currentUser) onOpenPortal();
                else onOpenLogin();
              }}
              className="flex-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap"
            >
              {currentUser ? st.chrome.portalAccount : st.chrome.signInRegister}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWorkspace();
              }}
              className="flex-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap"
            >
              {st.chrome.workspace}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
            {telHref && (
              <a href={telHref} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)]">
                {st.chrome.callLabel} {COMOVIA_ADMIN_PHONE_DISPLAY}
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--accent-primary)] hover:underline"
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
