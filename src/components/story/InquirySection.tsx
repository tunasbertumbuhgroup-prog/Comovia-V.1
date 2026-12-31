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
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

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
      className="relative scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            {/* Left Closing Brand Statement & 4 Borderless Linked Actions */}
            <div className="lg:col-span-5">
              <div dir="ltr" className="inline-flex flex-wrap items-center gap-5 bg-transparent">
                <ComoviaFullLogo surface="dark" className="h-12 w-auto" />
                <span className="h-9 w-px bg-white/25" aria-hidden="true" />
                <TbgFullLogo surface="dark" className="h-12 w-auto" />
              </div>

              <p className="comovia-cinema-text mt-8 text-xs font-medium tracking-[0.14em] uppercase text-[#E2C799]">
                {copy.eyebrow}
              </p>
              <StaggeredTextReveal
                as="h2"
                text={copy.headline}
                className="comovia-cinema-text mt-3 font-display text-[clamp(2rem,3.8vw,3.2rem)] font-semibold leading-[1.08] tracking-tight text-[#F8F4EF] [text-wrap:balance]"
              />
              <p className="comovia-cinema-text prose-measure mt-4 text-[15px] leading-[1.68] text-[#DCD7CE]">
                {copy.subheadline}
              </p>
              <p className="comovia-cinema-text mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#E2C799]">
                {copy.attribution}
              </p>

              {/* Four Borderless Closing Linked Actions */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Link
                  to="/commodities"
                  className="comovia-link-light justify-between text-xs font-semibold uppercase tracking-[0.08em] text-[#E2C799]"
                >
                  <span>{copy.ctaProducts}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href="#ch-12-rfq"
                  className="comovia-link-light justify-between text-xs font-semibold uppercase tracking-[0.08em] text-[#F8F4EF]"
                >
                  <span>{copy.ctaQuote}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/suppliers"
                  className="comovia-link-light justify-between text-xs font-semibold uppercase tracking-[0.08em] text-[#F8F4EF]"
                >
                  <span>{copy.ctaSupplier}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="comovia-link-light justify-between text-xs font-semibold uppercase tracking-[0.08em] text-[#E2C799]"
                >
                  <span>{copy.ctaContact}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {/* Verified Corporate Direct Channels */}
              <div className="mt-10 space-y-3 border-t border-white/15 pt-6 text-xs text-[#DCD7CE]">
                <a
                  href={`mailto:${COMOVIA_ADMIN_EMAIL}`}
                  className="comovia-link-light flex items-center gap-2.5 text-[#F8F4EF]"
                >
                  <Mail className="h-4 w-4 text-[#E2C799]" aria-hidden="true" />
                  <span>{COMOVIA_ADMIN_EMAIL}</span>
                </a>
                {telHref && (
                  <a
                    href={telHref}
                    className="comovia-link-light flex items-center gap-2.5 text-[#F8F4EF]"
                  >
                    <Phone className="h-4 w-4 text-[#E2C799]" aria-hidden="true" />
                    <span>{COMOVIA_ADMIN_PHONE_DISPLAY}</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="comovia-link-light inline-flex items-center gap-2.5 text-[#E2C799]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp Business ({COMOVIA_ADMIN_PHONE_DISPLAY})</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right Interactive RFQ Desk (preserves theme-token surface readability) */}
            <div id="ch-12-rfq" className="scroll-mt-20 lg:col-span-7">
              <div className="comovia-cinema-text mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#DCD7CE]">
                <span className="font-semibold text-[#F8F4EF]">{copy.quickDeskTitle}</span>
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
