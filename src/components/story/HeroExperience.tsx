import React, { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { ComoviaEmblem } from '../BrandMark';
import { HeroReveal } from '../MotionPrimitives';
import { OpeningStaticBackdrop } from './StoryFallbacks';

const LazyOpeningGlobeScene3D = React.lazy(() => import('./OpeningGlobeScene3D'));

interface HeroExperienceProps {
  copy: StoryLocalePack['ch01'];
}

export const HeroExperience: React.FC<HeroExperienceProps> = ({ copy }) => {
  const [use3d, setUse3d] = useState(true);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="ch-01"
      className="relative scroll-mt-16 overflow-x-clip border-b border-[#1E2C47] bg-[#0B1220] text-[#FAF9F6] md:scroll-mt-[72px]"
    >
      <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-[1240px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
        {/* Left Narrative Column — Loads Immediately Without Preloader Blocking */}
        <div className="relative z-10 lg:col-span-6 lg:pr-4">
          <HeroReveal delay={0}>
            <div
              dir="ltr"
              className="inline-flex max-w-full flex-wrap items-center gap-2.5 rounded-sm border border-white/15 bg-white/[0.04] px-3 py-1.5 backdrop-blur-sm"
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <ComoviaEmblem className="h-5" surface="dark" />
                <span className="font-display text-sm font-semibold tracking-[0.08em] text-[#F8F8F6] comovia-wordmark-edge-dark">
                  COMOVI<span className="text-[#E5B869]">A</span>
                  <sup className="ml-0.5 font-sans text-[8px] font-semibold text-[#CBD5E1]">®</sup>
                </span>
              </span>
              <span className="hidden h-3.5 w-px bg-white/20 sm:inline-block" aria-hidden="true" />
              <span className="text-[10.5px] font-semibold tracking-[0.08em] text-[#E5C98B] sm:text-[11px]">
                PT. TUNAS BERTUMBUH GROUP
              </span>
            </div>
          </HeroReveal>

          <HeroReveal delay={0.07}>
            <p className="mt-6 text-xs font-medium tracking-[0.12em] uppercase text-[#DAC088]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-3 font-display text-[clamp(1.75rem,4.5vw,4.15rem)] font-semibold leading-[1.06] tracking-tight text-[#FAF9F6] [text-wrap:balance] break-words">
              {copy.headline}
            </h1>
          </HeroReveal>

          <HeroReveal delay={0.14}>
            <p className="prose-measure mt-5 text-[15px] sm:text-base leading-[1.7] text-[#CBD5E1]">
              {copy.subheadline}
            </p>
          </HeroReveal>

          <HeroReveal delay={0.2}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('ch-02')}
                className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-3.5 text-xs font-semibold tracking-wide text-[#FAF9F6] transition-colors hover:bg-[#87263C] whitespace-nowrap shrink-0"
              >
                <span>{copy.ctaStory}</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('ch-04')}
                className="inline-flex items-center gap-2 rounded-sm border border-[#DAC088]/45 bg-white/[0.04] px-5 py-3.5 text-xs font-semibold tracking-wide text-[#FAF9F6] transition-colors hover:border-[#DAC088] hover:bg-white/[0.09] whitespace-nowrap shrink-0"
              >
                <span>{copy.ctaEcosystem}</span>
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 px-2 py-3 text-xs font-semibold text-[#DAC088] underline decoration-[#DAC088]/40 underline-offset-4 hover:text-[#FAF9F6] hover:decoration-[#FAF9F6] whitespace-nowrap shrink-0"
              >
                <span>{copy.ctaConversation}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </HeroReveal>
        </div>

        {/* Right Interactive 3D Planetary Origin Sphere */}
        <div className="relative z-10 lg:col-span-6">
          <div className="relative h-[320px] sm:h-[420px] lg:h-[500px] w-full overflow-hidden rounded-sm border border-[#C5A25D]/25 bg-[#070C16]">
            {use3d ? (
              <Suspense fallback={<OpeningStaticBackdrop />}>
                <LazyOpeningGlobeScene3D />
              </Suspense>
            ) : (
              <OpeningStaticBackdrop />
            )}

            <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#070C16] px-4 py-2.5 text-xs">
              <span className="truncate text-[#CBD5E1]">{copy.originCaption}</span>
              <div className="flex items-center gap-1 rounded-sm border border-white/15 bg-[#0B1220] p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setUse3d(true)}
                  className={`rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    use3d ? 'bg-[#6B1D2F] text-[#FAF9F6]' : 'text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  {copy.toggle3d}
                </button>
                <button
                  type="button"
                  onClick={() => setUse3d(false)}
                  className={`rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    !use3d ? 'bg-[#6B1D2F] text-[#FAF9F6]' : 'text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  {copy.toggle2d}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
