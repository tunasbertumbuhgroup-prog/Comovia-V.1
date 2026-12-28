import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageCircle, Phone, User } from 'lucide-react';
import type { CommoditySpec, Incoterm, PortalAudience, PortalUser, RfqRecord } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import { useRouteSeo } from '../utils/seoMeta';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
} from '../utils/catalogPricing';
import { BuyerRfqForm } from '../components/BuyerRfqForm';

interface ContactRfqPageProps {
  commodities: CommoditySpec[];
  currentUser: PortalUser | null;
  onOpenLogin: (audience?: PortalAudience) => void;
  onOpenPortal: () => void;
  onOpenWorkspace: () => void;
  onSubmitRfq: (payload: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    country: string;
    commodityId: string;
    quantityMt: number;
    incoterm: Incoterm;
    destinationPort: string;
    targetDelivery: string;
    notes: string;
  }) => Promise<{ record: RfqRecord; offlineQueued: boolean }>;
}

export const ContactRfqPage: React.FC<ContactRfqPageProps> = ({
  commodities,
  currentUser,
  onOpenLogin,
  onOpenPortal,
  onOpenWorkspace,
  onSubmitRfq,
}) => {
  const [searchParams] = useSearchParams();
  const preselectedCommodity = searchParams.get('commodity') ?? undefined;
  const { activeLanguage } = useLanguage();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  useRouteSeo(
    `${story.pages.contactTitle} — COMOVIA®`,
    story.pages.contactLead,
    '/contact'
  );

  const waHref = buildWhatsAppUrl(
    COMOVIA_ADMIN_WHATSAPP,
    'Halo Admin COMOVIA® (PT TUNAS BERTUMBUH GROUP), saya ingin mendiskusikan penawaran atau sampel produk.'
  );
  const telHref = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E]">
      <section className="border-b border-[#E5E2DC] bg-[#F4F2ED]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
            {story.pages.contactEyebrow}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
            {story.pages.contactTitle}
          </h1>
          <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
            {story.pages.contactLead}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <BuyerRfqForm
              commodities={commodities}
              preselectedCommodityId={preselectedCommodity}
              onSubmitRfq={onSubmitRfq}
              onOpenWorkspace={onOpenWorkspace}
            />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-sm border border-[#E5E2DC] bg-white p-6">
              <p className="text-xs font-medium text-[#6B1D2F]">Direct Communication</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#1C1C1E]">
                Speak with Our Desk
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">
                Direct telephone and WhatsApp Business channel operated by PT TUNAS BERTUMBUH GROUP.
              </p>
              <div className="mt-5 space-y-3 border-t border-[#E5E2DC] pt-4 text-xs">
                {telHref && (
                  <a
                    href={telHref}
                    className="flex items-center gap-2 font-semibold text-[#1C1C1E] hover:text-[#6B1D2F]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
                    <span>Call {COMOVIA_ADMIN_PHONE_DISPLAY}</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-semibold text-[#6B1D2F] hover:text-[#521422]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp {COMOVIA_ADMIN_PHONE_DISPLAY}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-sm border border-[#E5E2DC] bg-[#F4F2ED] p-6">
              <p className="text-xs font-medium text-[#5A5A60]">Partner &amp; Client Accounts</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#1C1C1E]">
                Portal Access
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">
                Sign in with Google, Microsoft, Apple, GitHub, or email to manage active orders, submit supplier catalogs, or enter internal operations.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => (currentUser ? onOpenPortal() : onOpenLogin('customer'))}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#6B1D2F] px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentUser ? 'Open My Portal' : 'Sign In / Register Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="rounded-sm border border-[#E5E2DC] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
                >
                  Operations Workspace
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
