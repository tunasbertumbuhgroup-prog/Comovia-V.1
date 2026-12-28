import React from 'react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { STRATEGIC_ROADMAP } from '../../data/storyContent';
import { ScrollReveal } from '../MotionPrimitives';

interface GrowthRoadmapProps {
  copy: StoryLocalePack['ch11'];
  isId: boolean;
}

export const GrowthRoadmap: React.FC<GrowthRoadmapProps> = ({ copy, isId }) => {
  return (
    <section
      id="ch-11"
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#F4F2ED] text-[#1C1C1E] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E2DC] pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#6B1D2F]">
                {copy.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-[1.1] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
                {copy.title}
              </h2>
              <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
                {copy.lead}
              </p>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-[#5A5A60]">{copy.roadmapNote}</p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
          {STRATEGIC_ROADMAP.map((phase) => {
            const list = isId ? phase.deliverablesId : phase.deliverables;
            return (
              <div
                key={phase.phase}
                className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-5"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B1D2F]">
                    {phase.phase}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#1C1C1E]">
                    {isId ? phase.titleId : phase.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">
                    {isId ? phase.focusId : phase.focus}
                  </p>
                </div>

                <ul className="mt-5 space-y-2 border-t border-[#E5E2DC] pt-4 text-[11px] text-[#1C1C1E]">
                  {list.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#6B1D2F]"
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
