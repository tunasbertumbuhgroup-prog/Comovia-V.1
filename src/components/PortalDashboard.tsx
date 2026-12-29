import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  MessageCircle,
  Phone,
  ShieldAlert,
  ShoppingBag,
  Upload,
} from 'lucide-react';
import type { OrderRecord, PortalUser, PublishedCatalogItem, RfqRecord } from '../types/domain';
import type {
  CustomerQuotationRecord,
  CustomerRfqRecord,
  DirectOrderRecord,
} from '../types/pricingCommerce';
import type { CustomerQuotationActionType } from '../utils/quotationLifecycle';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
  formatMoney,
} from '../utils/catalogPricing';
import { formatMoneyIso } from '../utils/flexiblePricingEngine';
import { ComoviaHeaderBrand } from './BrandMark';
import { ThemeQuickToggle } from './ThemeQuickToggle';
import { executeCustomerQuotationAction } from '../utils/quotationLifecycle';

interface Props {
  user: PortalUser;
  orders: OrderRecord[];
  rfqs: RfqRecord[];
  supplierItems: PublishedCatalogItem[];
  customerRfqs?: CustomerRfqRecord[];
  customerQuotations?: CustomerQuotationRecord[];
  directOrders?: DirectOrderRecord[];
  cartCount?: number;
  onBackToSite: () => void;
  onSignOut: () => void;
  onOpenInternalWorkspace: () => void;
  onQuotationAction?: (
    quotationId: string,
    revisionId: string,
    action: CustomerQuotationActionType,
    note?: string
  ) => void;
  onRequestFreshQuotation?: (expiredQuoId: string) => void;
  onOpenCartDrawer?: () => void;
}

