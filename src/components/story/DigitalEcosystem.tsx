import React from 'react';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { ScrollReveal } from '../MotionPrimitives';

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
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#F4F2ED] text-[#1C1C1E] md:scroll-mt-[72px]"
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

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Public Corporate Discovery Tier */}
          <div className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-7 sm:p-8">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B1D2F]">
                TIER 01 · PUBLIC DISCOVERY
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#1C1C1E]">
                {copy.publicTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A5A60]">
                {copy.publicSubtitle}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-[#E5E2DC] pt-5 text-xs text-[#1C1C1E]">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#6B1D2F]" aria-hidden="true" />
                  <span>Multi-language global brand storytelling across 12 anchor trade languages</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#6B1D2F]" aria-hidden="true" />
                  <span>Catalog specs, quality tolerances, and offline-resilient IndexedDB RFQ drafts</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#6B1D2F]" aria-hidden="true" />
                  <span>Authenticated buyer &amp; supplier portal tracking (/portal)</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-[#E5E2DC] pt-5">
              <button
                type="button"
                onClick={onOpenPortal}
                className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
              >
                <span>{copy.portalCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Private Operational Workspace Tier */}
          <div className="flex flex-col justify-between rounded-sm border border-[#1E293B] bg-[#0B1220] p-7 sm:p-8 text-[#FAF9F6]">
            <div>
              <div className="flex items-center gap-2 text-[#DAC088]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em]">
                  TIER 02 · RESTRICTED WORKSPACE
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#FAF9F6]">
                {copy.privateTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                {copy.privateSubtitle}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-[#1E293B] pt-5 text-xs text-[#E2E8F0]">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#C5A25D]" aria-hidden="true" />
                  <span>Deterministic landed cost &amp; EXW/FOB/CIF margin engine</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#C5A25D]" aria-hidden="true" />
                  <span>Zero-SQL cloud notes, spreadsheet adapters, and Drive export archive</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#C5A25D]" aria-hidden="true" />
                  <span>Mandatory executive human sign-off for quotations and HS compliance</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-[#1E293B] pt-5">
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="inline-flex items-center gap-2 rounded-sm border border-[#C5A25D]/60 bg-[#111C2F] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:border-[#C5A25D] hover:bg-[#18263F] transition-colors"
              >
                <span>{copy.workspaceCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-sm border border-[#E5E2DC] bg-white px-4 py-3 text-xs text-[#5A5A60]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" aria-hidden="true" />
          <span>{copy.securityNote}</span>
        </div>
      </div>
    </section>
  );
};
