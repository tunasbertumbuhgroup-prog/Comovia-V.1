import React from 'react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { STRATEGIC_ROADMAP } from '../../data/storyContent';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface GrowthRoadmapProps {
  copy: StoryLocalePack['ch11'];
  isId: boolean;
}

export const GrowthRoadmap: React.FC<GrowthRoadmapProps> = ({ copy, isId }) => {
  return (
    <section
      id="ch-11"
      className="relative scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 border-b border-white/12 pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="comovia-cinema-text text-xs font-medium tracking-[0.14em] uppercase text-[#E2C799]">
                {copy.eyebrow}
              </p>
              <StaggeredTextReveal
                as="h2"
                text={copy.title}
                className="comovia-cinema-text mt-3 font-display text-[clamp(2rem,3.8vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#F8F4EF] [text-wrap:balance]"
              />
              <p className="comovia-cinema-text prose-measure mt-4 text-[15px] leading-[1.68] text-[#DCD7CE]">
                {copy.lead}
              </p>
            </div>
            <p className="comovia-cinema-text max-w-xs text-xs leading-relaxed text-[#D6D1C7]">
              {copy.roadmapNote}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
          {STRATEGIC_ROADMAP.map((phase) => {
            const list = isId ? phase.deliverablesId : phase.deliverables;
            return (
              <div
                key={phase.phase}
                className="comovia-cinema-surface flex flex-col justify-between rounded-sm p-5"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E2C799]">
                    {phase.phase}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F8F4EF]">
                    {isId ? phase.titleId : phase.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#DCD7CE]">
                    {isId ? phase.focusId : phase.focus}
                  </p>
                </div>

                <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-[11px] text-[#F8F4EF]/90">
                  {list.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E2C799]"
                        aria-hidden="true"
                      />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
