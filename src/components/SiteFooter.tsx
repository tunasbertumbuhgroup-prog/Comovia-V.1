import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_EMAIL,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
} from '../utils/catalogPricing';
import { ComoviaFullLogo, TbgFullLogo } from './BrandMark';
import { LanguageSelector } from './LanguageSelector';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeQuickToggle } from './ThemeQuickToggle';

interface SiteFooterProps {
  onOpenPortal: () => void;
  onOpenWorkspace: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  onOpenPortal,
  onOpenWorkspace,
}) => {
  const { t, activeLanguage } = useLanguage();
  const st = getStoryText(activeLanguage.baseCode);

  const waHref = buildWhatsAppUrl(
    COMOVIA_ADMIN_WHATSAPP,
    'Halo Admin COMOVIA® (PT. TUNAS BERTUMBUH GROUP), saya ingin berdiskusi terkait pengadaan atau kemitraan.'
  );
  const telHref = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);
  const mailHref = buildMailtoUrl(
    COMOVIA_ADMIN_EMAIL,
    'COMOVIA Commercial Inquiry',
    'Hello PT. TUNAS BERTUMBUH GROUP / COMOVIA Commercial Desk,'
  );

  return (
    <footer className="border-t border-[#E5E2DC] bg-[#F4F2ED] text-[#1C1C1E]">
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Attribution & Corporate Lockup */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-5">
              <ComoviaFullLogo className="h-14 sm:h-16 w-auto" />
              <span className="h-10 w-px bg-[#E5E2DC]" aria-hidden="true" />
              <TbgFullLogo className="h-14 sm:h-16 w-auto" />
            </div>
            <p className="mt-6 text-xs font-semibold tracking-wide text-[#1C1C1E]">
              {st.chrome.footerAttribution}
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#5A5A60]">
              {st.chrome.footerSummary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 font-medium text-[#1C1C1E] hover:text-[#6B1D2F] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
                  <span>
                    {st.chrome.callLabel} {COMOVIA_ADMIN_PHONE_DISPLAY}
                  </span>
                </a>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#6B1D2F] hover:text-[#521422] transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{st.chrome.whatsappLabel}</span>
                </a>
              )}
              {mailHref && (
                <a
                  href={mailHref}
                  className="inline-flex items-center gap-1.5 font-medium text-[#1C1C1E] hover:text-[#6B1D2F] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
                  <span>{COMOVIA_ADMIN_EMAIL}</span>
                </a>
              )}
            </div>
          </div>

          {/* Primary Navigation Mirror */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wide text-[#1C1C1E]">
              {st.chrome.footerArchitecture}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5A5A60]">
              <li>
                <Link to="/" className="hover:text-[#1C1C1E] transition-colors">
                  {st.chrome.home}
                </Link>
              </li>
              <li>
                <Link to="/commodities" className="hover:text-[#1C1C1E] transition-colors">
                  {st.chrome.commodities}
                </Link>
              </li>
              <li>
                <Link to="/quality" className="hover:text-[#1C1C1E] transition-colors">
                  {st.chrome.quality}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#1C1C1E] transition-colors">
                  {st.chrome.about}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="font-medium text-[#6B1D2F] hover:text-[#521422] transition-colors"
                >
                  {st.chrome.contactRfq}
                </Link>
              </li>
            </ul>
          </div>

          {/* Secondary Ecosystem Routes & Portal Utilities */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-wide text-[#1C1C1E]">
              {st.chrome.footerNetwork}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5A5A60]">
              <li>
                <Link to="/business-model" className="hover:text-[#1C1C1E] transition-colors">
                  {st.chrome.businessModel}
                </Link>
              </li>
              <li>
                <Link to="/suppliers" className="hover:text-[#1C1C1E] transition-colors">
                  {st.chrome.suppliers}
                </Link>
              </li>
              <li>
                <Link to="/partners" className="hover:text-[#6B1D2F] font-medium transition-colors">
                  COMOVIA Partner Hub
                </Link>
              </li>
              <li>
                <Link to="/partners/join" className="hover:text-[#1C1C1E] transition-colors">
                  {activeLanguage.baseCode === 'id' ? 'Daftar Sebagai Mitra (/partners/join)' : 'Become a Partner (/partners/join)'}
                </Link>
              </li>
              <li>
                <Link to="/hub" className="hover:text-[#1C1C1E] transition-colors">
                  {activeLanguage.baseCode === 'id' ? 'Workspace Mitra (/hub)' : 'Supplier Hub Workspace (/hub)'}
                </Link>
              </li>
              <li>
                <Link to="/buyers" className="hover:text-[#1C1C1E] transition-colors">
                  {st.chrome.buyers}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="hover:text-[#1C1C1E] transition-colors"
                >
                  {st.chrome.portalAccount}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="hover:text-[#1C1C1E] transition-colors"
                >
                  {st.chrome.workspace}
                </button>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ThemeQuickToggle showLabel={true} align="left" />
              <LanguageSelector variant="light" align="left" />
              <PWAInstallButton label={t.workspace.installApp} variant="light" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-[#E5E2DC] pt-6 text-[11px] text-[#5A5A60] sm:flex-row sm:items-center">
          <p>{st.chrome.footerAttribution} · Indonesia</p>
          <p>{st.chrome.footerGovernanceNote}</p>
        </div>
      </div>
    </footer>
  );
};
