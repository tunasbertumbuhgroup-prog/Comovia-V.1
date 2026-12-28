import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EDITORIAL_IMAGES } from '../data/editorialStoryData';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import { useRouteSeo } from '../utils/seoMeta';
import { ComoviaFullLogo, TbgFullLogo } from '../components/BrandMark';
import { CommodityImage } from '../components/CommodityImage';
import { ScrollReveal } from '../components/MotionPrimitives';

interface AboutPageProps {
  onOpenWorkspace: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenWorkspace }) => {
  const { activeLanguage } = useLanguage();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  useRouteSeo(
    `${story.pages.aboutTitle} — COMOVIA®`,
    story.pages.aboutLead,
    '/about'
  );

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E]">
      <section className="border-b border-[#E5E2DC] bg-[#F4F2ED]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
              {story.pages.aboutEyebrow}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
              {story.pages.aboutTitle}
            </h1>
            <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
              {story.pages.aboutLead}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
              <CommodityImage
                src={EDITORIAL_IMAGES.maritimePort}
                alt="Maritime container port terminal handling Indonesian international cargo"
                title="COMOVIA Maritime Operations"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-semibold text-[#1C1C1E]">
                Corporate Attribution &amp; Governance
              </h2>
              <div className="prose-measure mt-4 space-y-4 text-sm leading-relaxed text-[#5A5A60]">
                <p>
                  Every quotation issued by COMOVIA passes through deterministic EXW, FOB, and CIF landed-cost verification. Where freight rates, customs subheadings, or port dues await confirmation, our systems flag those variables explicitly instead of fabricating assumptions.
                </p>
                <p>
                  Executive sign-off governs final commercial prices, HS code classifications, and supplier onboarding tiers—pairing digital orchestration with direct human accountability.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-3 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
                >
                  <span>Connect With Commercial Desk</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="rounded-sm border border-[#E5E2DC] bg-white px-5 py-3 text-xs font-semibold text-[#1C1C1E] hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors"
                >
                  Open Operations Workspace
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-sm border border-[#E5E2DC] bg-white p-8 lg:col-span-6">
              <p className="text-xs font-medium text-[#5A5A60]">Official Brand Lockup</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-8 sm:justify-start">
                <ComoviaFullLogo className="h-24 sm:h-28 w-auto" />
                <span className="hidden h-20 w-px bg-[#E5E2DC] sm:block" aria-hidden="true" />
                <TbgFullLogo className="h-24 sm:h-28 w-auto" />
              </div>
              <p className="mt-6 border-t border-[#E5E2DC] pt-4 text-xs font-medium text-[#1C1C1E]">
                COMOVIA — A brand of PT TUNAS BERTUMBUH GROUP
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
