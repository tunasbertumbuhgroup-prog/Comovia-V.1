import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { BUYER_JOURNEY_STAGES } from '../../data/storyContent';
import { ScrollReveal } from '../MotionPrimitives';

interface BuyerJourneyProps {
  copy: StoryLocalePack['ch08'];
  isId: boolean;
}

export const BuyerJourney: React.FC<BuyerJourneyProps> = ({ copy, isId }) => {
  return (
    <section
      id="ch-08"
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#FAF9F6] text-[#1C1C1E] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#6B1D2F]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-[1.1] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
            {copy.title}
          </h2>
          <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
            {copy.lead}
          </p>
        </ScrollReveal>

        {/* 8-Stage Pipeline */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BUYER_JOURNEY_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-5 transition-colors hover:border-[#6B1D2F]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#6B1D2F]">
                    {stage.step}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#5A5A60]">
                    {stage.channelScope}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? stage.titleId : stage.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">
                  {isId ? stage.summaryId : stage.summary}
                </p>
              </div>
              <p className="mt-4 border-t border-[#E5E2DC] pt-3 font-mono text-[10px] tracking-[0.08em] text-[#5A5A60]">
                {stage.code}
              </p>
            </div>
          ))}
        </div>

        {/* Distinct B2B vs B2C Paths */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-[#1C1C1E] p-7 text-[#FAF9F6]">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#DAC088]">
                B2B · EXW / FOB / CIF
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold">{copy.b2bTitle}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">{copy.b2bDesc}</p>
            </div>
            <div className="mt-6">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#82253A] transition-colors"
              >
                <span>{copy.b2bCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-[#F4F2ED] p-7 text-[#1C1C1E]">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B1D2F]">
                B2C · WHOLESALE &amp; RETAIL
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold">{copy.b2cTitle}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A5A60]">{copy.b2cDesc}</p>
            </div>
            <div className="mt-6">
              <Link
                to="/commodities?division=fmcg"
                className="inline-flex items-center gap-2 rounded-sm border border-[#1C1C1E] px-5 py-2.5 text-xs font-semibold text-[#1C1C1E] hover:bg-[#1C1C1E] hover:text-[#FAF9F6] transition-colors"
              >
                <span>{copy.b2cCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
