import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { ARCHIPELAGO_ORIGINS, CHAPTER_IMAGES } from '../../data/storyContent';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { CommodityImage } from '../CommodityImage';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface OriginChapterProps {
  copy: StoryLocalePack['ch02'];
}

export const OriginChapter: React.FC<OriginChapterProps> = ({ copy }) => {
  const [selectedOrigin, setSelectedOrigin] = useState(ARCHIPELAGO_ORIGINS[0]);

  return (
    <section
      id="ch-02"
      className="scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Editorial Narrative */}
            <div className="lg:col-span-6 comovia-cinema-text">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E2C799]">
                {copy.eyebrow}
              </p>
              <StaggeredTextReveal
                as="h2"
                text={copy.title}
                className="mt-3 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-[1.08] tracking-tight text-[#F8F4EF] [text-wrap:balance]"
              />
              <p className="prose-measure mt-5 text-base font-medium leading-relaxed text-[#F8F4EF]">
                {copy.lead}
              </p>
              <div className="prose-measure mt-4 space-y-3.5 text-[15px] leading-[1.75] text-[#DCD7CE]">
                <p>{copy.body1}</p>
                <p>{copy.body2}</p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/about"
                  className="comovia-link-light inline-flex items-center gap-2 py-1 text-xs font-semibold tracking-[0.08em] uppercase text-[#E2C799] hover:text-[#F8F4EF]"
                >
                  <span>{copy.ctaAbout}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Frameless Indonesian Harvest Visual + Translucent Archipelago Relief */}
            <div className="space-y-7 lg:col-span-6">
              <div className="aspect-[16/9] overflow-hidden rounded-sm">
                <CommodityImage
                  src={CHAPTER_IMAGES.originHarvest}
                  alt="Artisanal inspection of Indonesian green coffee beans and organic palm blossom sugar"
                  title="Indonesian Origin Selection"
                  className="h-full w-full object-cover opacity-90"
                />
              </div>

              <div className="comovia-cinema-surface rounded-sm p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <p className="text-xs font-semibold text-[#F8F4EF]">{copy.mapTitle}</p>
                  <span className="font-mono text-[11px] text-[#E2C799]">
                    {selectedOrigin.portCode}
                  </span>
                </div>

                {/* Stylized Indonesian Archipelago Topographic Relief SVG */}
                <svg
                  viewBox="0 0 800 310"
                  className="mt-4 w-full"
                  role="img"
                  aria-label="Conceptual archipelago map highlighting verified Indonesian sourcing hubs"
                >
                  {[70, 140, 210, 270].map((y) => (
                    <line key={`y-${y}`} x1="0" y1={y} x2="800" y2={y} stroke="#E2C799" strokeOpacity="0.12" strokeWidth="0.7" />
                  ))}
                  {[160, 320, 480, 640].map((x) => (
                    <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="310" stroke="#E2C799" strokeOpacity="0.12" strokeWidth="0.7" />
                  ))}

                  <g fill="rgba(248,244,239,0.16)" stroke="rgba(226,199,153,0.45)" strokeWidth="1.2">
                    <path d="M84,66 L154,104 L212,172 L242,202 L226,214 L162,158 L106,104 Z" />
                    <path d="M258,218 L342,216 L432,226 L448,242 L352,240 L262,232 Z" />
                    <path d="M460,236 L526,238 L586,244 L580,252 L458,246 Z" />
                    <path d="M312,98 L398,74 L436,112 L422,174 L350,178 L314,148 Z" />
                    <path d="M492,102 L552,110 L612,116 L598,136 L544,140 L558,186 L536,214 L512,196 L508,144 L486,126 Z" />
                    <path d="M628,124 L654,132 L646,162 L624,154 Z" />
                    <path d="M676,122 L772,148 L774,218 L718,208 L684,174 Z" />
                  </g>

                  {ARCHIPELAGO_ORIGINS.map((node) => {
                    const active = selectedOrigin.id === node.id;
                    return (
                      <g
                        key={node.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedOrigin(node)}
                      >
                        <circle
                          cx={node.svgX}
                          cy={node.svgY}
                          r={active ? 14 : 9}
                          fill="#E2C799"
                          fillOpacity={active ? 0.28 : 0.12}
                        />
                        <circle
                          cx={node.svgX}
                          cy={node.svgY}
                          r={active ? 5.5 : 4}
                          fill={active ? '#E2C799' : '#F8F4EF'}
                          stroke="#5A1527"
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Borderless Linked Origin Selectors */}
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                  {ARCHIPELAGO_ORIGINS.map((node) => {
                    const active = selectedOrigin.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedOrigin(node)}
                        className={`comovia-link-light inline-flex items-center gap-1 py-0.5 text-[11px] font-medium transition-colors ${
                          active
                            ? 'text-[#E2C799] font-semibold'
                            : 'text-[#D6D1C7] hover:text-[#F8F4EF]'
                        }`}
                      >
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        <span>{node.island}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Origin Detail */}
                <div className="mt-4 border-t border-white/15 pt-3.5 text-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-[#F8F4EF]">{selectedOrigin.region}</h3>
                    <span className="font-mono text-[11px] text-[#D6D1C7]">
                      {selectedOrigin.elevationOrClimate}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-[#E2C799]">{selectedOrigin.commodities}</p>
                  <p className="mt-1 leading-relaxed text-[#DCD7CE]">{selectedOrigin.notes}</p>
                  <p className="mt-2 text-[11px] italic text-[#C6C0B6]">{copy.mapDisclaimer}</p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

