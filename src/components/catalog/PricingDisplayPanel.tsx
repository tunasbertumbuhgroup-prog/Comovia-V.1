import React from 'react';
import { CalendarClock, CheckCircle2, Info, Lock, ShieldCheck } from 'lucide-react';
import type { MoqPolicy, ResolvedPriceDisplay, TaxFreightStatus } from '../../types/pricingCommerce';
import { formatMoneyIso } from '../../utils/flexiblePricingEngine';

interface PricingDisplayPanelProps {
  resolved: ResolvedPriceDisplay;
  moq: MoqPolicy;
  isDemo?: boolean;
  compact?: boolean;
  locale?: 'id-ID' | 'en-US';
  onRequestSignInOrDemoAccount?: () => void;
}

const MODE_LABELS: Record<
  ResolvedPriceDisplay['mode'],
  { id: string; en: string; badgeClass: string }
> = {
  PUBLIC_FIXED: {
    id: 'Harga Pasti',
    en: 'Fixed Price',
    badgeClass:
      'border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  STARTING_FROM: {
    id: 'Mulai Dari',
    en: 'Starting From',
    badgeClass: 'border-sky-600/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  INDICATIVE_RANGE: {
    id: 'Harga Indikatif',
    en: 'Indicative Range',
    badgeClass: 'border-amber-600/30 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  REQUEST_QUOTE: {
    id: 'Request a Quote',
    en: 'Request a Quote',
    badgeClass:
      'border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]',
  },
  ACCOUNT_PRICE: {
    id: 'Harga Khusus Akun',
    en: 'Account Price',
    badgeClass: 'border-violet-600/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
};

function formatShortDate(iso: string | null, locale: 'id-ID' | 'en-US'): string | null {
  if (!iso) return null;
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return null;
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(parsed));
}

function getTaxFreightLabel(
  status: TaxFreightStatus,
  kind: 'tax' | 'freight',
  isId: boolean
): string {
  if (kind === 'tax') {
    switch (status) {
      case 'INCLUDED':
        return isId ? 'Pajak termasuk' : 'Tax included';
      case 'EXCLUDED':
        return isId ? 'Belum termasuk PPN' : 'Tax excluded';
      case 'NOT_APPLICABLE':
        return isId ? 'Ekspor / non-PPN lokal' : 'Export / exempt';
      default:
        return isId ? 'Pajak dikonfirmasi' : 'Tax confirmed at quote';
    }
  }
  switch (status) {
    case 'INCLUDED':
      return isId ? 'Ongkir termasuk' : 'Freight included';
    case 'EXCLUDED':
      return isId ? 'Belum termasuk ongkir' : 'Freight excluded';
    case 'NOT_APPLICABLE':
      return isId ? 'Pengaturan logistik terpisah' : 'Separate logistics term';
    default:
      return isId ? 'Ongkir dikonfirmasi saat checkout/RFQ' : 'Freight confirmed at checkout/RFQ';
  }
}

