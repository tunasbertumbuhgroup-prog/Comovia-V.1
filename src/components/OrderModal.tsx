import React, { useEffect, useState } from 'react';
import { X, MessageCircle, Phone, ShoppingBag, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import type { MarketDivision, OrderRecord } from '../types/domain';
import type { CartLineItem, CurrencyCode, DirectCheckoutSubmission, DirectOrderRecord, DirectPaymentMethodCode, MarketCode } from '../types/pricingCommerce';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  COMOVIA_ADMIN_PHONE_DISPLAY,
  COMOVIA_ADMIN_WHATSAPP,
  formatMoney,
} from '../utils/catalogPricing';
import { addMoney, formatMoneyIso } from '../utils/flexiblePricingEngine';

export interface OrderModalTarget {
  productId: string;
  productName: string;
  division: MarketDivision;
  unit: string;
  publicPrice: number | null;
  currency: CurrencyCode;
  stockStatus: string;
}

interface Props {
  target?: OrderModalTarget | null;
  directLines?: CartLineItem[] | null;
  market?: MarketCode;
  customerAccountId?: string;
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
    currency: CurrencyCode;
    orderChannel: 'B2B' | 'B2C';
    notes: string;
  }) => OrderRecord;
  onSaveDirectOrder?: (order: DirectOrderRecord) => void;
  onClearDirectCartLines?: () => void;
}

