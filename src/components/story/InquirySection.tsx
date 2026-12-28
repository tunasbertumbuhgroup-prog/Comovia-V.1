import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MessageCircle, Phone } from 'lucide-react';
import type { CommoditySpec, Incoterm, RfqRecord } from '../../types/domain';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
} from '../../utils/catalogPricing';
import { ComoviaFullLogo, TbgFullLogo } from '../BrandMark';
import { BuyerRfqForm } from '../BuyerRfqForm';
import { ScrollReveal } from '../MotionPrimitives';

const COMOVIA_ADMIN_EMAIL = 'tunasbertumbuhgroup@gmail.com';

interface InquirySectionProps {
  copy: StoryLocalePack['ch12'];
  commodities: CommoditySpec[];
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
  onOpenWorkspace: () => void;
}

export const InquirySection: React.FC<InquirySectionProps> = ({
  copy,
  commodities,
  onSubmitRfq,
  onOpenWorkspace,
}) => {
  const waHref = buildWhatsAppUrl(
    COMOVIA_ADMIN_WHATSAPP,
    'Halo Admin COMOVIA® (PT. TUNAS BERTUMBUH GROUP), saya ingin berkonsultasi mengenai penawaran atau pengadaan komoditas.'
  );
  const telHref = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);

  return (
    <section
      id="ch-12"
      className="scroll-mt-16 bg-[#0B1220] text-[#FAF9F6] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            {/* Left Closing Brand Statement & 4 Primary CTAs */}
            <div className="lg:col-span-5">
              <div
                dir="ltr"
                className="inline-flex flex-wrap items-center gap-5 rounded-sm bg-[#FAF9F6] px-5 py-3 shadow-sm"
              >
                <ComoviaFullLogo className="h-12 w-auto" />
                <span className="h-9 w-px bg-[#E5E2DC]" aria-hidden="true" />
                <TbgFullLogo className="h-12 w-auto" />
              </div>

              <p className="mt-8 text-xs font-medium tracking-[0.08em] uppercase text-[#DAC088]">
                {copy.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.08] tracking-tight text-[#FAF9F6] [text-wrap:balance]">
                {copy.headline}
              </h2>
              <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#CBD5E1]">
                {copy.subheadline}
              </p>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#DAC088]">
                {copy.attribution}
              </p>

              {/* Four Closing Actions */}
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  to="/commodities"
                  className="inline-flex items-center justify-between gap-2 rounded-sm bg-[#6B1D2F] px-4 py-3 text-xs font-semibold text-[#FAF9F6] hover:bg-[#82253A] transition-colors"
                >
                  <span>{copy.ctaProducts}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href="#ch-12-rfq"
                  className="inline-flex items-center justify-between gap-2 rounded-sm bg-[#FAF9F6] px-4 py-3 text-xs font-semibold text-[#1C1C1E] hover:bg-[#F4F2ED] transition-colors"
                >
                  <span>{copy.ctaQuote}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/suppliers"
                  className="inline-flex items-center justify-between gap-2 rounded-sm border border-[#1E293B] bg-[#111C2F] px-4 py-3 text-xs font-semibold text-[#FAF9F6] hover:border-[#C5A25D] transition-colors"
                >
                  <span>{copy.ctaSupplier}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-between gap-2 rounded-sm border border-[#1E293B] bg-transparent px-4 py-3 text-xs font-semibold text-[#DAC088] hover:border-[#DAC088] transition-colors"
                >
                  <span>{copy.ctaContact}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {/* Verified Corporate Direct Channels */}
              <div className="mt-8 space-y-2.5 border-t border-[#1E293B] pt-6 text-xs text-[#CBD5E1]">
                <a
                  href={`mailto:${COMOVIA_ADMIN_EMAIL}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#DAC088]" aria-hidden="true" />
                  <span>{COMOVIA_ADMIN_EMAIL}</span>
                </a>
                {telHref && (
                  <a
                    href={telHref}
                    className="flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#DAC088]" aria-hidden="true" />
                    <span>{COMOVIA_ADMIN_PHONE_DISPLAY}</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-[#DAC088] hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp Business ({COMOVIA_ADMIN_PHONE_DISPLAY})</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right Interactive RFQ Desk */}
            <div id="ch-12-rfq" className="scroll-mt-20 lg:col-span-7 text-[#1C1C1E]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
                <span className="font-semibold text-[#FAF9F6]">{copy.quickDeskTitle}</span>
                <span className="text-[11px]">{copy.quickDeskHint}</span>
              </div>
              <BuyerRfqForm
                commodities={commodities}
                onSubmitRfq={onSubmitRfq}
                onOpenWorkspace={onOpenWorkspace}
              />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
