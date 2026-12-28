import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { ARCHIPELAGO_ORIGINS, CHAPTER_IMAGES } from '../../data/storyContent';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { CommodityImage } from '../CommodityImage';
import { ScrollReveal } from '../MotionPrimitives';

interface OriginChapterProps {
  copy: StoryLocalePack['ch02'];
}

export const OriginChapter: React.FC<OriginChapterProps> = ({ copy }) => {
  const [selectedOrigin, setSelectedOrigin] = useState(ARCHIPELAGO_ORIGINS[0]);

  return (
    <section
      id="ch-02"
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#FAF9F6] text-[#1C1C1E] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Editorial Narrative + Photo */}
            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#6B1D2F]">
                {copy.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
                {copy.title}
              </h2>
              <p className="prose-measure mt-4 text-base font-medium leading-relaxed text-[#1C1C1E]">
                {copy.lead}
              </p>
              <div className="prose-measure mt-4 space-y-3.5 text-[15px] leading-[1.7] text-[#5A5A60]">
                <p>{copy.body1}</p>
                <p>{copy.body2}</p>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1C1E] underline decoration-[#6B1D2F]/40 underline-offset-4 transition-colors hover:text-[#6B1D2F] hover:decoration-[#6B1D2F]"
                >
                  <span>{copy.ctaAbout}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Indonesian Harvest Visual + Topographic Archipelago Relief */}
            <div className="space-y-6 lg:col-span-6">
              <div className="aspect-[16/9] overflow-hidden rounded-sm border border-[#E5E2DC] bg-[#F4F2ED]">
                <CommodityImage
                  src={CHAPTER_IMAGES.originHarvest}
                  alt="Artisanal inspection of Indonesian green coffee beans and organic palm blossom sugar"
                  title="Indonesian Origin Selection"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="rounded-sm border border-[#E5E2DC] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2DC] pb-3">
                  <p className="text-xs font-semibold text-[#1C1C1E]">{copy.mapTitle}</p>
                  <span className="font-mono text-[11px] text-[#6B1D2F]">
                    {selectedOrigin.portCode}
                  </span>
                </div>

                {/* Stylized Indonesian Archipelago Topographic Relief SVG */}
                <svg
                  viewBox="0 0 800 310"
                  className="mt-4 w-full rounded-sm border border-[#E5E2DC]/80 bg-[#FAF9F6]"
                  role="img"
                  aria-label="Conceptual archipelago map highlighting verified Indonesian sourcing hubs"
                >
                  {/* Coordinate Grid */}
                  {[70, 140, 210, 270].map((y) => (
                    <line key={`y-${y}`} x1="0" y1={y} x2="800" y2={y} stroke="#E5E2DC" strokeWidth="0.7" />
                  ))}
                  {[160, 320, 480, 640].map((x) => (
                    <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="310" stroke="#E5E2DC" strokeWidth="0.7" />
                  ))}

                  {/* Archipelago Landforms (Sumatra, Java, Kalimantan, Sulawesi, Maluku/Nusa Tenggara, Papua) */}
                  <g fill="#E5DFD3" stroke="#C5BEB0" strokeWidth="1.2">
                    {/* Sumatra */}
                    <path d="M84,66 L154,104 L212,172 L242,202 L226,214 L162,158 L106,104 Z" />
                    {/* Java */}
                    <path d="M258,218 L342,216 L432,226 L448,242 L352,240 L262,232 Z" />
                    {/* Bali & Nusa Tenggara */}
                    <path d="M460,236 L526,238 L586,244 L580,252 L458,246 Z" />
                    {/* Kalimantan */}
                    <path d="M312,98 L398,74 L436,112 L422,174 L350,178 L314,148 Z" />
                    {/* Sulawesi */}
                    <path d="M492,102 L552,110 L612,116 L598,136 L544,140 L558,186 L536,214 L512,196 L508,144 L486,126 Z" />
                    {/* Maluku */}
                    <path d="M628,124 L654,132 L646,162 L624,154 Z" />
                    {/* Papua */}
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
                          fill="#6B1D2F"
                          fillOpacity={active ? 0.2 : 0.08}
                        />
                        <circle
                          cx={node.svgX}
                          cy={node.svgY}
                          r={active ? 5.5 : 4}
                          fill={active ? '#6B1D2F' : '#1C1C1E'}
                          stroke="#FAF9F6"
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Interactive Origin Pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {ARCHIPELAGO_ORIGINS.map((node) => {
                    const active = selectedOrigin.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedOrigin(node)}
                        className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                          active
                            ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                            : 'border border-[#E5E2DC] bg-[#FAF9F6] text-[#5A5A60] hover:border-[#6B1D2F]/50 hover:text-[#1C1C1E]'
                        }`}
                      >
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        <span>{node.island}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Origin Detail */}
                <div className="mt-4 border-t border-[#E5E2DC] pt-3.5 text-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-[#1C1C1E]">{selectedOrigin.region}</h3>
                    <span className="font-mono text-[11px] text-[#5A5A60]">
                      {selectedOrigin.elevationOrClimate}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-[#6B1D2F]">{selectedOrigin.commodities}</p>
                  <p className="mt-1 leading-relaxed text-[#5A5A60]">{selectedOrigin.notes}</p>
                  <p className="mt-2 text-[11px] italic text-[#5A5A60]">{copy.mapDisclaimer}</p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
