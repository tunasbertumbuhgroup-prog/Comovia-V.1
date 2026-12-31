import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { BUYER_JOURNEY_STAGES } from '../../data/storyContent';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface BuyerJourneyProps {
  copy: StoryLocalePack['ch08'];
  isId: boolean;
}

export const BuyerJourney: React.FC<BuyerJourneyProps> = ({ copy, isId }) => {
  return (
    <section
      id="ch-08"
      className="relative scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <p className="comovia-cinema-text text-xs font-medium tracking-[0.14em] uppercase text-[#E2C799]">
            {copy.eyebrow}
          </p>
          <StaggeredTextReveal
            as="h2"
            text={copy.title}
            className="comovia-cinema-text mt-3 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#F8F4EF] [text-wrap:balance]"
          />
          <p className="comovia-cinema-text prose-measure mt-4 text-[15px] leading-[1.68] text-[#DCD7CE]">
            {copy.lead}
          </p>
        </ScrollReveal>

        {/* 8-Stage Pipeline */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BUYER_JOURNEY_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="comovia-cinema-surface flex flex-col justify-between rounded-sm p-5 transition-colors hover:bg-[#242126]/65"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#E2C799]">
                    {stage.step}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#D6D1C7]">
                    {stage.channelScope}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#F8F4EF]">
                  {isId ? stage.titleId : stage.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#DCD7CE]">
                  {isId ? stage.summaryId : stage.summary}
                </p>
              </div>
              <p className="mt-4 border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.08em] text-[#E2C799]/85">
                {stage.code}
              </p>
            </div>
          ))}
        </div>

        {/* Distinct B2B vs B2C Paths */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="comovia-cinema-surface flex flex-col justify-between rounded-sm p-7">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E2C799]">
                B2B · EXW / FOB / CIF
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold text-[#F8F4EF]">
                {copy.b2bTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#DCD7CE]">{copy.b2bDesc}</p>
            </div>
            <div className="mt-6">
              <Link
                to="/contact"
                className="comovia-link-light text-xs font-semibold uppercase tracking-[0.08em] text-[#E2C799]"
              >
                <span>{copy.b2bCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="comovia-cinema-surface flex flex-col justify-between rounded-sm p-7">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E2C799]">
                B2C · WHOLESALE &amp; RETAIL
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold text-[#F8F4EF]">
                {copy.b2cTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#DCD7CE]">{copy.b2cDesc}</p>
            </div>
            <div className="mt-6">
              <Link
                to="/commodities?division=fmcg"
                className="comovia-link-light text-xs font-semibold uppercase tracking-[0.08em] text-[#F8F4EF]"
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
