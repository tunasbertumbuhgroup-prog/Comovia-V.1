import React, { useEffect, useState } from 'react';
import { X, MessageCircle, Phone, Bell, ShoppingBag, CheckCircle2 } from 'lucide-react';
import type { MarketDivision, OrderRecord, StockStatus } from '../types/domain';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
  formatMoney,
  getStockCopy,
} from '../utils/catalogPricing';

export interface OrderModalTarget {
  productId: string;
  productName: string;
  division: MarketDivision;
  unit: string;
  publicPrice: number | null;
  currency: 'IDR' | 'USD';
  stockStatus: StockStatus;
}

interface Props {
  target: OrderModalTarget | null;
  defaultBuyer?: { name: string; companyName: string; email: string; phone: string };
  onClose: () => void;
  onSubmitOrder: (payload: {
    type: 'order' | 'restock_alert';
    productId: string;
    productName: string;
    division: MarketDivision;
    buyerName: string;
    companyName: string;
    email: string;
    phone: string;
    quantity: number;
    unit: string;
    estimatedTotal: number | null;
    currency: 'IDR' | 'USD';
    orderChannel: 'B2B' | 'B2C';
    notes: string;
  }) => OrderRecord;
}

export const OrderModal: React.FC<Props> = ({ target, defaultBuyer, onClose, onSubmitOrder }) => {
  const [orderChannel, setOrderChannel] = useState<'B2B' | 'B2C'>('B2B');
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!target) return;
    setQuantity(1);
    setBuyerName(defaultBuyer?.name ?? '');
    setCompanyName(defaultBuyer?.companyName ?? '');
    setEmail(defaultBuyer?.email ?? '');
    setPhone(defaultBuyer?.phone ?? '');
    setNotes('');
    setSubmittedRecord(null);
    setError('');
  }, [target, defaultBuyer]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const isOutOfStock = target.stockStatus === 'out_of_stock';
  const stockInfo = getStockCopy(target.stockStatus);
  const estimatedTotal =
    target.publicPrice && target.publicPrice > 0 ? target.publicPrice * Math.max(1, quantity) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !phone.trim()) {
      setError('Mohon isi Nama dan Nomor WhatsApp agar Admin dapat segera menghubungi Anda.');
      return;
    }
    const created = onSubmitOrder({
      type: isOutOfStock ? 'restock_alert' : 'order',
      productId: target.productId,
      productName: target.productName,
      division: target.division,
      buyerName: buyerName.trim(),
      companyName: companyName.trim() || 'Pembeli Langsung',
      email: email.trim(),
      phone: phone.trim(),
      quantity: Math.max(1, Number(quantity) || 1),
      unit: target.unit,
      estimatedTotal,
      currency: target.currency,
      orderChannel,
      notes: notes.trim(),
    });
    setSubmittedRecord(created);
  };

  const waHref = submittedRecord
    ? buildWhatsAppUrl(
        COMOVIA_ADMIN_WHATSAPP,
        `Halo Admin COMOVIA, saya ${submittedRecord.buyerName} (${submittedRecord.companyName}). Ref: ${submittedRecord.recordId}. Produk: ${submittedRecord.productName} (${submittedRecord.quantity} ${submittedRecord.unit}). ${
          submittedRecord.type === 'restock_alert'
            ? 'Mohon kabari saat stok kembali tersedia.'
            : 'Mohon konfirmasi pemesanan & pengiriman.'
        }`
      )
    : null;
  const telHref = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#070C16]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-sm border border-[#0E1525]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0E1525]/10 bg-[#0B1220] px-6 py-4 text-[#F8F8F6]">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#DAC088]">
              {isOutOfStock ? 'Notifikasi Restock & Hubungi Admin' : 'Form Pemesanan COMOVIA®'}
            </p>
            <h2 id="order-modal-title" className="mt-1 font-display text-2xl font-semibold">
              {target.productName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pemesanan"
            className="rounded-sm p-1 text-[#CBD5E1] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedRecord ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold">
                    {isOutOfStock
                      ? 'Permintaan notifikasi restock tercatat!'
                      : 'Pesanan awal berhasil dicatat & kontak Anda tersimpan!'}
                  </p>
                  <p className="mt-1 font-mono text-[11px]">ID: {submittedRecord.recordId}</p>
                  <p className="mt-1">
                    Tim Admin COMOVIA akan segera menghubungi Anda melalui WhatsApp atau email.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#166534]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WA ({COMOVIA_ADMIN_PHONE_DISPLAY})</span>
                  </a>
                )}
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#0E1525]/15 bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#0B1220] hover:bg-white"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#7A1F33]" />
                    <span>Call</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm border border-[#0E1525]/15 px-4 py-2.5 text-xs font-semibold text-[#0E1525] hover:bg-[#F5F6F8]"
                >
                  Selesai
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {isOutOfStock && (
                <div className="flex items-start gap-2.5 rounded-sm border border-[#7A1F33]/25 bg-[#7A1F33]/5 p-3 text-xs text-[#7A1F33]">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{stockInfo.detailId}</p>
                </div>
              )}

              <div className="flex items-center justify-between border-b border-[#0E1525]/10 pb-3 text-xs">
                <span className="text-[#475569]">Harga Publik</span>
                <span className="font-mono text-sm font-semibold text-[#0B1220] tabular-nums">
                  {target.publicPrice && target.publicPrice > 0
                    ? `${formatMoney(target.publicPrice, target.currency)} / ${target.unit}`
                    : 'Sesuai Penawaran Admin'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ord-channel" className="block text-xs font-medium text-[#0E1525]">
                    Tipe Pembeli
                  </label>
                  <select
                    id="ord-channel"
                    value={orderChannel}
                    onChange={(e) => setOrderChannel(e.target.value as 'B2B' | 'B2C')}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
                  >
                    <option value="B2B">B2B / Grosir</option>
                    <option value="B2C">B2C / Ritel</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ord-qty" className="block text-xs font-medium text-[#0E1525]">
                    Jumlah ({target.unit}) *
                  </label>
                  <input
                    id="ord-qty"
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs font-mono tabular-nums focus:border-[#7A1F33] focus:outline-none"
                  />
                </div>
              </div>

              {estimatedTotal !== null && (
                <div className="flex items-center justify-between rounded-sm bg-[#F5F6F8] px-3 py-2 text-xs">
                  <span className="text-[#475569]">Estimasi Subtotal (sebelum ongkir)</span>
                  <span className="font-mono font-semibold text-[#0B1220] tabular-nums">
                    {formatMoney(estimatedTotal, target.currency)}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ord-name" className="block text-xs font-medium text-[#0E1525]">
                    Nama Lengkap *
                  </label>
                  <input
                    id="ord-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Nama Anda"
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ord-phone" className="block text-xs font-medium text-[#0E1525]">
                    No. WhatsApp / Telepon *
                  </label>
                  <input
                    id="ord-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+62 812..."
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ord-company" className="block text-xs font-medium text-[#0E1525]">
                    Perusahaan / Toko
                  </label>
                  <input
                    id="ord-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Opsional"
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ord-email" className="block text-xs font-medium text-[#0E1525]">
                    Email
                  </label>
                  <input
                    id="ord-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="buyer@email.com"
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ord-notes" className="block text-xs font-medium text-[#0E1525]">
                  Catatan Pengiriman / Permintaan Khusus
                </label>
                <textarea
                  id="ord-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Alamat tujuan, jadwal pengiriman, atau pertanyaan lain..."
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
                />
              </div>

              {error && <p className="text-xs font-medium text-[#7A1F33]">{error}</p>}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm border border-[#0E1525]/15 px-4 py-2.5 text-xs font-medium text-[#475569]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#7A1F33] px-5 py-2.5 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41]"
                >
                  {isOutOfStock ? <Bell className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
                  <span>
                    {isOutOfStock ? 'Minta Admin Kabari Saat Ready' : 'Kirim Pesanan'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
