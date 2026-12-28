import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EDITORIAL_IMAGES, QUALITY_STANDARDS_LIST } from '../data/editorialStoryData';
import type { CommoditySpec } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import { useRouteSeo } from '../utils/seoMeta';
import { CommodityImage } from '../components/CommodityImage';
import { ScrollReveal } from '../components/MotionPrimitives';

interface QualityPageProps {
  commodities: CommoditySpec[];
}

export const QualityPage: React.FC<QualityPageProps> = ({ commodities }) => {
  const { activeLanguage } = useLanguage();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  useRouteSeo(
    `${story.pages.qualityTitle} — COMOVIA®`,
    story.pages.qualityLead,
    '/quality'
  );

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E]">
      <section className="border-b border-[#E5E2DC] bg-[#F4F2ED]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
              {story.pages.qualityEyebrow}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
              {story.pages.qualityTitle}
            </h1>
            <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
              {story.pages.qualityLead}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
              <CommodityImage
                src={EDITORIAL_IMAGES.qualityLab}
                alt="Laboratory cupping bowls, brass testing sieves, calibrated moisture scale, and retained export samples"
                title="COMOVIA Grading & Inspection Lab"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="font-display text-3xl font-semibold text-[#1C1C1E]">
            Governance &amp; Certification Transparency
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {QUALITY_STANDARDS_LIST.map((std) => (
              <div
                key={std.code}
                className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#5A5A60]">{std.code}</span>
                    <span
                      className={`font-semibold ${
                        std.verificationStatus === 'Verified Process'
                          ? 'text-[#1C1C1E]'
                          : 'text-[#6B1D2F]'
                      }`}
                    >
                      {std.verificationStatus}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-2xl font-semibold text-[#1C1C1E]">
                    {std.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A5A60]">{std.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal className="mt-16">
          <h2 className="font-display text-3xl font-semibold text-[#1C1C1E]">
            Reference Commodity Specifications
          </h2>
          <div className="clean-scroll mt-6 overflow-x-auto rounded-sm border border-[#E5E2DC] bg-white">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E2DC] bg-[#F4F2ED] text-[#5A5A60]">
                  <th className="px-4 py-3 font-semibold">Commodity</th>
                  <th className="px-4 py-3 font-semibold">HS Reference</th>
                  <th className="px-4 py-3 font-semibold">Key Metric</th>
                  <th className="px-4 py-3 font-semibold">Documentation Readiness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC]">
                {commodities.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-4 py-3.5 font-semibold text-[#1C1C1E]">{c.name}</td>
                    <td className="px-4 py-3.5 font-mono text-[#5A5A60]">
                      {c.hsCodeReference.split('/')[0].trim()}
                    </td>
                    <td className="px-4 py-3.5 text-[#5A5A60]">
                      {c.specs[0]?.label}: {c.specs[0]?.value}
                    </td>
                    <td className="px-4 py-3.5 text-[#5A5A60]">
                      {c.certifications.join(' · ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-3 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
            >
              <span>Request Pre-Shipment Sample &amp; COA</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
