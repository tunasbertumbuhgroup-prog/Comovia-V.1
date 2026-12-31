import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import type { CommoditySpec, PublishedCatalogItem } from '../../types/domain';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { formatMoney, getStockCopy } from '../../utils/catalogPricing';
import { CommodityImage } from '../CommodityImage';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';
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
      className="scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 md:flex-row md:items-end comovia-cinema-text">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E2C799]">
                {copy.eyebrow}
              </p>
              <StaggeredTextReveal
                as="h2"
                text={copy.title}
                className="mt-3 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-[1.08] tracking-tight text-[#F8F4EF] [text-wrap:balance]"
              />
              <p className="prose-measure mt-3 text-[15px] leading-[1.7] text-[#DCD7CE]">
                {copy.lead}
              </p>
            </div>
            <Link
              to="/commodities"
              className="comovia-link-light inline-flex items-center gap-1.5 py-1 text-xs font-semibold tracking-[0.08em] uppercase text-[#E2C799] hover:text-[#F8F4EF] whitespace-nowrap shrink-0"
            >
              <span>{copy.openCatalogPage}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>

        {/* Borderless Filter Links & Subtle Search */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2 comovia-cinema-text" role="tablist" aria-label="Portfolio filter">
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
                  className={`comovia-link-light py-1 text-xs font-semibold tracking-[0.08em] uppercase transition-colors whitespace-nowrap ${
                    active ? 'text-[#E2C799]' : 'text-[#D6D1C7]/80 hover:text-[#F8F4EF]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#E2C799]/80"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="comovia-keep-static w-full border-0 border-b border-white/25 bg-transparent py-2 pl-6 pr-2 text-xs text-[#F8F4EF] placeholder:text-[#D6D1C7]/60 focus:border-[#E2C799] focus:outline-none"
            />
          </div>
        </div>

        {/* Commodity Cards — Translucent Cinema Surface, Zero Harsh Borders */}
        {!hasResults ? (
          <div className="comovia-cinema-surface mt-10 rounded-sm p-10 text-center text-sm text-[#DCD7CE]">
            {copy.emptySearch}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredCommodities.map((c) => (
              <article
                key={c.id}
                className="comovia-cinema-surface group flex flex-col overflow-hidden rounded-sm transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#111318]">
                  <CommodityImage
                    src={c.imageUrl}
                    alt={c.name}
                    title={c.shortName}
                    className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-[11px] font-mono text-[#D6D1C7]">
                      HS {c.hsCodeReference.split('/')[0].trim()} · MOQ {c.moqMt} MT
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#F8F4EF]">
                      {c.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#E2C799]">{c.origin}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#DCD7CE]">{c.summary}</p>
                    <p className="mt-3 text-[11px] text-[#C6C0B6]">
                      {c.specs.slice(0, 2).map((s) => `${s.label}: ${s.value}`).join(' · ')}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                    <button
                      type="button"
                      onClick={() => onInspectCommodity(c)}
                      className="comovia-link-light inline-flex items-center gap-1.5 py-0.5 text-xs font-semibold text-[#F8F4EF] hover:text-[#E2C799]"
                    >
                      <span>{copy.viewSpecs}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <div className="flex items-center gap-4">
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
                        className="comovia-link-light py-0.5 text-xs font-semibold text-[#E2C799] hover:text-[#F8F4EF]"
                      >
                        {copy.orderNow}
                      </button>
                      <Link
                        to={`/contact?commodity=${c.id}`}
                        className="comovia-link-light py-0.5 text-xs font-medium text-[#D6D1C7] hover:text-[#F8F4EF]"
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
                  className="comovia-cinema-surface flex flex-col overflow-hidden rounded-sm transition-transform duration-300 hover:-translate-y-0.5"
                >
                  {item.imageUrl ? (
                    <div className="aspect-[4/3] overflow-hidden bg-[#111318]">
                      <CommodityImage
                        src={item.imageUrl}
                        alt={item.name}
                        title={item.name}
                        className="h-full w-full object-cover opacity-90"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-white/[0.04] p-6 text-center text-xs text-[#D6D1C7]">
                      <span>{item.categoryLabel}</span>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-[11px] font-medium text-[#E2C799]">{item.categoryLabel}</p>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F8F4EF]">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#DCD7CE]">{item.summary}</p>
                    </div>
                    <div className="mt-5 border-t border-white/15 pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-sm font-semibold text-[#F8F4EF] tabular-nums">
                          {item.publicPrice > 0
                            ? `${formatMoney(item.publicPrice, item.currency)} / ${item.unit}`
                            : item.moqLabel}
                        </span>
                        <span className="text-[11px] text-[#D6D1C7]">{sc.labelEn}</span>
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
                        className="comovia-link-light mt-3 inline-flex items-center gap-1.5 py-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#E2C799] hover:text-[#F8F4EF]"
                      >
                        <span>{copy.orderNow}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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

