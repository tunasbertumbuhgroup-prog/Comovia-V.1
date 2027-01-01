import React, { useState } from 'react';
import { Anchor, ArrowRight, Globe2 } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { NETWORK_CORRIDORS } from '../../data/storyContent';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface GlobalNetworkSceneProps {
  copy: StoryLocalePack['ch07'];
}

export const GlobalNetworkScene: React.FC<GlobalNetworkSceneProps> = ({ copy }) => {
  const [scope, setScope] = useState<'international' | 'domestic'>('international');
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>(NETWORK_CORRIDORS[0].id);

  const corridors = NETWORK_CORRIDORS.filter((c) => c.scope === scope);
  const selected = corridors.find((c) => c.id === selectedCorridorId) || corridors[0];

  return (
    <section
      id="ch-07"
      className="relative scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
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

            <div className="flex items-center gap-6 self-start pb-1">
              <button
                type="button"
                onClick={() => {
                  setScope('international');
                  const first = NETWORK_CORRIDORS.find((c) => c.scope === 'international');
                  if (first) setSelectedCorridorId(first.id);
                }}
                aria-pressed={scope === 'international'}
                className={`comovia-link-light inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] ${
                  scope === 'international' ? 'text-[#E2C799]' : 'text-[#DCD7CE]'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.scopeInternational}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope('domestic');
                  const first = NETWORK_CORRIDORS.find((c) => c.scope === 'domestic');
                  if (first) setSelectedCorridorId(first.id);
                }}
                aria-pressed={scope === 'domestic'}
                className={`comovia-link-light inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] ${
                  scope === 'domestic' ? 'text-[#E2C799]' : 'text-[#DCD7CE]'
                }`}
              >
                <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.scopeDomestic}</span>
              </button>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Lightweight Editorial Corridor Detail (3D Earth globe removed) */}
          <div className="lg:col-span-5">
            {selected && (
              <div className="comovia-cinema-surface rounded-sm p-7 space-y-5">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.1em] text-[#E2C799]">
                  <span>{copy.originNodeLabel}</span>
                  <span>{corridors.length} Corridors</span>
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono text-2xl font-semibold text-[#F8F4EF]">
                  <span className="text-[#E2C799]">{selected.originCode}</span>
                  <ArrowRight className="h-5 w-5 text-[#E2C799]/80" aria-hidden="true" />
                  <span>{selected.destCode}</span>
                </div>

                <div>
                  <p className="font-display text-3xl font-semibold leading-tight text-[#F8F4EF]">
                    {selected.originName} → {selected.destName}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#DCD7CE]">
                    {selected.cargoFocus}
                  </p>
                </div>

                <div className="border-t border-white/15 pt-4 flex items-center justify-between gap-4 text-xs">
                  <span className="text-[#DCD7CE]">Incoterms</span>
                  <span className="font-mono font-semibold text-[#E2C799]">
                    {selected.incoterms}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Clickable Corridor List */}
          <div className="lg:col-span-7 space-y-3">
            {corridors.map((c) => {
              const active = c.id === selectedCorridorId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCorridorId(c.id)}
                  className={`comovia-cinema-surface w-full rounded-sm p-5 text-left transition-colors ${
                    active ? 'ring-1 ring-[#E2C799]/55 bg-[#242126]/65' : 'hover:bg-[#242126]/55'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-semibold text-[#E2C799]">{c.originCode}</span>
                      <span className="text-[#DCD7CE]/70">→</span>
                      <span className="font-semibold text-[#F8F4EF]">{c.destCode}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#DCD7CE]">{c.incoterms}</span>
                  </div>
                  <p className="mt-2 font-display text-xl font-semibold text-[#F8F4EF]">
                    {c.originName} → {c.destName}
                  </p>
                  <p className="mt-1 text-xs text-[#DCD7CE]">{c.cargoFocus}</p>
                </button>
              );
            })}
            <p className="comovia-cinema-text pt-2 text-[11px] leading-relaxed text-[#D6D1C7]">
              {copy.disclaimer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
