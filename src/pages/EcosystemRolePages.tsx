import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { WORKFLOW_STAGES } from '../data/editorialStoryData';
import type { PortalAudience } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import { useRouteSeo } from '../utils/seoMeta';
import { ScrollReveal } from '../components/MotionPrimitives';

export const BusinessModelPage: React.FC = () => {
  const { activeLanguage } = useLanguage();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  useRouteSeo(
    `${story.pages.businessTitle} — COMOVIA®`,
    story.pages.businessLead,
    '/business-model'
  );

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E]">
      <section className="border-b border-[#E5E2DC] bg-[#F4F2ED]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
            {story.pages.businessEyebrow}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
            {story.pages.businessTitle}
          </h1>
          <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
            {story.pages.businessLead}
          </p>
        </div>
      </section>

    <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
      <ScrollReveal>
        <h2 className="font-display text-3xl font-semibold text-[#1C1C1E]">
          Five-Stage Coordination Model
        </h2>
        <div className="mt-8 divide-y divide-[#E5E2DC] border-y border-[#E5E2DC] bg-white">
          {WORKFLOW_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-3">
                <span className="font-mono text-xs text-[#6B1D2F]">{stage.step}</span>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#1C1C1E]">
                  {stage.label} — {stage.title}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-[#5A5A60] md:col-span-5">
                {stage.summary}
              </p>
              <p className="text-xs font-medium text-[#1C1C1E] md:col-span-4 md:text-right">
                {stage.governanceNote}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3.5">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-3 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
          >
            <span>Request Commercial Structure</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/commodities"
            className="rounded-sm border border-[#E5E2DC] bg-white px-5 py-3 text-xs font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
          >
            Explore Commodities
          </Link>
        </div>
      </ScrollReveal>
    </section>
    </div>
  );
};

interface RolePageProps {
  onOpenLogin: (audience?: PortalAudience) => void;
}

export const SuppliersPage: React.FC<RolePageProps> = ({ onOpenLogin }) => {
  const { activeLanguage } = useLanguage();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  useRouteSeo(
    `${story.pages.suppliersTitle} — COMOVIA®`,
    story.pages.suppliersLead,
    '/suppliers'
  );

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E]">
      <section className="border-b border-[#E5E2DC] bg-[#F4F2ED]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
            {story.pages.suppliersEyebrow}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
            {story.pages.suppliersTitle}
          </h1>
          <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
            {story.pages.suppliersLead}
          </p>
        </div>
      </section>

    <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {[
          {
            title: 'Facility & Harvest Verification',
            body: 'Producers submit lot origin data, moisture equipment standards, and packaging capacities prior to catalog activation.',
          },
          {
            title: 'Confidential Cost Protection',
            body: 'Supplier base cost remains isolated inside internal operations sheets; public storefront displays governed commercial pricing.',
          },
          {
            title: 'Export Documentation Support',
            body: 'Our desk aligns Phytosanitary, COO, Halal lots, and vessel loading schedules with international buyer requirements.',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-sm border border-[#E5E2DC] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">{card.title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5A5A60]">{card.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3.5">
        <Link
          to="/partners/join"
          className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-6 py-3 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
        >
          <span>{activeLanguage.baseCode === 'id' ? 'Daftar di Partner Hub' : 'Apply via Partner Hub'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          to="/partners"
          className="rounded-sm border border-[#6B1D2F]/35 bg-white px-5 py-3 text-xs font-semibold text-[#6B1D2F] hover:bg-[#6B1D2F]/5"
        >
          {activeLanguage.baseCode === 'id' ? 'Pelajari Partner Hub' : 'Partner Hub Overview'}
        </Link>
        <button
          type="button"
          onClick={() => onOpenLogin('external')}
          className="rounded-sm border border-[#E5E2DC] bg-white px-5 py-3 text-xs font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
        >
          Sign In as Supplier
        </button>
        <Link
          to="/quality"
          className="rounded-sm border border-[#E5E2DC] bg-white px-5 py-3 text-xs font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
        >
          View Quality Requirements
        </Link>
      </div>
    </section>
  </div>
  );
};

export const BuyersPage: React.FC<RolePageProps> = ({ onOpenLogin }) => {
  const { activeLanguage } = useLanguage();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  useRouteSeo(
    `${story.pages.buyersTitle} — COMOVIA®`,
    story.pages.buyersLead,
    '/buyers'
  );

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E]">
      <section className="border-b border-[#E5E2DC] bg-[#F4F2ED]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
            {story.pages.buyersEyebrow}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
            {story.pages.buyersTitle}
          </h1>
          <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
            {story.pages.buyersLead}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            {
              title: 'Counter-Sample Dispatch',
              body: 'Evaluate physical moisture, granulation, and cupping profiles before committing container allocations.',
            },
            {
              title: 'Transparent Cost Breakdown',
              body: 'Receive structured EXW, FOB, and CIF quotations built from real packaging, port dues, and freight variables.',
            },
            {
              title: 'Live Portal Order Tracking',
              body: 'Monitor active RFQs, proforma statuses, and replenishment timelines across devices via your Buyer Portal.',
            },
          ].map((card) => (
            <div key={card.title} className="rounded-sm border border-[#E5E2DC] bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">{card.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A5A60]">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3.5">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-6 py-3 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
          >
            <span>Submit Buyer RFQ</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => onOpenLogin('customer')}
            className="rounded-sm border border-[#E5E2DC] bg-white px-5 py-3 text-xs font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
          >
            Buyer Portal Sign In
          </button>
        </div>
      </section>
    </div>
  );
};
