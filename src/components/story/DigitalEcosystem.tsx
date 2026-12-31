import React from 'react';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface DigitalEcosystemProps {
  copy: StoryLocalePack['ch09'];
  onOpenPortal: () => void;
  onOpenWorkspace: () => void;
}

export const DigitalEcosystem: React.FC<DigitalEcosystemProps> = ({
  copy,
  onOpenPortal,
  onOpenWorkspace,
}) => {
  return (
    <section
      id="ch-09"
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

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Public Corporate Discovery Tier */}
          <div className="comovia-cinema-surface flex flex-col justify-between rounded-sm p-7 sm:p-8">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E2C799]">
                TIER 01 · PUBLIC DISCOVERY
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#F8F4EF]">
                {copy.publicTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#DCD7CE]">
                {copy.publicSubtitle}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-[#F8F4EF]/90">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E2C799]" aria-hidden="true" />
                  <span>Multi-language global brand storytelling across 12 anchor trade languages</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E2C799]" aria-hidden="true" />
                  <span>Catalog specs, quality tolerances, and offline-resilient IndexedDB RFQ drafts</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E2C799]" aria-hidden="true" />
                  <span>Authenticated buyer &amp; supplier portal tracking (/portal)</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={onOpenPortal}
                className="comovia-link-light text-xs font-semibold uppercase tracking-[0.08em] text-[#E2C799]"
              >
                <span>{copy.portalCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Private Operational Workspace Tier */}
          <div className="comovia-cinema-surface flex flex-col justify-between rounded-sm p-7 sm:p-8">
            <div>
              <div className="flex items-center gap-2 text-[#E2C799]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
                  TIER 02 · RESTRICTED WORKSPACE
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#F8F4EF]">
                {copy.privateTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#DCD7CE]">
                {copy.privateSubtitle}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-[#F8F4EF]/90">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E2C799]" aria-hidden="true" />
                  <span>Deterministic landed cost &amp; EXW/FOB/CIF margin engine</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E2C799]" aria-hidden="true" />
                  <span>Zero-SQL cloud notes, spreadsheet adapters, and Drive export archive</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E2C799]" aria-hidden="true" />
                  <span>Mandatory executive human sign-off for quotations and HS compliance</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="comovia-link-light text-xs font-semibold uppercase tracking-[0.08em] text-[#F8F4EF]"
              >
                <span>{copy.workspaceCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="comovia-cinema-text mt-8 flex items-start gap-2.5 text-xs text-[#D6D1C7]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E2C799]" aria-hidden="true" />
          <span>{copy.securityNote}</span>
        </div>
      </div>
    </section>
  );
};
