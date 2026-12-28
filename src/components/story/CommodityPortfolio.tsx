import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import type { CommoditySpec, PublishedCatalogItem } from '../../types/domain';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { formatMoney, getStockCopy } from '../../utils/catalogPricing';
import { CommodityImage } from '../CommodityImage';
import { ScrollReveal } from '../MotionPrimitives';
import type { OrderModalTarget } from '../OrderModal';

interface CommodityPortfolioProps {
  copy: StoryLocalePack['ch05'];
  commodities: CommoditySpec[];
  catalogItems: PublishedCatalogItem[];
  onInspectCommodity: (commodity: CommoditySpec) => void;
  onOpenOrderModal: (target: OrderModalTarget) => void;
}

export const CommodityPortfolio: React.FC<CommodityPortfolioProps> = ({
  copy,
  commodities,
  catalogItems,
  onInspectCommodity,
  onOpenOrderModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'commodities' | 'fmcg' | 'tech'>('all');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();

  const filteredCommodities = useMemo(() => {
    if (filter !== 'all' && filter !== 'commodities') return [];
    if (!q) return commodities;
    return commodities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.origin.toLowerCase().includes(q) ||
        c.hsCodeReference.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
    );
  }, [commodities, filter, q]);

  const filteredCatalog = useMemo(() => {
    const published = catalogItems.filter((item) => item.publishedToPublic);
    const byDiv =
      filter === 'all'
        ? published
        : filter === 'fmcg'
        ? published.filter((i) => i.division === 'fmcg')
        : filter === 'tech'
        ? published.filter((i) => i.division === 'tech' || i.division === 'future')
        : [];
    if (!q) return byDiv;
    return byDiv.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.categoryLabel.toLowerCase().includes(q) ||
        i.summary.toLowerCase().includes(q)
    );
  }, [catalogItems, filter, q]);

  const hasResults = filteredCommodities.length > 0 || filteredCatalog.length > 0;

  return (
    <section
      id="ch-05"
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#FAF9F6] text-[#1C1C1E] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 border-b border-[#E5E2DC] pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#6B1D2F]">
                {copy.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-[1.1] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
                {copy.title}
              </h2>
              <p className="prose-measure mt-3 text-[15px] leading-[1.65] text-[#5A5A60]">
                {copy.lead}
              </p>
            </div>
            <Link
              to="/commodities"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F] hover:text-[#521422] whitespace-nowrap shrink-0"
            >
              <span>{copy.openCatalogPage}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>

        {/* Search & Scalable Filter Controls */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Portfolio filter">
            {(
              [
                { id: 'all', label: copy.filterAll },
                { id: 'commodities', label: copy.filterCommodities },
                { id: 'fmcg', label: copy.filterFmcg },
                { id: 'tech', label: copy.filterTech },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                      : 'border border-[#E5E2DC] bg-white text-[#5A5A60] hover:border-[#6B1D2F]/50 hover:text-[#1C1C1E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5A5A60]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="w-full rounded-sm border border-[#E5E2DC] bg-white py-2 pl-9 pr-3 text-xs text-[#1C1C1E] placeholder:text-[#5A5A60] focus:border-[#6B1D2F] focus:outline-none"
            />
          </div>
        </div>

        {/* Commodity Cards */}
        {!hasResults ? (
          <div className="mt-10 rounded-sm border border-[#E5E2DC] bg-white p-10 text-center text-sm text-[#5A5A60]">
            {copy.emptySearch}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredCommodities.map((c) => (
              <article
                key={c.id}
                className="group flex flex-col overflow-hidden rounded-sm border border-[#E5E2DC] bg-white transition-colors hover:border-[#6B1D2F]/50"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F4F2ED]">
                  <CommodityImage
                    src={c.imageUrl}
                    alt={c.name}
                    title={c.shortName}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-[11px] font-mono text-[#5A5A60]">
                      HS {c.hsCodeReference.split('/')[0].trim()} · MOQ {c.moqMt} MT
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#1C1C1E]">
                      {c.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6B1D2F]">{c.origin}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#5A5A60]">{c.summary}</p>
                    <p className="mt-3 text-[11px] text-[#5A5A60]">
                      {c.specs.slice(0, 2).map((s) => `${s.label}: ${s.value}`).join(' · ')}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DC] pt-4">
                    <button
                      type="button"
                      onClick={() => onInspectCommodity(c)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1E] hover:text-[#6B1D2F]"
                    >
                      <span>{copy.viewSpecs}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenOrderModal({
                            productId: c.id,
                            productName: c.name,
                            division: 'commodities',
                            unit: 'MT',
                            publicPrice: null,
                            currency: 'USD',
                            stockStatus: 'in_stock',
                          })
                        }
                        className="rounded-sm bg-[#6B1D2F] px-3 py-1.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422]"
                      >
                        {copy.orderNow}
                      </button>
                      <Link
                        to={`/contact?commodity=${c.id}`}
                        className="text-xs font-medium text-[#6B1D2F] underline underline-offset-4"
                      >
                        {copy.requestQuote}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}

            {filteredCatalog.slice(0, filter === 'all' ? 3 : 9).map((item) => {
              const sc = getStockCopy(item.stockStatus);
              return (
                <article
                  key={item.recordId}
                  className="flex flex-col overflow-hidden rounded-sm border border-[#E5E2DC] bg-white transition-colors hover:border-[#6B1D2F]/50"
                >
                  {item.imageUrl ? (
                    <div className="aspect-[4/3] overflow-hidden bg-[#F4F2ED]">
                      <CommodityImage
                        src={item.imageUrl}
                        alt={item.name}
                        title={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-[#F4F2ED] p-6 text-center text-xs text-[#5A5A60]">
                      <span>{item.categoryLabel}</span>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-[11px] font-medium text-[#6B1D2F]">{item.categoryLabel}</p>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1C1C1E]">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">{item.summary}</p>
                    </div>
                    <div className="mt-5 border-t border-[#E5E2DC] pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-sm font-semibold text-[#1C1C1E] tabular-nums">
                          {item.publicPrice > 0
                            ? `${formatMoney(item.publicPrice, item.currency)} / ${item.unit}`
                            : item.moqLabel}
                        </span>
                        <span className="text-[11px] text-[#5A5A60]">{sc.labelEn}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenOrderModal({
                            productId: item.recordId,
                            productName: item.name,
                            division: item.division,
                            unit: item.unit,
                            publicPrice: item.publicPrice > 0 ? item.publicPrice : null,
                            currency: item.currency,
                            stockStatus: item.stockStatus,
                          })
                        }
                        className="mt-3 w-full rounded-sm bg-[#1C1C1E] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#6B1D2F] transition-colors"
                      >
                        {copy.orderNow}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
