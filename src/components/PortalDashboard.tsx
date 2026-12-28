import React from 'react';
import {
  ArrowLeft,
  LogOut,
  MessageCircle,
  Mail,
  Phone,
  Upload,
  Package,
  Clock,
} from 'lucide-react';
import type { OrderRecord, PortalUser, PublishedCatalogItem, RfqRecord } from '../types/domain';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_EMAIL,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
  formatMoney,
} from '../utils/catalogPricing';
import { ComoviaHeaderBrand } from './BrandMark';

interface Props {
  user: PortalUser;
  orders: OrderRecord[];
  rfqs: RfqRecord[];
  supplierItems: PublishedCatalogItem[];
  onBackToSite: () => void;
  onSignOut: () => void;
  onOpenInternalWorkspace: () => void;
}

export const PortalDashboard: React.FC<Props> = ({
  user,
  orders,
  rfqs,
  supplierItems,
  onBackToSite,
  onSignOut,
  onOpenInternalWorkspace,
}) => {
  const isCustomer = user.audience === 'customer';
  const myOrders = orders.filter(
    (o) =>
      o.email.toLowerCase() === user.email.toLowerCase() ||
      (user.phone && o.phone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
  );
  const myRfqs = rfqs.filter((r) => r.email.toLowerCase() === user.email.toLowerCase());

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

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0E1525]">
      <header className="sticky top-0 z-40 border-b border-[#0E1525]/10 bg-white">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button type="button" onClick={onBackToSite} className="inline-flex items-center">
            <ComoviaHeaderBrand showSubtitle={false} />
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-[#475569]">
              {isCustomer ? 'Portal Pelanggan' : 'Portal Mitra Eksternal'} ·{' '}
              <strong className="text-[#0B1220]">{user.name}</strong>
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/15 px-3 py-1.5 text-xs font-medium text-[#0E1525] hover:bg-[#F5F6F8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Katalog</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#0B1220] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E293B]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <section className="flex flex-col justify-between gap-4 rounded-sm border border-[#0E1525]/10 bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#7A1F33]">
              {isCustomer ? 'Akun Pelanggan (B2B / B2C)' : 'Akun Mitra Eksternal / Supplier'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#0B1220]">
              Selamat datang, {user.name}
            </h1>
            <p className="mt-1 text-xs text-[#475569]">
              {user.companyName} · {user.email}
              {user.phone ? ` · ${user.phone}` : ''}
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
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/20 bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#0E1525] hover:bg-white"
              >
                <Phone className="h-3.5 w-3.5 text-[#7A1F33]" />
                <span>Call {COMOVIA_ADMIN_PHONE_DISPLAY}</span>
              </a>
            )}
            {mailAdmin && (
              <a
                href={mailAdmin}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/20 px-4 py-2 text-xs font-semibold text-[#0E1525] hover:bg-[#F5F6F8]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Email Admin</span>
              </a>
            )}
          </div>
        </section>

        {isCustomer ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-sm border border-[#0E1525]/10 bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#0E1525]/10 pb-3">
                <Package className="h-4 w-4 text-[#7A1F33]" />
                <h2 className="text-sm font-semibold text-[#0B1220]">
                  Pesanan & Notifikasi Restock Anda ({myOrders.length})
                </h2>
              </div>
              {myOrders.length === 0 ? (
                <p className="mt-4 text-xs text-[#64748B]">
                  Belum ada pesanan atau permintaan restock menggunakan email/WA ini. Jelajahi katalog
                  untuk mulai memesan.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[#0E1525]/10">
                  {myOrders.map((ord) => (
                    <li key={ord.recordId} className="py-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#0B1220]">{ord.productName}</span>
                        <span className="font-mono text-[11px] text-[#7A1F33]">
                          {ord.type === 'restock_alert' ? 'Tunggu Restock' : ord.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[#475569]">
                        {ord.recordId} · {ord.quantity} {ord.unit}
                        {ord.estimatedTotal
                          ? ` · Est. ${formatMoney(ord.estimatedTotal, ord.currency)}`
                          : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-sm border border-[#0E1525]/10 bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#0E1525]/10 pb-3">
                <Clock className="h-4 w-4 text-[#9B7B3A]" />
                <h2 className="text-sm font-semibold text-[#0B1220]">
                  Riwayat RFQ Ekspor ({myRfqs.length})
                </h2>
              </div>
              {myRfqs.length === 0 ? (
                <p className="mt-4 text-xs text-[#64748B]">
                  Belum ada RFQ komoditas atas email ini. Ajukan melalui formulir RFQ di halaman publik.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[#0E1525]/10">
                  {myRfqs.map((r) => (
                    <li key={r.recordId} className="py-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{r.commodityName}</span>
                        <span className="font-mono text-[11px] uppercase text-[#7A1F33]">
                          {r.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[#475569]">
                        {r.recordId} · {r.quantityMt} MT · {r.incoterm} {r.destinationPort}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : (
          <section className="rounded-sm border border-[#0E1525]/10 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0E1525]/10 pb-4">
              <div>
                <h2 className="text-base font-semibold text-[#0B1220]">
                  Status Katalog Mitra & Pengajuan Produk
                </h2>
                <p className="mt-1 text-xs text-[#475569]">
                  Kirim katalog gambar atau PDF vektor Anda ke tim Procurement COMOVIA untuk proses
                  kompresi aman, penetapan harga jual (fee %), dan publikasi ke laman utama.
                </p>
              </div>
              {waAdmin && (
                <a
                  href={buildWhatsAppUrl(
                    COMOVIA_ADMIN_WHATSAPP,
                    `Halo Procurement COMOVIA, saya mitra ${user.companyName} (${user.name}) ingin mengirimkan katalog produk / PDF vektor terbaru.`
                  ) ?? waAdmin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#932A41]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Kirim Katalog ke Admin via WA</span>
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {supplierItems.slice(0, 6).map((item) => (
                <div
                  key={item.recordId}
                  className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-4 text-xs"
                >
                  <p className="font-semibold text-[#0B1220]">{item.name}</p>
                  <p className="mt-1 text-[#475569]">{item.categoryLabel}</p>
                  <p className="mt-2 font-mono text-[11px] text-[#7A1F33]">
                    {item.stockStatus === 'out_of_stock' ? 'Stok Habis (Admin Kabari)' : 'Tayang Publik'}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#0E1525]/10 pt-4 text-xs text-[#64748B]">
              Ingin meninjau tampilan internal admin?{' '}
              <button
                type="button"
                onClick={onOpenInternalWorkspace}
                className="font-semibold text-[#7A1F33] underline underline-offset-4"
              >
                Beralih ke login staf internal
              </button>
              .
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