export const PricingDisplayPanel: React.FC<PricingDisplayPanelProps> = ({
  resolved,
  moq,
  isDemo = false,
  compact = false,
  locale = 'id-ID',
  onRequestSignInOrDemoAccount,
}) => {
  const isId = locale === 'id-ID';
  const modeMeta = MODE_LABELS[resolved.mode];
  const validUntilText = formatShortDate(resolved.validUntil, locale);
  const verifiedAtText = formatShortDate(resolved.lastVerifiedAt, locale);

  return (
    <div
      data-testid={`pricing-panel-${resolved.productId}-${resolved.variantId}`}
      className={`rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/70 ${
        compact ? 'p-3.5' : 'p-4'
      } text-[var(--text-primary)]`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${modeMeta.badgeClass}`}
          >
            {isId ? modeMeta.id : modeMeta.en}
          </span>
          {isDemo && (
            <span className="inline-flex items-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[var(--text-secondary)]">
              DEMO
            </span>
          )}
          {resolved.directPurchaseEligible && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Direct</span>
            </span>
          )}
        </div>
        <span className="text-[11px] font-mono font-medium text-[var(--text-secondary)] tabular-nums">
          MOQ: {moq.minimumQuantity.toLocaleString(locale)} {moq.unitOfMeasure}
        </span>
      </div>

      {/* Primary Headline */}
      <div className="mt-2.5">
        {resolved.numericLocked ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{isId ? resolved.headlineId : resolved.headlineEn}</span>
            </div>
            {onRequestSignInOrDemoAccount && (
              <button
                type="button"
                onClick={onRequestSignInOrDemoAccount}
                className="rounded-sm bg-[var(--accent-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors"
              >
                {isId ? 'Aktifkan Akses Akun' : 'Sign in for Price'}
              </button>
            )}
          </div>
        ) : (
          <p
            className={`font-mono font-semibold tracking-tight tabular-nums ${
              compact ? 'text-base' : 'text-lg'
            } ${
              resolved.isExpiredOrInvalidFallback
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {isId ? resolved.headlineId : resolved.headlineEn}
          </p>
        )}

        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          {isId ? resolved.guidanceId : resolved.guidanceEn}
        </p>
      </div>

      {/* MOQ Multiple / Pack Detail */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)]">
        {moq.orderMultiple > 1 && (
          <span>
            {isId
              ? `Kelipatan: ${moq.orderMultiple} ${moq.unitOfMeasure}`
              : `Multiple: ${moq.orderMultiple} ${moq.unitOfMeasure}`}
          </span>
        )}
        {moq.packSize && moq.packSize > 1 && (
          <span>
            {isId ? `Kemasan: ${moq.packSize} ${moq.unitOfMeasure}` : `Pack: ${moq.packSize}`}
          </span>
        )}
        <span>{getTaxFreightLabel(resolved.taxStatus, 'tax', isId)}</span>
        <span>·</span>
        <span>{getTaxFreightLabel(resolved.freightStatus, 'freight', isId)}</span>
      </div>

      {/* Indicative / Expired Safeguard Notices */}
      {resolved.isNonBindingIndicative && (
        <div className="mt-2.5 flex items-start gap-2 rounded-sm border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-900 dark:text-amber-200">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isId
              ? 'Harga indikatif non-mengikat untuk perencanaan. Nilai final dikonfirmasi melalui quotation resmi.'
              : 'Non-binding planning estimate. Final price is confirmed via formal quotation.'}
          </span>
        </div>
      )}

      {resolved.isExpiredOrInvalidFallback && (
        <div className="mt-2.5 flex items-start gap-2 rounded-sm border border-amber-500/35 bg-amber-500/10 p-2 text-[11px] text-amber-900 dark:text-amber-200">
          <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isId
              ? 'Penawaran publik sebelumnya telah berakhir atau perlu pembaruan. Ajukan RFQ untuk harga terbaru.'
              : 'Prior public pricing window has expired or needs verification. Request an updated quote.'}
          </span>
        </div>
      )}

      {/* Full PDP Additions: Validity Window + Approved Volume Tiers */}
      {!compact && (
        <div className="mt-3 space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{isId ? resolved.validityContextId : resolved.validityContextEn}</span>
            </span>
            {(validUntilText || verifiedAtText) && (
              <span className="font-mono">
                {validUntilText
                  ? isId
                    ? `Berlaku s/d ${validUntilText}`
                    : `Valid until ${validUntilText}`
                  : isId
                    ? `Diverifikasi ${verifiedAtText}`
                    : `Verified ${verifiedAtText}`}
              </span>
            )}
          </div>

          {resolved.approvedVolumeTiers.length > 0 && (
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
              <p className="mb-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
                {isId ? 'Tingkatan Volume Disetujui' : 'Approved Volume Tiers'}
              </p>
              <div className="space-y-1">
                {resolved.approvedVolumeTiers.map((tier) => (
                  <div
                    key={tier.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="font-mono text-[var(--text-secondary)]">
                      {isId ? 'Mulai dari' : 'From'} {tier.minQty.toLocaleString(locale)}{' '}
                      {tier.unitOfMeasure}
                      {tier.maxQty ? ` – ${tier.maxQty.toLocaleString(locale)}` : '+'}
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {tier.unitAmount !== null
                        ? `${formatMoneyIso(tier.unitAmount, tier.currency, locale)} / ${tier.unitOfMeasure}`
                        : isId
                          ? 'Hubungi kami / RFQ'
                          : 'Request a Quote'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
