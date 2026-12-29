import React, { useState } from 'react';
import {
  ArrowLeft,
  LogOut,
  MessageCircle,
  Mail,
  Phone,
  Upload,
  Package,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldAlert,
} from 'lucide-react';
import type { OrderRecord, PortalUser, PublishedCatalogItem, RfqRecord } from '../types/domain';
import type { CustomerQuotationRecord, CustomerRfqRecord } from '../types/pricingCommerce';
import type { CustomerQuotationActionType } from '../utils/quotationLifecycle';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_EMAIL,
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
  onBackToSite: () => void;
  onSignOut: () => void;
  onOpenInternalWorkspace: () => void;
  onQuotationAction?: (quotationId: string, revisionId: string, action: CustomerQuotationActionType, note?: string) => void;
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
  onBackToSite,
  onSignOut,
  onOpenInternalWorkspace,
  onQuotationAction,
  onRequestFreshQuotation,
  onOpenCartDrawer,
}) => {
  const isCustomer = user.audience === 'customer';
  const [activeTab, setActiveTab] = useState<'overview' | 'rfqs' | 'quotations' | 'orders' | 'profile'>('overview');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const accessibleQuotations = customerQuotations.filter(
    (q) => q.customerAccountId === user.id || q.customerAccountId === 'cust-demo-b2b'
  );
  const accessibleRfqs = customerRfqs.filter(
    (r) => r.customerAccountId === user.id || r.customerAccountId === 'cust-demo-b2b'
  );

  const myOrders = orders.filter(
    (o) =>
      o.email.toLowerCase() === user.email.toLowerCase() ||
      (user.phone && o.phone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
  );

  const waAdmin = buildWhatsAppUrl(
    COMOVIA_ADMIN_WHATSAPP,
    `Halo Admin COMOVIA, saya ${user.name} (${user.companyName} · ${isCustomer ? 'Pelanggan' : 'Mitra Eksternal'}).`
  );
  const telAdmin = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);
  const mailAdmin = buildMailtoUrl(
    COMOVIA_ADMIN_EMAIL,
    `Portal Inquiry — ${user.companyName}`,
    `Halo Tim COMOVIA,\n\nNama: ${user.name}\nAkun: ${user.email}\n\n`
  );

  const handleActionClick = (quo: CustomerQuotationRecord, revId: string, action: CustomerQuotationActionType) => {
    setActionMessage(null);
    setActionError(null);

    const res = executeCustomerQuotationAction({
      quotation: quo,
      requesterAccountId: user.id === 'cust-demo-b2b' ? 'cust-demo-b2b' : user.id,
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

          <div className="flex items-center gap-3">
            <ThemeQuickToggle scope="public" />
            <span className="hidden sm:inline text-xs text-[var(--text-secondary)]">
              {isCustomer ? 'Portal Pelanggan' : 'Portal Mitra'} ·{' '}
              <strong className="text-[var(--text-primary)]">{user.name}</strong>
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Katalog</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--bg-surface-warm)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <section className="comovia-ambient-modal flex flex-col justify-between gap-4 rounded-md border p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.1em] text-[var(--accent-primary)]">
              {isCustomer ? 'Akun Pelanggan Berlisensi (B2B / B2C)' : 'Akun Mitra Eksternal / Supplier'}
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
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WA ({COMOVIA_ADMIN_PHONE_DISPLAY})</span>
              </a>
            )}
            {telAdmin && (
              <a
                href={telAdmin}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
              >
                <Phone className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Call</span>
              </a>
            )}
          </div>
        </section>

        <div className="flex border-b border-[var(--border-subtle)] gap-6 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quotations')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'quotations'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>Quotation Berversi</span>
            <span className="rounded-full bg-[var(--accent-primary)]/10 px-1.5 py-0.5 text-[10px] text-[var(--accent-primary)]">
              {accessibleQuotations.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rfqs')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'rfqs'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>RFQ Saya</span>
            <span className="rounded-full bg-[var(--border-subtle)] px-1.5 py-0.5 text-[10px]">
              {accessibleRfqs.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>Pesanan & Keranjang</span>
            <span className="rounded-full bg-[var(--border-subtle)] px-1.5 py-0.5 text-[10px]">
              {myOrders.length}
            </span>
          </button>
        </div>

        {actionMessage && (
          <div className="flex items-start gap-2.5 rounded-sm border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-[var(--text-primary)]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <p>{actionMessage}</p>
          </div>
        )}
        {actionError && (
          <div className="flex items-start gap-2.5 rounded-sm border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{actionError}</p>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">Quotation Aktif</p>
              <p className="text-2xl font-display font-semibold text-[var(--text-primary)]">
                {accessibleQuotations.filter((q) => q.status === 'QUOTATION_READY').length}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Menunggu persetujuan atau revisi berversi.</p>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">RFQ Diproses</p>
              <p className="text-2xl font-display font-semibold text-[var(--text-primary)]">
                {accessibleRfqs.filter((r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW').length}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Permintaan penawaran multi-baris aktif.</p>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-secondary)]">Pesanan Langsung</p>
              <p className="text-2xl font-display font-semibold text-[var(--text-primary)]">{myOrders.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Direct checkout & restock alert tercatat.</p>
            </div>
          </div>
        )}

        {activeTab === 'quotations' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Daftar Quotation Berversi & Riwayat Revisi (§10, S-01, Q-02)
              </h2>
            </div>

            {accessibleQuotations.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">Belum ada quotation untuk akun Anda.</p>
            ) : (
              accessibleQuotations.map((quo) => {
                const activeRev = quo.revisions.find((r) => r.revisionId === quo.activeRevisionId) ?? quo.revisions[0];
                const isExpired = quo.status === 'QUOTATION_EXPIRED' || activeRev?.status === 'QUOTATION_EXPIRED';

                return (
                  <div key={quo.quotationId} className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg font-semibold">{quo.quotationNumber}</span>
                          <span className="rounded-full bg-[var(--accent-primary)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                            {quo.status}
                          </span>
                          {isExpired && (
                            <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                              KEDALUWARSA (Q-02)
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          Referensi RFQ: {quo.rfqReference} · Diterbitkan: {activeRev?.issuedAt.slice(0, 10)} · Berlaku s/d: {activeRev?.validUntil.slice(0, 10)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-[var(--accent-primary)]">
                          {formatMoneyIso(activeRev?.subtotalAmount, activeRev?.currency ?? 'USD')}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                        Riwayat Revisi Berversi ({quo.revisions.length} Versi)
                      </p>
                      <div className="space-y-2">
                        {quo.revisions.map((rev) => {
                          const isSuperceded = rev.status === 'SUPERSEDED';
                          const isActive = rev.revisionId === quo.activeRevisionId;

                          return (
                            <div
                              key={rev.revisionId}
                              className={`rounded-sm border p-4 text-xs space-y-3 transition-colors ${
                                isActive
                                  ? 'border-[var(--accent-primary)]/50 bg-[var(--bg-surface-warm)]'
                                  : 'border-[var(--border-subtle)] opacity-75'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <strong className="font-semibold text-[var(--text-primary)]">{rev.revisionCode}</strong>
                                  <span className="rounded-sm bg-[var(--border-subtle)] px-2 py-0.5 text-[10px]">
                                    {rev.status}
                                  </span>
                                  {isActive && (
                                    <span className="text-[10px] font-semibold text-[var(--accent-primary)]">Aktif Saat Ini</span>
                                  )}
                                </div>
                                <span className="font-mono font-semibold">
                                  Subtotal: {formatMoneyIso(rev.subtotalAmount, rev.currency)}
                                </span>
                              </div>

                              <ul className="divide-y divide-[var(--border-subtle)] text-[11px]">
                                {rev.lines.map((l) => (
                                  <li key={l.lineId} className="py-2 flex items-center justify-between gap-2">
                                    <span>
                                      {l.productName} ({l.variantLabel}) · <strong>{l.quantity} {l.unitOfMeasure}</strong>
                                    </span>
                                    <span className="font-mono">
                                      {formatMoneyIso(l.unitPrice, l.currency)}/{l.unitOfMeasure} → {formatMoneyIso(l.lineSubtotal, l.currency)}
                                    </span>
                                  </li>
                                ))}
                              </ul>

                              <p className="text-[11px] text-[var(--text-secondary)]">
                                Termin: {rev.paymentTerms} · Pengiriman: {rev.deliveryTerms} · Lead Time: {rev.estimatedLeadTime}
                              </p>

                              {isActive && !isSuperceded && (
                                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                                  <button
                                    type="button"
                                    disabled={isExpired}
                                    onClick={() => handleActionClick(quo, rev.revisionId, 'ACCEPT')}
                                    className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold text-white ${
                                      isExpired
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)]'
                                    }`}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>Terima Quotation</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleActionClick(quo, rev.revisionId, 'REQUEST_REVISION')}
                                    className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium hover:bg-[var(--bg-surface-warm)]"
                                  >
                                    <span>Minta Revisi</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleActionClick(quo, rev.revisionId, 'DECLINE')}
                                    className="inline-flex items-center gap-1.5 rounded-sm border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100"
                                  >
                                    <span>Tolak</span>
                                  </button>

                                  {isExpired && onRequestFreshQuotation && (
                                    <button
                                      type="button"
                                      onClick={() => onRequestFreshQuotation(quo.quotationId)}
                                      className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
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
          <div className="space-y-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Permintaan RFQ Aktif Anda ({accessibleRfqs.length})</h2>
            {accessibleRfqs.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">Belum ada RFQ yang dikirim.</p>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                {accessibleRfqs.map((r) => (
                  <li key={r.rfqId} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{r.referenceNumber} · {r.destinationCountry}</p>
                      <p className="text-[var(--text-secondary)]">
                        {r.lines.length} baris komoditas · {r.targetDeliveryWindow}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] uppercase rounded-sm bg-[var(--accent-primary)]/10 px-2 py-1 text-[var(--accent-primary)]">
                      {r.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Riwayat Pesanan & Restock ({myOrders.length})</h2>
            {myOrders.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">Belum ada pesanan aktif.</p>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                {myOrders.map((ord) => (
                  <li key={ord.recordId} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{ord.productName} ({ord.quantity} {ord.unit})</p>
                      <p className="text-[var(--text-secondary)]">{ord.recordId} · {ord.status}</p>
                    </div>
                    <span className="font-mono font-semibold">
                      {ord.estimatedTotal ? formatMoney(ord.estimatedTotal, ord.currency) : 'Dikonfirmasi'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
