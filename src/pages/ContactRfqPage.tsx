import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageCircle, Phone, ShoppingBag, User } from 'lucide-react';
import type { CommoditySpec, Incoterm, PortalAudience, PortalUser, RfqRecord } from '../types/domain';
import type { CartLineItem, CustomerRfqRecord, MarketCode } from '../types/pricingCommerce';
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
import { FLEXIBLE_CATALOG_PRODUCTS } from '../data/flexibleCatalogFixtures';

interface ContactRfqPageProps {
  commodities: CommoditySpec[];
  currentUser: PortalUser | null;
  rfqCartLines?: CartLineItem[];
  market?: MarketCode;
  existingCustomerRfqs?: CustomerRfqRecord[];
  onSaveCustomerRfq?: (rfq: CustomerRfqRecord) => void;
  onClearSubmittedCartRfqLines?: () => void;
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
  rfqCartLines = [],
  market = 'ID_DOMESTIC',
  existingCustomerRfqs = [],
  onSaveCustomerRfq,
  onClearSubmittedCartRfqLines,
  onOpenLogin,
  onOpenPortal,
  onOpenWorkspace,
  onSubmitRfq,
}) => {
  const [searchParams] = useSearchParams();
  const preselectedCommodity = searchParams.get('commodity') ?? undefined;
  const preselectedVariant = searchParams.get('variant') ?? undefined;
  const preselectedQtyParam = Number(searchParams.get('qty'));
  const preselectedQuantity =
    Number.isFinite(preselectedQtyParam) && preselectedQtyParam > 0
      ? preselectedQtyParam
      : undefined;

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
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-[0.08em] text-[var(--accent-primary)]">
            {story.pages.contactEyebrow}
          </p>
          <h1 className="mt-2.5 font-display text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            {story.pages.contactTitle}
          </h1>
          <p className="prose-measure mt-3.5 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
            {story.pages.contactLead}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        {rfqCartLines.length > 0 && (
          <div className="mb-6 flex items-center gap-2.5 rounded-sm border border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/8 px-4 py-3 text-xs text-[var(--text-primary)]">
            <ShoppingBag className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              <strong>{rfqCartLines.length} baris item</strong> dari Jalur Keranjang RFQ telah dimuat otomatis ke Langkah 1 di bawah ini.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <BuyerRfqForm
              commodities={commodities}
              availableProducts={FLEXIBLE_CATALOG_PRODUCTS}
              rfqCartLines={rfqCartLines}
              preselectedCommodityId={preselectedCommodity}
              preselectedVariantId={preselectedVariant}
              preselectedQuantity={preselectedQuantity}
              market={market}
              defaultBuyer={
                currentUser
                  ? {
                      customerAccountId: currentUser.id,
                      name: currentUser.name,
                      companyName: currentUser.companyName,
                      email: currentUser.email,
                      phone: currentUser.phone,
                      isAuthenticated: true,
                    }
                  : undefined
              }
              existingCustomerRfqs={existingCustomerRfqs}
              onSubmitRfq={onSubmitRfq}
              onSaveCustomerRfq={onSaveCustomerRfq}
              onClearSubmittedCartRfqLines={onClearSubmittedCartRfqLines}
              onOpenWorkspace={onOpenWorkspace}
              onOpenPortal={onOpenPortal}
            />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <p className="text-xs font-medium text-[var(--accent-primary)]">Direct Communication</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[var(--text-primary)]">
                Speak with Our Desk
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Direct telephone and WhatsApp Business channel operated by PT TUNAS BERTUMBUH GROUP.
              </p>
              <div className="mt-5 space-y-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
                {telHref && (
                  <a
                    href={telHref}
                    className="flex items-center gap-2 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>Call {COMOVIA_ADMIN_PHONE_DISPLAY}</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp {COMOVIA_ADMIN_PHONE_DISPLAY}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] p-6">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Partner &amp; Client Accounts
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[var(--text-primary)]">
                Portal Access
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Sign in or view your customer quotations, multi-line RFQ statuses, and confirmed orders.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => (currentUser ? onOpenPortal() : onOpenLogin('customer'))}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentUser ? 'Open My Portal' : 'Sign In / Open Customer Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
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