export const OrderModal: React.FC<Props> = ({
  target,
  directLines,
  market = 'ID_DOMESTIC',
  customerAccountId,
  defaultBuyer,
  onClose,
  onSubmitOrder,
  onSaveDirectOrder,
  onClearDirectCartLines,
}) => {
  const isMultiLineCart = Boolean(directLines && directLines.length > 0);
  const isRestockAlert = Boolean(!isMultiLineCart && target?.stockStatus === 'out_of_stock');
  const [step, setStep] = useState<number>(1);
  const [orderChannel, setOrderChannel] = useState<'B2B' | 'B2C'>('B2B');
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingCountry, setShippingCountry] = useState('Indonesia');
  const [shippingMethod, setShippingMethod] = useState('Standar Reguler Darat/Laut');
  const [paymentMethod, setPaymentMethod] = useState<DirectPaymentMethodCode>('BANK_TRANSFER_VERIFIED');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [notes, setNotes] = useState('');
  const [submittedDirectOrder, setSubmittedDirectOrder] = useState<DirectOrderRecord | null>(null);
  const [submittedLegacyOrder, setSubmittedLegacyOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setStep(1);
    setQuantity(1);
    setBuyerName(defaultBuyer?.name ?? '');
    setCompanyName(defaultBuyer?.companyName ?? '');
    setEmail(defaultBuyer?.email ?? '');
    setPhone(defaultBuyer?.phone ?? '');
    setShippingAddress('Kawasan Industri Cilegon / Sesuai Alamat Bisnis');
    setShippingCity('Jakarta / Cilegon');
    setShippingCountry(market === 'GLOBAL_EXPORT' ? 'Singapore' : 'Indonesia');
    setPaymentMethod('BANK_TRANSFER_VERIFIED');
    setTermsAccepted(false);
    setNotes('');
    setSubmittedDirectOrder(null);
    setSubmittedLegacyOrder(null);
    setError('');
  }, [target, directLines, defaultBuyer, market]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!target && !isMultiLineCart) return null;

  const computedSubtotal = isMultiLineCart
    ? directLines!.reduce((acc, l) => addMoney(acc, l.lineTotal ?? 0, l.currency), 0)
    : target?.publicPrice && target.publicPrice > 0
    ? target.publicPrice * Math.max(1, quantity)
    : 0;
  const currencyCode: CurrencyCode = isMultiLineCart ? directLines![0]?.currency ?? 'IDR' : target?.currency ?? 'IDR';

  const handleNextStep = () => {
    setError('');
    if (step === 2) {
      if (!buyerName.trim() || !phone.trim() || !email.trim()) {
        setError('Mohon lengkapi Nama, Email, dan No. WhatsApp/Telepon penagihan.');
        return;
      }
    }
    if (step === 3) {
      if (!shippingAddress.trim() || !shippingCity.trim()) {
        setError('Mohon lengkapi alamat dan kota tujuan pengiriman.');
        return;
      }
    }
    if (step === 6 && !termsAccepted) {
      setError('Harap setujui syarat dan ketentuan ringkasan pesanan sebelum konfirmasi.');
      return;
    }
    setStep((s) => Math.min(7, s + 1));
  };

  const handlePrevStep = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      setError('Harap setujui ketentuan pesanan.');
      return;
    }

    if (isMultiLineCart) {
      const orderId = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const orderNumber = `CMD-2026-${Math.floor(10000 + Math.random() * 89999)}`;
      const directRecord: DirectOrderRecord = {
        orderId,
        orderNumber,
        idempotencyKey: `checkout-${orderId}`,
        customerAccountId: customerAccountId || 'guest-direct',
        status: paymentMethod === 'BANK_TRANSFER_VERIFIED' ? 'AWAITING_PAYMENT' : 'PENDING_CONFIRMATION',
        market,
        currencyTotals: [{ currency: currencyCode, amount: computedSubtotal, lineCount: directLines!.length }],
        lines: directLines!.map((l) => ({
          lineId: l.lineId,
          productId: l.productId,
          productName: l.productName,
          variantLabel: l.variantLabel,
          quantity: l.quantity,
          unitOfMeasure: l.unitOfMeasure,
          currency: l.currency,
          unitPriceSnapshot: l.currentUnitPrice ?? l.snapshotUnitPrice ?? 0,
          lineTotal: l.lineTotal ?? 0,
        })),
        taxDisclosure: 'Pajak PPN 11% / PPh sesuai ketentuan ekspor domestik.',
        freightDisclosure: `Pengiriman via ${shippingMethod} (${shippingCity}, ${shippingCountry}).`,
        paymentMethod,
        paymentInstructionId: `PAY-INST-${orderId}`,
        shippingAddressSummary: `${shippingAddress}, ${shippingCity}, ${shippingCountry}`,
        contactSummary: {
          name: buyerName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          companyName: companyName.trim() || 'Pembeli Langsung',
        },
        isDemo: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setSubmittedDirectOrder(directRecord);
      if (onSaveDirectOrder) onSaveDirectOrder(directRecord);
      if (onClearDirectCartLines) onClearDirectCartLines();
    } else if (target) {
      const legacyRec = onSubmitOrder({
        type: isRestockAlert ? 'restock_alert' : 'order',
        productId: target.productId,
        productName: target.productName,
        division: target.division,
        buyerName: buyerName.trim(),
        companyName: companyName.trim() || 'Pembeli Langsung',
        email: email.trim(),
        phone: phone.trim(),
        quantity: Math.max(1, Number(quantity) || 1),
        unit: target.unit,
        estimatedTotal: isRestockAlert ? null : computedSubtotal,
        currency: target.currency,
        orderChannel,
        notes: notes.trim(),
      });
      setSubmittedLegacyOrder(legacyRec);
    }
    setStep(7);
  };

  const activeRefNumber = submittedDirectOrder?.orderNumber ?? submittedLegacyOrder?.recordId ?? 'CMD-2026-9921';
  const waHref = buildWhatsAppUrl(
    COMOVIA_ADMIN_WHATSAPP,
    `Halo Admin COMOVIA, saya ${buyerName || 'Pembeli'} (${companyName || 'Independen'}). Ref Order: ${activeRefNumber}. Total: ${formatMoneyIso(computedSubtotal, currencyCode)}. Mohon konfirmasi pembayaran & jadwal pengiriman.`
  );
  const telHref = buildTelUrl(COMOVIA_ADMIN_WHATSAPP);

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={onClose}
    >
      <div
        className="comovia-ambient-modal w-full max-w-xl overflow-hidden rounded-md border shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
              {isMultiLineCart
                ? 'Direct Checkout 7-Langkah (Cart Terpadu)'
                : isRestockAlert
                ? 'Notifikasi Stok Tersedia'
                : 'Direct Purchase COMOVIA®'}
            </p>
            <h2 id="order-modal-title" className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
              {isMultiLineCart ? `Checkout ${directLines!.length} Item Direct` : target?.productName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="rounded-sm p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isMultiLineCart && step < 7 && (
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] px-6 py-2.5 text-[11px] text-[var(--text-secondary)]">
            <span>Langkah {step} dari 7</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {step === 1 && '1. Tinjau Item & Harga'}
              {step === 2 && '2. Kontak & Penagihan'}
              {step === 3 && '3. Alamat & Pengiriman'}
              {step === 4 && '4. Pajak & Ongkir'}
              {step === 5 && '5. Metode Pembayaran'}
              {step === 6 && '6. Ringkasan & Ketentuan'}
            </span>
          </div>
        )}

        <div className="p-6">
          {step === 7 || submittedDirectOrder || submittedLegacyOrder ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-sm border border-emerald-500/30 bg-emerald-500/10 p-4 text-[var(--text-primary)]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold text-sm">Pesanan Direct Checkout Berhasil Diterima!</p>
                  <p className="mt-1 font-mono text-xs text-[var(--accent-primary)]">Nomor Referensi: {activeRefNumber}</p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Status: <strong className="text-[var(--text-primary)]">AWAITING_PAYMENT</strong>. Instruksi transfer dan detail verifikasi telah dikirim ke email Anda.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#166534]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Konfirmasi via WhatsApp ({COMOVIA_ADMIN_PHONE_DISPLAY})</span>
                  </a>
                )}
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span>Call Admin</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm bg-[var(--accent-solid)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]"
                >
                  Selesai
                </button>
              </div>
            </div>
          ) : isMultiLineCart ? (
            <div className="space-y-4">
              {step === 1 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                    Rincian Keranjang Direct Purchase ({directLines!.length} item)
                  </h3>
                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                    {directLines!.map((l) => (
                      <div key={l.lineId} className="flex items-center justify-between rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">{l.productName}</p>
                          <p className="text-[var(--text-secondary)]">{l.variantLabel} · {l.quantity} {l.unitOfMeasure}</p>
                        </div>
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                          {formatMoneyIso(l.lineTotal, l.currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold">
                    <span>Total Estimasi Subtotal</span>
                    <span className="font-mono text-sm text-[var(--accent-primary)]">
                      {formatMoneyIso(computedSubtotal, currencyCode)}
                    </span>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                    Kontak Pelanggan & Penagihan
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Nama Lengkap *</label>
                      <input
                        type="text"
                        required
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="Nama Pembeli"
                        className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-secondary)]">No. WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+62 812..."
                        className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Email *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="buyer@example.com"
                        className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Perusahaan / Toko</label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="PT / CV / Toko"
                        className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                    Alamat & Opsi Pengiriman
                  </h3>
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Alamat Lengkap *</label>
                    <textarea
                      rows={2}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Jalan, Nomor Gedung, Kompleks..."
                      className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Kota / Pelabuhan *</label>
                      <input
                        type="text"
                        value={shippingCity}
                        onChange={(e) => setShippingCity(e.target.value)}
                        placeholder="Jakarta / Cilegon"
                        className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Negara *</label>
                      <input
                        type="text"
                        value={shippingCountry}
                        onChange={(e) => setShippingCountry(e.target.value)}
                        placeholder="Indonesia / Singapore"
                        className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3 text-xs">
                  <h3 className="font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                    Pajak, Ongkir & Biaya Layanan
                  </h3>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Pajak (PPN/PPh)</span>
                      <span className="font-semibold">Dikonfirmasi pada Faktur Resmi</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Ongkos Kirim ({shippingMethod})</span>
                      <span className="font-semibold">Dihitung berdasarkan berat & tujuan</span>
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-3 text-xs">
                  <h3 className="font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                    Pilih Metode Pembayaran Resmi
                  </h3>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'BANK_TRANSFER_VERIFIED'}
                        onChange={() => setPaymentMethod('BANK_TRANSFER_VERIFIED')}
                      />
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">Transfer Bank Terverifikasi (BCA / Mandiri)</p>
                        <p className="text-[var(--text-secondary)] text-[11px]">Verifikasi manual 1x24 jam oleh finance COMOVIA</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'HOSTED_VA_GATEWAY'}
                        onChange={() => setPaymentMethod('HOSTED_VA_GATEWAY')}
                      />
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">Virtual Account Gateway (Instan)</p>
                        <p className="text-[var(--text-secondary)] text-[11px]">Otomatis terkonfirmasi real-time</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'CORPORATE_INVOICE_APPROVED'}
                        onChange={() => setPaymentMethod('CORPORATE_INVOICE_APPROVED')}
                      />
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">Akun Kontrak / Invoice Disetujui (B2B NET 30)</p>
                        <p className="text-[var(--text-secondary)] text-[11px]">Khusus akun berlisensi korporasi</p>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-3 text-xs">
                  <h3 className="font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                    Ringkasan Akhir & Ketentuan
                  </h3>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Pembeli</span>
                      <span className="font-semibold">{buyerName} ({companyName || 'Independen'})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Tujuan</span>
                      <span className="font-semibold">{shippingCity}, {shippingCountry}</span>
                    </div>
                    <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-sm font-semibold">
                      <span>Total Tagihan</span>
                      <span className="font-mono text-[var(--accent-primary)]">{formatMoneyIso(computedSubtotal, currencyCode)}</span>
                    </div>
                  </div>
                  <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      Saya menyatakan bahwa data pesanan di atas benar dan menyetujui syarat perdagangan serta kebijakan privasi COMOVIA®.
                    </span>
                  </label>
                </div>
              )}

              {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Sebelumnya</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-sm border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Batal
                  </button>
                )}

                {step < 6 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-solid)] px-5 py-2 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]"
                  >
                    <span>Lanjutkan</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-solid)] px-6 py-2 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Kirim Pesanan Sekarang</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleFinalSubmit} className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 text-xs">
                <span className="text-[var(--text-secondary)]">Harga Publik / Satuan</span>
                <span className="font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                  {target?.publicPrice && target.publicPrice > 0
                    ? `${formatMoney(target.publicPrice, target.currency)} / ${target.unit}`
                    : 'Sesuai Penawaran Admin'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">Tipe Pembeli</label>
                  <select
                    value={orderChannel}
                    onChange={(e) => setOrderChannel(e.target.value as 'B2B' | 'B2C')}
                    className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    <option value="B2B">B2B / Grosir</option>
                    <option value="B2C">B2C / Ritel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">Jumlah ({target?.unit}) *</label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono text-[var(--text-primary)]"
                  />
                </div>
              </div>

              {computedSubtotal > 0 && (
                <div className="flex items-center justify-between rounded-sm bg-[var(--bg-surface-warm)] px-3 py-2 text-xs">
                  <span className="text-[var(--text-secondary)]">Estimasi Subtotal</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatMoney(computedSubtotal, currencyCode)}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">Nama Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Nama Anda"
                    className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">No. WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+62 812..."
                    className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">Perusahaan / Toko</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Opsional"
                    className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="buyer@email.com"
                    className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-primary)]">Catatan Pengiriman</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Alamat tujuan, jadwal pengiriman..."
                  className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5"
                />
                <span className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  Saya menyetujui syarat dan ketentuan pemesanan langsung COMOVIA®.
                </span>
              </label>

              {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-solid)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isRestockAlert ? 'Daftar Notifikasi Stok' : 'Kirim Pesanan'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
