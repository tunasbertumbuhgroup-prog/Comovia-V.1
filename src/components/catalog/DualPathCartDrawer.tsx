import React, { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CartLineItem,
  DualPathCartState,
  MarketCode,
  PublicCatalogProduct,
} from '../../types/pricingCommerce';
import { summarizeDualPathCart } from '../../utils/dualPathCart';
import { formatMoneyIso } from '../../utils/flexiblePricingEngine';

interface DualPathCartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: DualPathCartState;
  products: PublicCatalogProduct[];
  market: MarketCode;
  locale?: 'id-ID' | 'en-US';
  onUpdateQuantity: (lineId: string, nextQuantity: number) => void;
  onRemoveLine: (lineId: string) => void;
  onMoveToRfqException: (line: CartLineItem) => void;
  onConfirmPriceChanges: () => void;
  onProceedToDirectCheckout: () => void;
  onProceedToMultiLineRfq: () => void;
}

export const DualPathCartDrawer: React.FC<DualPathCartDrawerProps> = ({
  open,
  onClose,
  cart,
  market,
  locale = 'id-ID',
  onUpdateQuantity,
  onRemoveLine,
  onMoveToRfqException,
  onConfirmPriceChanges,
  onProceedToDirectCheckout,
  onProceedToMultiLineRfq,
}) => {
  const isId = locale === 'id-ID';
  const summary = summarizeDualPathCart(cart);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const hasShiftedNotice = cart.rfqLines.some((l) => l.shiftedFromDirectToRfq);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#070C16]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isId ? 'Keranjang Terpadu Dua Jalur' : 'Dual-Path Cart'}
      data-testid="dual-path-cart-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="comovia-ambient-modal flex h-full w-full max-w-2xl flex-col overflow-hidden rounded-none sm:rounded-l-sm text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-5 py-4 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                {isId ? 'Keranjang Terpadu (2 Jalur)' : 'Unified Dual-Path Cart'}
              </h2>
              <span className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                DEMO
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {isId
                ? 'Jalur Pembelian Langsung dan Jalur RFQ selalu dipisahkan agar tidak terjadi tagihan salah.'
                : 'Direct Purchase and RFQ Quote lanes remain strictly isolated.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? 'Tutup keranjang' : 'Close cart'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {summary.hasUnconfirmedPriceChanges && (
            <div
              data-testid="cart-price-shift-banner"
              className="rounded-sm border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-950 dark:text-amber-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="flex-1 space-y-2">
                  <p className="font-semibold">
                    {isId
                      ? 'Perubahan harga katalog terdeteksi sejak item ditambahkan.'
                      : 'Catalog pricing changed since items were added.'}
                  </p>
                  <p className="text-[11px]">
                    {isId
                      ? 'Tinjau harga lama vs harga terbaru di bawah, lalu konfirmasi sebelum melanjutkan ke Checkout Langsung.'
                      : 'Review the old vs current unit prices below and confirm before proceeding to checkout.'}
                  </p>
                  <button
                    type="button"
                    data-testid="confirm-cart-price-changes-btn"
                    onClick={onConfirmPriceChanges}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-primary)] px-3 py-1.5 text-[11px] font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isId ? 'Konfirmasi Harga Terbaru' : 'Confirm Updated Pricing'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {hasShiftedNotice && (
            <div className="rounded-sm border border-sky-500/35 bg-sky-500/10 p-3 text-xs text-sky-900 dark:text-sky-200">
              {isId
                ? 'Sebagian produk berpindah ke jalur RFQ karena harga publik kedaluwarsa atau berganti menjadi permintaan penawaran. Tidak ada penagihan otomatis.'
                : 'Some items moved to the RFQ lane because public pricing expired or shifted to quote-led. No silent charges applied.'}
            </div>
          )}

          {summary.totalItems === 0 ? (
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-8 text-center">
              <ShoppingBag
                className="mx-auto h-8 w-8 text-[var(--text-secondary)] opacity-60"
                aria-hidden="true"
              />
              <p className="mt-3 font-display text-lg font-semibold text-[var(--text-primary)]">
                {isId ? 'Keranjang Anda masih kosong' : 'Your Dual-Path Cart is empty'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {isId
                  ? 'Tambahkan produk Pembelian Langsung atau item Permintaan Penawaran (RFQ) dari katalog.'
                  : 'Add Direct Purchase offers or Request-for-Quote products from the catalog.'}
              </p>
            </div>
          ) : (
            <>
              {/* JALUR 1: DIRECT PURCHASE */}
              <section
                data-testid="cart-lane-direct"
                className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      {isId ? 'Jalur 1 · Direct Purchase' : 'Lane 1 · Direct Purchase'}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {isId ? 'Pembelian Langsung' : 'Direct Purchase Items'} ({cart.directLines.length})
                    </h3>
                  </div>
                  <div className="text-right">
                    {summary.directSubtotals.length > 0 ? (
                      summary.directSubtotals.map((sub) => (
                        <p
                          key={sub.currency}
                          className="font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums"
                        >
                          {formatMoneyIso(sub.amount, sub.currency, locale)}
                        </p>
                      ))
                    ) : (
                      <p className="text-xs text-[var(--text-secondary)]">
                        {isId ? 'Belum ada item Direct' : 'No Direct items'}
                      </p>
                    )}
                    <p className="text-[10px] text-[var(--text-secondary)]">
                      {isId ? 'Pajak & ongkir dikonfirmasi di checkout' : 'Tax & freight confirmed at checkout'}
                    </p>
                  </div>
                </div>

                {cart.directLines.length === 0 ? (
                  <p className="py-4 text-xs text-[var(--text-secondary)]">
                    {isId
                      ? 'Belum ada produk memenuhi syarat pembelian langsung di jalur ini.'
                      : 'No direct-eligible items in this lane yet.'}
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {cart.directLines.map((line) => {
                      const val = line.quantityValidation;
                      const stepAmount = line.orderMultiple > 1 ? line.orderMultiple : 1;
                      return (
                        <div
                          key={line.lineId}
                          data-testid={`cart-direct-line-${line.productId}-${line.variantId}`}
                          className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/60 p-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                {line.productName}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)]">
                                {line.variantLabel} · Grade: {line.grade} · {line.packaging}
                              </p>
                              <p className="mt-0.5 text-[11px] font-mono text-[var(--text-secondary)]">
                                MOQ: {line.moqQuantity} {line.unitOfMeasure}
                                {line.orderMultiple > 1 ? ` · Kelipatan ${line.orderMultiple}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveLine(line.lineId)}
                              aria-label={`Hapus ${line.productName}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Quantity Controls (NEVER auto-rounds user input) */}
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label="Kurangi jumlah"
                                onClick={() =>
                                  onUpdateQuantity(line.lineId, Math.max(1, line.quantity - stepAmount))
                                }
                                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                step={1}
                                aria-label={`Jumlah ${line.productName}`}
                                value={Number.isFinite(line.quantity) ? line.quantity : ''}
                                onChange={(e) => {
                                  const raw = Number(e.target.value);
                                  onUpdateQuantity(line.lineId, Number.isFinite(raw) ? raw : 0);
                                }}
                                className="h-8 w-20 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center font-mono text-xs text-[var(--text-primary)]"
                              />
                              <button
                                type="button"
                                aria-label="Tambah jumlah"
                                onClick={() => onUpdateQuantity(line.lineId, line.quantity + stepAmount)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                              <span className="text-xs text-[var(--text-secondary)]">
                                {line.unitOfMeasure}
                              </span>
                            </div>

                            <div className="text-right font-mono">
                              {line.priceChanged && line.snapshotUnitPrice !== null && (
                                <p className="text-[11px] text-amber-700 dark:text-amber-300 line-through">
                                  {formatMoneyIso(line.snapshotUnitPrice, line.currency, locale)}
                                </p>
                              )}
                              <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                                {line.currentUnitPrice !== null
                                  ? `${formatMoneyIso(line.currentUnitPrice, line.currency, locale)} / ${line.unitOfMeasure}`
                                  : 'Akan dikutip'}
                              </p>
                              <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                                {line.lineTotal !== null
                                  ? formatMoneyIso(line.lineTotal, line.currency, locale)
                                  : '—'}
                              </p>
                            </div>
                          </div>

                          {/* MOQ / Multiple Validation Feedback without Auto-Rounding */}
                          {!val.valid && (
                            <div className="mt-2.5 rounded-sm border border-rose-500/35 bg-rose-500/10 p-2.5 text-[11px] text-rose-800 dark:text-rose-200">
                              <p>{isId ? val.reasonId : val.reasonEn}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(line.lineId, val.nearestValidHigher)}
                                  className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                                >
                                  {isId
                                    ? `Pakai ${val.nearestValidHigher} ${line.unitOfMeasure}`
                                    : `Use ${val.nearestValidHigher} ${line.unitOfMeasure}`}
                                </button>
                                {val.canRequestException && (
                                  <button
                                    type="button"
                                    onClick={() => onMoveToRfqException(line)}
                                    className="rounded-sm bg-[var(--accent-primary)] px-2 py-1 font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)]"
                                  >
                                    {isId ? 'Ajukan pengecualian ke RFQ' : 'Move to RFQ Exception'}
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 flex justify-end border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    data-testid="proceed-direct-checkout-btn"
                    disabled={!summary.canProceedToDirectCheckout}
                    onClick={onProceedToDirectCheckout}
                    className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>{isId ? 'Lanjut ke Checkout Langsung' : 'Proceed to Direct Checkout'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </section>

              {/* JALUR 2: RFQ / QUOTE REQUEST */}
              <section
                data-testid="cart-lane-rfq"
                className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                      {isId ? 'Jalur 2 · RFQ / Permintaan Penawaran' : 'Lane 2 · Quote Request (RFQ)'}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {isId ? 'Permintaan Penawaran Multi-Baris' : 'Multi-Line Quote Items'} ({cart.rfqLines.length})
                    </h3>
                  </div>
                  <div className="text-right">
                    <p
                      data-testid="cart-rfq-subtotal-label"
                      className="font-mono text-sm font-semibold text-[var(--accent-primary)]"
                    >
                      {summary.rfqDisplayLabel}
                    </p>
                    <p className="text-[10px] text-[var(--text-secondary)]">
                      {cart.rfqLines.length} {isId ? 'baris item permintaan' : 'requested item(s)'} ·{' '}
                      {market === 'GLOBAL_EXPORT' ? 'Ekspor (USD)' : 'Domestik (IDR)'}
                    </p>
                  </div>
                </div>

                {cart.rfqLines.length === 0 ? (
                  <p className="py-4 text-xs text-[var(--text-secondary)]">
                    {isId
                      ? 'Belum ada item RFQ. Anda dapat menambahkan produk RFQ-only, indikatif, atau pengecualian MOQ.'
                      : 'No RFQ items yet. Add quote-led products or MOQ exception requests.'}
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {cart.rfqLines.map((line) => (
                      <div
                        key={line.lineId}
                        data-testid={`cart-rfq-line-${line.productId}-${line.variantId}`}
                        className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/60 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                {line.productName}
                              </p>
                              {line.isExceptionRequest && (
                                <span className="rounded-sm border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                                  {isId ? 'Pengecualian MOQ' : 'MOQ Exception'}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {line.variantLabel} · Grade: {line.grade} · {line.packaging}
                            </p>
                            {line.notes && (
                              <p className="mt-1 text-[11px] italic text-[var(--text-secondary)]">
                                “{line.notes}”
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveLine(line.lineId)}
                            aria-label={`Hapus RFQ ${line.productName}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              step={1}
                              aria-label={`Jumlah RFQ ${line.productName}`}
                              value={Number.isFinite(line.quantity) ? line.quantity : ''}
                              onChange={(e) => {
                                const raw = Number(e.target.value);
                                onUpdateQuantity(line.lineId, Number.isFinite(raw) ? raw : 1);
                              }}
                              className="h-8 w-24 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center font-mono text-xs text-[var(--text-primary)]"
                            />
                            <span className="text-xs text-[var(--text-secondary)]">
                              {line.unitOfMeasure}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                            Akan dikutip
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex justify-end border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    data-testid="proceed-multi-rfq-btn"
                    disabled={!summary.canProceedToRfq}
                    onClick={onProceedToMultiLineRfq}
                    className="inline-flex items-center gap-2 rounded-sm border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isId ? 'Kirim ke Formulir RFQ Multi-Baris' : 'Submit Multi-Line RFQ'}
                    </span>
                  </button>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
