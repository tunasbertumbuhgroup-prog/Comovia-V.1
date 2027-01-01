import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { ComoviaEmblem } from '../BrandMark';
import { HeroReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface HeroExperienceProps {
  copy: StoryLocalePack['ch01'];
}

export const HeroExperience: React.FC<HeroExperienceProps> = ({ copy }) => {
  const { config } = useSiteConfig();
  const h = config.hero;

  const eyebrow = h.eyebrow || copy.eyebrow;
  const headline = h.headline || copy.headline;
  const subheadline = h.subheadline || copy.subheadline;
  const ctaStory = h.ctaStory || copy.ctaStory;
  const ctaEcosystem = h.ctaEcosystem || copy.ctaEcosystem;
  const ctaConversation = h.ctaConversation || copy.ctaConversation;
  const originCaption = h.originCaption || copy.originCaption;

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="ch-01"
      className="relative scroll-mt-16 overflow-x-clip bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-[1240px] flex-col justify-center px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        {/* Seamless Full-Screen Editorial Hero — Floating Directly Over Full-Bleed Cinema */}
        <div className="relative z-10 max-w-3xl">
          <HeroReveal delay={0}>
            <div dir="ltr" className="inline-flex max-w-full flex-wrap items-center gap-2.5 comovia-cinema-text">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <ComoviaEmblem className="h-5" surface="dark" />
                <span className="font-display text-sm font-semibold tracking-[0.1em] text-[#F8F4EF] comovia-wordmark-edge-dark">
                  COMOVI<span className="text-[#E2C799]">A</span>
                  <sup className="ml-0.5 font-sans text-[8px] font-semibold text-[#D6D1C7]">®</sup>
                </span>
              </span>
              <span className="hidden h-3 w-px bg-[#E2C799]/40 sm:inline-block" aria-hidden="true" />
              <span className="text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#E2C799] sm:text-[11px]">
                PT. TUNAS BERTUMBUH GROUP
              </span>
            </div>
          </HeroReveal>

          <HeroReveal delay={0.08}>
            <p className="mt-7 text-[11px] font-medium tracking-[0.18em] uppercase text-[#E2C799] comovia-cinema-text">
              {eyebrow}
            </p>
          </HeroReveal>

          <StaggeredTextReveal
            as="h1"
            trigger="mount"
            delay={0.14}
            stagger={0.055}
            text={headline}
            className="mt-3 font-display text-[clamp(2.25rem,5.4vw,4.75rem)] font-semibold leading-[1.04] tracking-tight text-[#F8F4EF] [text-wrap:balance] break-words comovia-cinema-text"
          />

          <HeroReveal delay={0.28}>
            <p className="prose-measure mt-6 text-[15px] sm:text-base leading-[1.75] text-[#E6E2D9] comovia-cinema-text">
              {subheadline}
            </p>
          </HeroReveal>

          <HeroReveal delay={0.36}>
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 comovia-cinema-text">
              <button
                type="button"
                onClick={() => scrollToSection('ch-02')}
                className="comovia-link-light inline-flex items-center gap-2 py-1 text-xs font-semibold tracking-[0.1em] uppercase text-[#F8F4EF] hover:text-[#E2C799] whitespace-nowrap shrink-0"
              >
                <span>{ctaStory}</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#E2C799]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('ch-04')}
                className="comovia-link-light inline-flex items-center gap-2 py-1 text-xs font-medium tracking-[0.08em] uppercase text-[#D6D1C7] hover:text-[#F8F4EF] whitespace-nowrap shrink-0"
              >
                <span>{ctaEcosystem}</span>
              </button>
              <Link
                to="/contact"
                className="comovia-link-light inline-flex items-center gap-1.5 py-1 text-xs font-semibold tracking-[0.08em] uppercase text-[#E2C799] hover:text-[#F8F4EF] whitespace-nowrap shrink-0"
              >
                <span>{ctaConversation}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </HeroReveal>

          <HeroReveal delay={0.44}>
            <p className="mt-12 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#E2C799]/90 comovia-cinema-text">
              {originCaption}
            </p>
          </HeroReveal>
        </div>
      </div>
    </section>
  );
};