export const PortalDashboard: React.FC<Props> = ({
  user,
  orders,
  rfqs,
  supplierItems,
  customerRfqs = [],
  customerQuotations = [],
  directOrders = [],
  cartCount = 0,
  onBackToSite,
  onSignOut,
  onOpenInternalWorkspace,
  onQuotationAction,
  onRequestFreshQuotation,
  onOpenCartDrawer,
}) => {
  const [searchParams] = useSearchParams();
  const requestedQuoParam = searchParams.get('quotation')?.trim() || '';
  const isCustomer = user.audience === 'customer';
  const [activeTab, setActiveTab] = useState<'overview' | 'quotations' | 'rfqs' | 'orders' | 'profile'>(
    requestedQuoParam ? 'quotations' : 'overview'
  );
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Strict S-01 ownership isolation: never expose foreign customer accounts
  const accessibleQuotations = customerQuotations.filter(
    (q) => q.customerAccountId === user.id
  );
  const accessibleRfqs = customerRfqs.filter(
    (r) => r.customerAccountId === user.id
  );
  const accessibleDirectOrders = directOrders.filter(
    (o) => o.customerAccountId === user.id
  );

  // If ?quotation=... targets a record not owned by this user, deny access generically without leaking existence
  const requestedQuoUnauthorized = Boolean(
    requestedQuoParam &&
      !accessibleQuotations.some(
        (q) => q.quotationId === requestedQuoParam || q.quotationNumber === requestedQuoParam
      )
  );

  const visibleQuotations =
    requestedQuoParam && !requestedQuoUnauthorized
      ? accessibleQuotations.filter(
          (q) => q.quotationId === requestedQuoParam || q.quotationNumber === requestedQuoParam
        )
      : accessibleQuotations;

  const myOrders = orders.filter(
    (o) =>
      o.email.toLowerCase() === user.email.toLowerCase() ||
      (user.phone && o.phone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
  );

  const myLegacyRfqs = rfqs.filter(
    (r) =>
      r.email.toLowerCase() === user.email.toLowerCase() ||
      (user.phone && r.phone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
  );

  const waAdmin = buildWhatsAppUrl(
    COMOVIA_ADMIN_WHATSAPP,
    `Halo Admin COMOVIA, saya ${user.name} (${user.companyName} · ${isCustomer ? 'Pelanggan' : 'Mitra Eksternal'}).`
  );
  const telAdmin = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);

  const handleActionClick = (
    quo: CustomerQuotationRecord,
    revId: string,
    action: CustomerQuotationActionType
  ) => {
    setActionMessage(null);
    setActionError(null);

    const res = executeCustomerQuotationAction({
      quotation: quo,
      requesterAccountId: user.id,
      revisionId: revId,
      action,
      note: action === 'ACCEPT' ? 'Diterima oleh pelanggan melalui Portal' : undefined,
    });

    if (!res.ok) {
      setActionError(res.errorId);
      return;
    }

    setActionMessage(res.messageId);
    if (onQuotationAction) {
      onQuotationAction(quo.quotationId, revId, action, res.messageId);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button type="button" onClick={onBackToSite} className="inline-flex items-center">
            <ComoviaHeaderBrand showSubtitle={false} />
          </button>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeQuickToggle scope="public" />
            {onOpenCartDrawer && isCustomer && (
              <button
                type="button"
                onClick={onOpenCartDrawer}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="font-mono tabular-nums">{cartCount}</span>
              </button>
            )}
            <span className="hidden md:inline text-xs text-[var(--text-secondary)]">
              {isCustomer ? 'Portal Pelanggan' : 'Portal Mitra'} ·{' '}
              <strong className="text-[var(--text-primary)]">{user.name}</strong>
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Katalog</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--bg-surface-warm)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <section className="comovia-ambient-modal flex flex-col justify-between gap-4 rounded-sm border p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)]">
              {isCustomer ? 'Akun Pelanggan (B2B / B2C)' : 'Akun Mitra Eksternal / Supplier'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--text-primary)]">
              Selamat datang, {user.name}
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {user.companyName} · {user.email} {user.phone ? `· ${user.phone}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {waAdmin && (
              <a
                href={waAdmin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WA ({COMOVIA_ADMIN_PHONE_DISPLAY})</span>
              </a>
            )}
            {telAdmin && (
              <a
                href={telAdmin}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
              >
                <Phone className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Call</span>
              </a>
            )}
          </div>
        </section>

        {!isCustomer ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Partner Hub & Pengajuan Katalog</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Untuk pendaftaran dokumen legalitas, penawaran privat, respons RFQ pemasok, dan manajemen produk secara lengkap, silakan buka COMOVIA Partner Hub.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href="/hub"
                  className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-solid)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]"
                >
                  <span>Buka Partner Hub (/hub)</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenInternalWorkspace}
                  className="inline-flex items-center gap-2 rounded-sm border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
                >
                  <span>Akses Tim Internal</span>
                </button>
              </div>
            </section>

            <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Ringkasan Katalog Terpublikasi ({supplierItems.filter((i) => i.publishedToPublic).length})
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Seluruh harga pemasok bersifat rahasia dan hanya produk yang lolos persetujuan internal yang tampil di katalog publik.
              </p>
              <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                {supplierItems.slice(0, 4).map((item) => (
                  <li key={item.recordId} className="flex items-center justify-between py-2.5 gap-2">
                    <span className="truncate font-medium text-[var(--text-primary)]">{item.name}</span>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--text-secondary)]">
                      {item.publishedToPublic ? 'Published' : 'Review'}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : (
          <>
            <div className="flex overflow-x-auto border-b border-[var(--border-subtle)] gap-6 text-xs font-semibold">
              {(
                [
                  ['overview', 'Overview', undefined],
                  ['quotations', 'Quotation Berversi', accessibleQuotations.length],
                  ['rfqs', 'RFQ Saya', accessibleRfqs.length + myLegacyRfqs.length],
                  ['orders', 'Pesanan & Keranjang', accessibleDirectOrders.length + myOrders.length],
                  ['profile', 'Profil Akun', undefined],
                ] as const
              ).map(([tabId, label, count]) => (
                <button
                  key={tabId}
                  type="button"
                  data-testid={`portal-tab-${tabId}`}
                  onClick={() => setActiveTab(tabId)}
                  className={`pb-3 border-b-2 whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                    activeTab === tabId
                      ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{label}</span>
                  {count !== undefined && (
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      ({count})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {actionMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-sm border border-emerald-600/35 bg-emerald-600/10 p-3 text-xs text-[var(--text-primary)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <p>{actionMessage}</p>
              </div>
            )}
            {actionError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-sm border border-rose-600/35 bg-rose-600/10 p-3 text-xs text-rose-700 dark:text-rose-300"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{actionError}</p>
              </div>
            )}

            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-1.5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                      Quotation Aktif
                    </p>
                    <p className="text-3xl font-display font-semibold tabular-nums text-[var(--text-primary)]">
                      {accessibleQuotations.filter((q) => q.status === 'QUOTATION_READY').length}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Menunggu persetujuan atau revisi berversi.
                    </p>
                  </div>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-1.5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                      RFQ Diproses
                    </p>
                    <p className="text-3xl font-display font-semibold tabular-nums text-[var(--text-primary)]">
                      {accessibleRfqs.filter(
                        (r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW'
                      ).length + myLegacyRfqs.length}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Permintaan penawaran multi-baris aktif.
                    </p>
                  </div>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-1.5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                      Pesanan Langsung
                    </p>
                    <p className="text-3xl font-display font-semibold tabular-nums text-[var(--text-primary)]">
                      {accessibleDirectOrders.length + myOrders.length}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Direct checkout & restock alert tercatat.
                    </p>
                  </div>
                </div>

                {onOpenCartDrawer && (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 text-xs">
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">
                        Keranjang Tersimpan (Direct & RFQ Terpisah)
                      </p>
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        {cartCount > 0
                          ? `Terdapat ${cartCount} baris komoditas siap ditinjau.`
                          : 'Belum ada item di keranjang saat ini.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenCartDrawer}
                      className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-solid)] px-4 py-2 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Buka Keranjang ({cartCount})</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'quotations' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Daftar Quotation Berversi & Riwayat Revisi
                  </h2>
                  {requestedQuoParam && (
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      Filter URL aktif
                    </span>
                  )}
                </div>

                {requestedQuoUnauthorized ? (
                  <div
                    role="alert"
                    data-testid="quotation-access-denied"
                    className="flex items-start gap-3 rounded-sm border border-rose-600/35 bg-rose-600/10 p-5 text-xs text-rose-700 dark:text-rose-300"
                  >
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="font-semibold">Akses ditolak.</p>
                      <p className="text-[var(--text-secondary)]">
                        Anda tidak memiliki hak untuk mengakses dokumen penawaran yang diminta.
                      </p>
                    </div>
                  </div>
                ) : visibleQuotations.length === 0 ? (
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-secondary)]">
                    Belum ada quotation yang terbit untuk akun ini.
                  </div>
                ) : (
                  visibleQuotations.map((quo) => {
                    const activeRev =
                      quo.revisions.find((r) => r.revisionId === quo.activeRevisionId) ??
                      quo.revisions[0];
                    const isExpired =
                      quo.status === 'QUOTATION_EXPIRED' || activeRev?.status === 'QUOTATION_EXPIRED';

                    return (
                      <div
                        key={quo.quotationId}
                        data-testid={`quotation-card-${quo.quotationId}`}
                        className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-display text-lg font-semibold">
                                {quo.quotationNumber}
                              </span>
                              <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                                {quo.status}
                              </span>
                              {quo.isDemo && (
                                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                                  DEMO
                                </span>
                              )}
                              {isExpired && (
                                <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                                  · Masa berlaku berakhir
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              Referensi RFQ: {quo.rfqReference} · Diterbitkan:{' '}
                              {activeRev?.issuedAt.slice(0, 10)} · Berlaku s/d:{' '}
                              {activeRev?.validUntil.slice(0, 10)}
                            </p>
                          </div>

                          <span className="font-mono text-sm font-semibold tabular-nums text-[var(--accent-primary)]">
                            {formatMoneyIso(activeRev?.subtotalAmount, activeRev?.currency ?? 'USD')}
                          </span>
                        </div>

                        <div className="space-y-3">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                            Riwayat Revisi Berversi ({quo.revisions.length} Versi)
                          </p>
                          <div className="space-y-2.5">
                            {quo.revisions.map((rev) => {
                              const isSuperseded = rev.status === 'SUPERSEDED';
                              const isActive = rev.revisionId === quo.activeRevisionId;

                              return (
                                <div
                                  key={rev.revisionId}
                                  className={`rounded-sm border p-4 text-xs space-y-3 transition-colors ${
                                    isActive
                                      ? 'border-[var(--accent-primary)]/50 bg-[var(--bg-surface-warm)]'
                                      : 'border-[var(--border-subtle)] opacity-80'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      <strong className="font-semibold text-[var(--text-primary)]">
                                        {rev.revisionCode}
                                      </strong>
                                      <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                                        {rev.status}
                                      </span>
                                      {isActive && (
                                        <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
                                          · Versi Aktif
                                        </span>
                                      )}
                                    </div>
                                    <span className="font-mono font-semibold tabular-nums">
                                      Subtotal: {formatMoneyIso(rev.subtotalAmount, rev.currency)}
                                    </span>
                                  </div>

                                  <ul className="divide-y divide-[var(--border-subtle)] text-[11px]">
                                    {rev.lines.map((l) => (
                                      <li
                                        key={l.lineId}
                                        className="py-2 flex flex-wrap items-center justify-between gap-2"
                                      >
                                        <span>
                                          {l.productName} ({l.variantLabel}) ·{' '}
                                          <strong className="tabular-nums">
                                            {l.quantity} {l.unitOfMeasure}
                                          </strong>
                                        </span>
                                        <span className="font-mono tabular-nums">
                                          {formatMoneyIso(l.unitPrice, l.currency)}/{l.unitOfMeasure}{' '}
                                          → {formatMoneyIso(l.lineSubtotal, l.currency)}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>

                                  <p className="text-[11px] text-[var(--text-secondary)]">
                                    Termin: {rev.paymentTerms} · Pengiriman: {rev.deliveryTerms} · Lead
                                    Time: {rev.estimatedLeadTime}
                                  </p>

                                  {isActive && !isSuperseded && (
                                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                                      <button
                                        type="button"
                                        data-testid={`quo-accept-${quo.quotationId}`}
                                        disabled={isExpired}
                                        onClick={() => handleActionClick(quo, rev.revisionId, 'ACCEPT')}
                                        className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
                                          isExpired
                                            ? 'bg-[var(--border-subtle)] text-[var(--text-muted)] cursor-not-allowed'
                                            : 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]'
                                        }`}
                                      >
                                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Terima Quotation</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleActionClick(quo, rev.revisionId, 'REQUEST_REVISION')
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
                                      >
                                        <span>Minta Revisi</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleActionClick(quo, rev.revisionId, 'DECLINE')}
                                        className="inline-flex items-center gap-1.5 rounded-sm border border-rose-600/35 bg-rose-600/10 px-4 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-600/20"
                                      >
                                        <span>Tolak</span>
                                      </button>

                                      {isExpired && onRequestFreshQuotation && (
                                        <button
                                          type="button"
                                          onClick={() => onRequestFreshQuotation(quo.quotationId)}
                                          className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-solid)] px-4 py-2 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]"
                                        >
                                          <span>Minta Quotation Terbaru</span>
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'rfqs' && (
              <div className="space-y-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Permintaan RFQ Aktif Anda ({accessibleRfqs.length + myLegacyRfqs.length})
                </h2>
                {accessibleRfqs.length === 0 && myLegacyRfqs.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">Belum ada RFQ yang dikirim.</p>
                ) : (
                  <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                    {accessibleRfqs.map((r) => (
                      <li key={r.rfqId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {r.referenceNumber} · {r.destinationCountry}
                          </p>
                          <p className="text-[var(--text-secondary)]">
                            {r.lines.length} baris komoditas · {r.targetDeliveryWindow}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] uppercase text-[var(--accent-primary)]">
                          {r.status}
                        </span>
                      </li>
                    ))}
                    {myLegacyRfqs.map((r) => (
                      <li key={r.recordId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {r.recordId} · {r.commodityName}
                          </p>
                          <p className="text-[var(--text-secondary)]">
                            {r.quantityMt} MT · {r.incoterm} {r.destinationPort}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                          {r.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Riwayat Pesanan & Restock ({accessibleDirectOrders.length + myOrders.length})
                  </h2>
                  {onOpenCartDrawer && (
                    <button
                      type="button"
                      onClick={onOpenCartDrawer}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                      <span>Lihat Keranjang ({cartCount})</span>
                    </button>
                  )}
                </div>

                {accessibleDirectOrders.length === 0 && myOrders.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">Belum ada pesanan aktif.</p>
                ) : (
                  <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                    {accessibleDirectOrders.map((ord) => (
                      <li key={ord.orderId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {ord.orderNumber} · {ord.lines.length} item direct
                          </p>
                          <p className="text-[var(--text-secondary)]">
                            Status: {ord.status} · {ord.createdAt.slice(0, 10)}
                          </p>
                        </div>
                        <span className="font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
                          {ord.currencyTotals
                            .map((t) => formatMoneyIso(t.amount, t.currency))
                            .join(' + ')}
                        </span>
                      </li>
                    ))}
                    {myOrders.map((ord) => (
                      <li key={ord.recordId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {ord.productName} ({ord.quantity} {ord.unit})
                          </p>
                          <p className="text-[var(--text-secondary)]">
                            {ord.recordId} · {ord.status}
                          </p>
                        </div>
                        <span className="font-mono font-semibold tabular-nums">
                          {ord.estimatedTotal
                            ? formatMoney(ord.estimatedTotal, ord.currency)
                            : 'Dikonfirmasi'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3 text-xs">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Profil Akun & Isolasi Data</h2>
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-[var(--border-subtle)] pt-3">
                  <div>
                    <dt className="text-[var(--text-muted)]">Nama Lengkap</dt>
                    <dd className="font-medium text-[var(--text-primary)]">{user.name}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Perusahaan / Organisasi</dt>
                    <dd className="font-medium text-[var(--text-primary)]">{user.companyName}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Email</dt>
                    <dd className="font-mono text-[var(--text-primary)]">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">ID Akun Terisolasi</dt>
                    <dd className="font-mono text-[var(--text-primary)]">{user.id}</dd>
                  </div>
                </dl>
                <p className="text-[11px] text-[var(--text-secondary)] pt-2">
                  Quotation, harga kontrak khusus akun, dan riwayat pesanan hanya ditampilkan untuk ID akun Anda sendiri.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
