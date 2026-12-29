import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CloudOff,
  FilePlus2,
  Paperclip,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type { CommoditySpec, Incoterm, RfqRecord } from '../types/domain';
import type {
  CartLineItem,
  CustomerRfqAttachment,
  CustomerRfqRecord,
  MarketCode,
  MultiLineRfqRow,
  PublicCatalogProduct,
} from '../types/pricingCommerce';
import { useLanguage } from '../i18n/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { idbGet, idbSet, type RfqDraft } from '../services/offlineDb';
import { FLEXIBLE_CATALOG_PRODUCTS } from '../data/flexibleCatalogFixtures';
import {
  submitMultiLineRfq,
  validateRfqAttachmentMeta,
} from '../utils/quotationLifecycle';

interface Props {
  commodities: CommoditySpec[];
  availableProducts?: PublicCatalogProduct[];
  rfqCartLines?: CartLineItem[];
  preselectedCommodityId?: string;
  preselectedVariantId?: string;
  preselectedQuantity?: number;
  market?: MarketCode;
  defaultBuyer?: {
    customerAccountId: string;
    name: string;
    companyName: string;
    email: string;
    phone: string;
    isAuthenticated: boolean;
  };
  existingCustomerRfqs?: CustomerRfqRecord[];
  onSubmitRfq: (payload: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    country: string;
    commodityId: string;
    quantityMt: number;
    incoterm: Incoterm;
    destinationPort: string;
    targetDelivery: string;
    notes: string;
  }) => Promise<{ record: RfqRecord; offlineQueued: boolean }>;
  onSaveCustomerRfq?: (rfq: CustomerRfqRecord) => void;
  onClearSubmittedCartRfqLines?: () => void;
  onOpenWorkspace: () => void;
  onOpenPortal?: () => void;
}

const DRAFT_KEY = 'rfq_buyer_draft_v2';

function makeEmptyRow(
  products: PublicCatalogProduct[],
  commodities: CommoditySpec[],
  preferredProductId?: string,
  preferredVariantId?: string,
  preferredQty?: number
): MultiLineRfqRow {
  const pubMatch = products.find((p) => p.productId === preferredProductId);
  if (pubMatch) {
    const v =
      pubMatch.variants.find((item) => item.variantId === preferredVariantId) ??
      pubMatch.variants[0];
    return {
      rowId: `ROW-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: pubMatch.productId,
      productName: pubMatch.name,
      variantId: v?.variantId ?? 'DEFAULT',
      gradeOrVariant: v?.labelId ?? 'Standard',
      packaging: v?.packaging ?? 'Standard',
      quantity: preferredQty && preferredQty > 0 ? preferredQty : v?.moq.minimumQuantity ?? 1,
      unitOfMeasure: v?.moq.unitOfMeasure ?? 'unit',
      isBelowMoqException: Boolean(
        preferredQty && v && preferredQty < v.moq.minimumQuantity
      ),
      targetSpecsOrNotes: '',
    };
  }

  const commMatch =
    commodities.find((c) => c.id === preferredProductId) ?? commodities[0];
  if (commMatch) {
    return {
      rowId: `ROW-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: commMatch.id,
      productName: commMatch.name,
      variantId: `VAR-${commMatch.id}`,
      gradeOrVariant: commMatch.specs[0]?.value ?? 'Export Standard',
      packaging: commMatch.packagingOptions[0] ?? 'Standard Export Pack',
      quantity:
        preferredQty && preferredQty > 0
          ? preferredQty
          : Math.max(1, Math.round(commMatch.moqMt)),
      unitOfMeasure: 'MT',
      isBelowMoqException: false,
      targetSpecsOrNotes: '',
    };
  }

  const fallback = products[0];
  const v = fallback?.variants[0];
  return {
    rowId: `ROW-${Date.now()}`,
    productId: fallback?.productId ?? 'COM-MYR-001',
    productName: fallback?.name ?? 'COMOVIA Product (DEMO)',
    variantId: v?.variantId ?? 'DEFAULT',
    gradeOrVariant: v?.labelId ?? 'Standard',
    packaging: v?.packaging ?? 'Standard',
    quantity: v?.moq.minimumQuantity ?? 1,
    unitOfMeasure: v?.moq.unitOfMeasure ?? 'unit',
    isBelowMoqException: false,
    targetSpecsOrNotes: '',
  };
}

export const BuyerRfqForm: React.FC<Props> = ({
  commodities,
  availableProducts = FLEXIBLE_CATALOG_PRODUCTS,
  rfqCartLines = [],
  preselectedCommodityId,
  preselectedVariantId,
  preselectedQuantity,
  market = 'ID_DOMESTIC',
  defaultBuyer,
  existingCustomerRfqs = [],
  onSubmitRfq,
  onSaveCustomerRfq,
  onClearSubmittedCartRfqLines,
  onOpenWorkspace,
  onOpenPortal,
}) => {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();

  const productOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string; unit: string; variants: Array<{ id: string; label: string; packaging: string; unit: string; moq: number }> }>();
    for (const p of availableProducts) {
      map.set(p.productId, {
        id: p.productId,
        name: p.name,
        unit: p.variants[0]?.moq.unitOfMeasure ?? 'unit',
        variants: p.variants.map((v) => ({
          id: v.variantId,
          label: v.labelId,
          packaging: v.packaging,
          unit: v.moq.unitOfMeasure,
          moq: v.moq.minimumQuantity,
        })),
      });
    }
    for (const c of commodities) {
      if (map.has(c.id)) continue;
      map.set(c.id, {
        id: c.id,
        name: c.name,
        unit: 'MT',
        variants: [
          {
            id: `VAR-${c.id}`,
            label: `${c.shortName} · ${c.specs[0]?.value ?? 'Export Grade'}`,
            packaging: c.packagingOptions[0] ?? 'Export Pack',
            unit: 'MT',
            moq: c.moqMt,
          },
        ],
      });
    }
    return Array.from(map.values());
  }, [availableProducts, commodities]);

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [rows, setRows] = useState<MultiLineRfqRow[]>(() => {
    if (rfqCartLines.length > 0) {
      return rfqCartLines.map((line) => ({
        rowId: line.lineId,
        productId: line.productId,
        productName: line.productName,
        variantId: line.variantId,
        gradeOrVariant: line.variantLabel,
        packaging: line.packaging,
        quantity: line.quantity,
        unitOfMeasure: line.unitOfMeasure,
        isBelowMoqException: line.isExceptionRequest,
        targetSpecsOrNotes: line.notes ?? '',
      }));
    }
    return [
      makeEmptyRow(
        availableProducts,
        commodities,
        preselectedCommodityId,
        preselectedVariantId,
        preselectedQuantity
      ),
    ];
  });

  // Step 2: Delivery context
  const [country, setCountry] = useState(market === 'ID_DOMESTIC' ? 'Indonesia' : '');
  const [destinationPort, setDestinationPort] = useState('');
  const [incoterm, setIncoterm] = useState<Incoterm>(market === 'GLOBAL_EXPORT' ? 'FOB' : 'EXW');
  const [targetDelivery, setTargetDelivery] = useState('');

  // Step 3: Customer contact (autofills when signed in, still clean for guests — R-02)
  const [companyName, setCompanyName] = useState(defaultBuyer?.companyName ?? '');
  const [contactName, setContactName] = useState(defaultBuyer?.name ?? '');
  const [email, setEmail] = useState(defaultBuyer?.email ?? '');
  const [phone, setPhone] = useState(defaultBuyer?.phone ?? '');

  // Step 4: Optional context + attachment validation (preserving all inputs on reject)
  const [intendedUse, setIntendedUse] = useState('');
  const [notes, setNotes] = useState('');
  const [attachments, setAttachments] = useState<CustomerRfqAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  // Step 5: Privacy & idempotency
  const [privacyConsentAccepted, setPrivacyConsentAccepted] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(
    () => `rfq-idem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    record: RfqRecord;
    customerRfq: CustomerRfqRecord;
    offlineQueued: boolean;
  } | null>(null);

  // Sync rows cleanly when cart RFQ lines change before submission
  useEffect(() => {
    if (rfqCartLines.length > 0 && !submittedResult) {
      setRows(
        rfqCartLines.map((line) => ({
          rowId: line.lineId,
          productId: line.productId,
          productName: line.productName,
          variantId: line.variantId,
          gradeOrVariant: line.variantLabel,
          packaging: line.packaging,
          quantity: line.quantity,
          unitOfMeasure: line.unitOfMeasure,
          isBelowMoqException: line.isExceptionRequest,
          targetSpecsOrNotes: line.notes ?? '',
        }))
      );
    }
  }, [rfqCartLines, submittedResult]);

  // Autofill logged-in buyer details if currently blank (No repeat input §3.1)
  useEffect(() => {
    if (!defaultBuyer) return;
    if (!contactName && defaultBuyer.name) setContactName(defaultBuyer.name);
    if (!email && defaultBuyer.email) setEmail(defaultBuyer.email);
    if (!phone && defaultBuyer.phone) setPhone(defaultBuyer.phone);
    if (!companyName && defaultBuyer.companyName) setCompanyName(defaultBuyer.companyName);
  }, [defaultBuyer, contactName, email, phone, companyName]);

  // Restore saved offline draft only when no cart lines / URL selection override
  useEffect(() => {
    if (rfqCartLines.length > 0 || preselectedCommodityId) return;
    let active = true;
    idbGet<RfqDraft & { rows?: MultiLineRfqRow[] }>(DRAFT_KEY).then((draft) => {
      if (!active || !draft) return;
      if (draft.companyName) setCompanyName(draft.companyName);
      if (draft.contactName) setContactName(draft.contactName);
      if (draft.email) setEmail(draft.email);
      if (draft.phone) setPhone(draft.phone);
      if (draft.country) setCountry(draft.country);
      if (draft.destinationPort) setDestinationPort(draft.destinationPort);
      if (draft.targetDelivery) setTargetDelivery(draft.targetDelivery);
      if (draft.notes) setNotes(draft.notes);
      if (Array.isArray(draft.rows) && draft.rows.length > 0) setRows(draft.rows);
      setDraftSavedAt(draft.savedAt);
    });
    return () => {
      active = false;
    };
  }, [rfqCartLines.length, preselectedCommodityId]);

  // Auto-save draft safely
  useEffect(() => {
    if (submittedResult) return;
    if (!companyName && !contactName && !email && !notes && rows.length <= 1) return;

    const timer = window.setTimeout(() => {
      const now = new Date().toISOString();
      const draft: RfqDraft & { rows?: MultiLineRfqRow[] } = {
        companyName,
        contactName,
        email,
        phone,
        country,
        commodityId: rows[0]?.productId ?? 'COM-MYR-001',
        quantityMt: String(rows[0]?.quantity ?? 1),
        incoterm,
        destinationPort,
        targetDelivery,
        notes,
        rows,
        savedAt: now,
      };
      idbSet(DRAFT_KEY, draft).then(() => setDraftSavedAt(now));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [
    companyName,
    contactName,
    email,
    phone,
    country,
    rows,
    incoterm,
    destinationPort,
    targetDelivery,
    notes,
    submittedResult,
  ]);

  const handleRowProductChange = (rowId: string, productId: string) => {
    const opt = productOptions.find((o) => o.id === productId);
    if (!opt) return;
    const firstVar = opt.variants[0];
    setRows((prev) =>
      prev.map((r) =>
        r.rowId === rowId
          ? {
              ...r,
              productId: opt.id,
              productName: opt.name,
              variantId: firstVar?.id ?? 'DEFAULT',
              gradeOrVariant: firstVar?.label ?? 'Standard',
              packaging: firstVar?.packaging ?? 'Standard',
              unitOfMeasure: firstVar?.unit ?? opt.unit,
              quantity: firstVar?.moq ?? 1,
              isBelowMoqException: false,
            }
          : r
      )
    );
  };

  const handleRowVariantChange = (rowId: string, variantId: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.rowId !== rowId) return r;
        const opt = productOptions.find((o) => o.id === r.productId);
        const v = opt?.variants.find((item) => item.id === variantId);
        if (!v) return r;
        return {
          ...r,
          variantId: v.id,
          gradeOrVariant: v.label,
          packaging: v.packaging,
          unitOfMeasure: v.unit,
        };
      })
    );
  };

  const handleAddRow = () => {
    const nextIdx = rows.length % availableProducts.length;
    const prod = availableProducts[nextIdx];
    setRows((prev) => [
      ...prev,
      makeEmptyRow(availableProducts, commodities, prod?.productId),
    ]);
  };

  const handleRemoveRow = (rowId: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.rowId !== rowId) : prev));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const res = validateRfqAttachmentMeta({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    if (!res.ok) {
      setAttachmentError(res.errorId ?? 'Lampiran ditolak.');
      return;
    }
    setAttachmentError(null);
    if (res.attachment) {
      setAttachments((prev) => [...prev, res.attachment!]);
    }
  };

  const validateStep = (targetStep: number): boolean => {
    const next: Record<string, string> = {};
    if (targetStep === 1) {
      if (rows.length === 0) {
        next.rows = 'Tambahkan minimal satu baris produk atau spesifikasi permintaan.';
      }
      const hasInvalidRow = rows.some((r) => !r.productName.trim() || !r.unitOfMeasure.trim());
      if (hasInvalidRow) {
        next.rows = 'Setiap baris wajib memiliki produk dan satuan ukur.';
      }
    }
    if (targetStep === 2) {
      if (!country.trim()) next.country = 'Negara / wilayah tujuan pengiriman wajib diisi.';
    }
    if (targetStep === 3) {
      if (!contactName.trim()) next.contactName = 'Nama penanggung jawab wajib diisi.';
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        next.email = 'Masukkan alamat email yang valid.';
      }
      if (!phone.trim() || phone.trim().length < 6) {
        next.phone = 'Masukkan nomor telepon / WhatsApp yang dapat dihubungi.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNextStep = () => {
    if (!validateStep(step)) return;
    setStep((prev) => (prev < 5 ? ((prev + 1) as 1 | 2 | 3 | 4 | 5) : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    const multiResult = submitMultiLineRfq(
      {
        idempotencyKey,
        customerAccountId: defaultBuyer?.customerAccountId || 'guest-session',
        isGuestSubmission: !defaultBuyer?.isAuthenticated,
        market,
        lines: rows,
        destinationCountry: country.trim(),
        destinationCity: destinationPort.trim() || 'Akan dikonfirmasi',
        targetDeliveryWindow: targetDelivery || 'Fleksibel / Dikonfirmasi',
        contactName: contactName.trim(),
        contactEmail: email.trim(),
        contactPhone: phone.trim(),
        companyName: companyName.trim() || contactName.trim(),
        intendedUse: intendedUse.trim(),
        preferredPaymentOrIncoterm: incoterm,
        specialInstructions: notes.trim(),
        attachments,
        privacyConsentAccepted,
      },
      existingCustomerRfqs
    );

    if (!multiResult.ok) {
      setErrors({ submit: multiResult.errorId });
      return;
    }

    setSubmitting(true);
    try {
      // Sync primary line back to legacy workspace pipeline safely
      const firstRow = rows[0];
      const matchedCommId =
        commodities.find((c) => c.id === firstRow.productId)?.id ?? commodities[0].id;
      const summaryLines = rows
        .map(
          (r, idx) =>
            `${idx + 1}. ${r.productName} (${r.gradeOrVariant}) — ${r.quantity ?? 'TBD'} ${r.unitOfMeasure}${
              r.isBelowMoqException ? ' [Pengecualian MOQ]' : ''
            }`
        )
        .join(' | ');

      const legacyRes = await onSubmitRfq({
        companyName: companyName.trim() || contactName.trim(),
        contactName: contactName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country: country.trim(),
        commodityId: matchedCommId,
        quantityMt: Math.max(1, Number(firstRow.quantity) || 1),
        incoterm,
        destinationPort: destinationPort.trim() || 'Domestik / Dikonfirmasi',
        targetDelivery: targetDelivery || 'Flexible',
        notes: `${summaryLines}${notes.trim() ? ` — Catatan: ${notes.trim()}` : ''}`,
      });

      onSaveCustomerRfq?.(multiResult.rfq);
      if (rfqCartLines.length > 0) {
        onClearSubmittedCartRfqLines?.();
      }
      setSubmittedResult({
        record: legacyRes.record,
        customerRfq: multiResult.rfq,
        offlineQueued: legacyRes.offlineQueued,
      });
      await idbSet(DRAFT_KEY, null);
      setDraftSavedAt(null);
      setIdempotencyKey(`rfq-idem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div
        data-testid="rfq-submitted-confirmation"
        className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 text-[var(--text-primary)]"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                {t.rfq.successTitle}
              </h3>
              <span className="rounded-sm border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {submittedResult.customerRfq.status}
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Nomor Referensi RFQ:{' '}
              <span
                data-testid="rfq-reference-number"
                className="font-mono font-semibold text-[var(--accent-primary)]"
              >
                {submittedResult.customerRfq.referenceNumber}
              </span>{' '}
              · {submittedResult.customerRfq.lines.length} baris produk ·{' '}
              {submittedResult.customerRfq.isGuestSubmission ? 'Pengajuan Tamu' : 'Akun Terdaftar'}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {submittedResult.offlineQueued
                ? 'Koneksi sedang terputus. Permintaan Anda tersimpan aman di perangkat dan akan disinkronkan saat online.'
                : submittedResult.customerRfq.slaNoteId}
            </p>

            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] p-3 text-xs space-y-1">
              {submittedResult.customerRfq.lines.map((row) => (
                <p key={row.rowId} className="font-mono text-[11px]">
                  • {row.productName} ({row.gradeOrVariant}) —{' '}
                  {row.quantity !== null ? `${row.quantity} ${row.unitOfMeasure}` : 'Akan dibahas'}
                  {row.isBelowMoqException ? ' [Pengecualian MOQ]' : ''}
                </p>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {onOpenPortal && (
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)]"
                >
                  <span>Pantau Status &amp; Quotation di Portal</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="inline-flex items-center gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <span>Buka Workspace Internal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedResult(null);
                  setStep(1);
                  setPrivacyConsentAccepted(false);
                }}
                className="rounded-sm border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {t.rfq.reset}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stepTitles = [
    '1. Produk Multi-Baris',
    '2. Pengiriman',
    '3. Kontak Pelanggan',
    '4. Lampiran (Opsional)',
    '5. Tinjau & Kirim',
  ];

  const inputClass =
    'mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="multi-line-rfq-form"
      className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 text-[var(--text-primary)]"
    >
      {/* Top Bar + Draft / Online Status */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-primary)]">
            Formulir Request for Quotation (RFQ) Bertahap
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            Mendukung banyak produk/grade sekaligus dalam 1 referensi · Tamu &amp; B2B
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          {!isOnline ? (
            <>
              <CloudOff className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="font-medium text-[var(--accent-primary)]">{t.rfq.offlineQueued}</span>
            </>
          ) : draftSavedAt ? (
            <>
              <Save className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{t.rfq.draftSaved}</span>
            </>
          ) : null}
        </div>
      </div>

      {/* Progressive 5-Step Indicator */}
      <nav aria-label="Tahapan formulir RFQ" className="mb-6 flex flex-wrap gap-1.5">
        {stepTitles.map((label, idx) => {
          const num = (idx + 1) as 1 | 2 | 3 | 4 | 5;
          const active = step === num;
          const completed = step > num;
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (num < step || validateStep(step)) setStep(num);
              }}
              className={`rounded-sm px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : completed
                    ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {/* STEP 1: MULTI-LINE PRODUCTS */}
      {step === 1 && (
        <div data-testid="rfq-step-1" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Kebutuhan Produk &amp; Spesifikasi Target (Multi-Baris)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Setiap baris menyimpan produk, grade, jumlah, satuan, serta catatan teknis masing-masing.
              </p>
            </div>
            <button
              type="button"
              data-testid="rfq-add-row-btn"
              onClick={handleAddRow}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Baris Produk</span>
            </button>
          </div>

          <div className="space-y-3">
            {rows.map((row, idx) => {
              const prodOpt = productOptions.find((o) => o.id === row.productId);
              const variantChoices = prodOpt?.variants ?? [];
              return (
                <div
                  key={row.rowId}
                  data-testid={`rfq-row-${idx}`}
                  className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/65 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                      Baris #{idx + 1}{' '}
                      {row.isBelowMoqException ? '· Permintaan Pengecualian MOQ' : ''}
                    </span>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(row.rowId)}
                        aria-label={`Hapus baris ${idx + 1}`}
                        className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
                        Produk / Komoditas *
                      </label>
                      <select
                        value={row.productId}
                        onChange={(e) => handleRowProductChange(row.rowId, e.target.value)}
                        className={inputClass}
                      >
                        {productOptions.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
                        Grade / Varian
                      </label>
                      <select
                        value={row.variantId}
                        onChange={(e) => handleRowVariantChange(row.rowId, e.target.value)}
                        className={inputClass}
                      >
                        {variantChoices.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
                          Jumlah Target
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={row.quantity ?? ''}
                          onChange={(e) => {
                            const val = e.target.value === '' ? null : Number(e.target.value);
                            setRows((prev) =>
                              prev.map((item) =>
                                item.rowId === row.rowId ? { ...item, quantity: val } : item
                              )
                            );
                          }}
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
                          Satuan *
                        </label>
                        <input
                          type="text"
                          value={row.unitOfMeasure}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((item) =>
                                item.rowId === row.rowId
                                  ? { ...item, unitOfMeasure: e.target.value }
                                  : item
                              )
                            )
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
                        Spesifikasi / Kemasan Baris (Opsional)
                      </label>
                      <input
                        type="text"
                        value={row.targetSpecsOrNotes}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((item) =>
                              item.rowId === row.rowId
                                ? { ...item, targetSpecsOrNotes: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Contoh: kadar air <=11%, kemasan karung khusus"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {errors.rows && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {errors.rows}
            </p>
          )}
        </div>
      )}

      {/* STEP 2: DELIVERY CONTEXT */}
      {step === 2 && (
        <div data-testid="rfq-step-2" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rfq-country" className="block text-xs font-semibold">
              Negara / Wilayah Tujuan *
            </label>
            <input
              id="rfq-country"
              type="text"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                if (errors.country) setErrors((p) => ({ ...p, country: '' }));
              }}
              placeholder="Contoh: Indonesia, Singapore, Japan"
              className={inputClass}
            />
            {errors.country && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.country}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="rfq-port" className="block text-xs font-semibold">
              Kota / Pelabuhan Tujuan (Opsional)
            </label>
            <input
              id="rfq-port"
              type="text"
              value={destinationPort}
              onChange={(e) => setDestinationPort(e.target.value)}
              placeholder="Contoh: Surabaya, Jurong Port, Rotterdam"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="rfq-incoterm" className="block text-xs font-semibold">
              Preferensi Penyerahan / Incoterm
            </label>
            <select
              id="rfq-incoterm"
              value={incoterm}
              onChange={(e) => setIncoterm(e.target.value as Incoterm)}
              className={`${inputClass} font-mono`}
            >
              <option value="EXW">EXW (Ex-Warehouse Indonesia)</option>
              <option value="FOB">FOB (Free On Board)</option>
              <option value="CIF">CIF (Cost, Insurance &amp; Freight)</option>
            </select>
          </div>

          <div>
            <label htmlFor="rfq-date" className="block text-xs font-semibold">
              Target Waktu Pengiriman (Opsional)
            </label>
            <input
              id="rfq-date"
              type="date"
              value={targetDelivery}
              onChange={(e) => setTargetDelivery(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>
      )}

      {/* STEP 3: CUSTOMER DATA */}
      {step === 3 && (
        <div data-testid="rfq-step-3" className="space-y-4">
          {defaultBuyer?.isAuthenticated && (
            <div className="rounded-sm border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
              Data kontak terisi otomatis dari profil akun Anda. Anda dapat menyesuaikan apabila RFQ ini untuk proyek berbeda.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rfq-contact" className="block text-xs font-semibold">
                Nama Kontak / PIC *
              </label>
              <input
                id="rfq-contact"
                type="text"
                value={contactName}
                onChange={(e) => {
                  setContactName(e.target.value);
                  if (errors.contactName) setErrors((p) => ({ ...p, contactName: '' }));
                }}
                placeholder="Nama lengkap"
                className={inputClass}
              />
              {errors.contactName && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.contactName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="rfq-email" className="block text-xs font-semibold">
                Email *
              </label>
              <input
                id="rfq-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="nama@perusahaan.com"
                className={inputClass}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="rfq-phone" className="block text-xs font-semibold">
                Telepon / WhatsApp *
              </label>
              <input
                id="rfq-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                }}
                placeholder="+62 812..."
                className={inputClass}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="rfq-company" className="block text-xs font-semibold">
                Nama Perusahaan / Usaha (Opsional untuk B2C)
              </label>
              <input
                id="rfq-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="PT / CV / Nama Usaha"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: OPTIONAL ADDITIONAL INFO & SECURE ATTACHMENT CHECK */}
      {step === 4 && (
        <div data-testid="rfq-step-4" className="space-y-4">
          <div>
            <label htmlFor="rfq-intended-use" className="block text-xs font-semibold">
              Tujuan Penggunaan / Industri (Opsional)
            </label>
            <input
              id="rfq-intended-use"
              type="text"
              value={intendedUse}
              onChange={(e) => setIntendedUse(e.target.value)}
              placeholder="Contoh: Distribusi ritel, manufaktur makanan, ekspor grosir"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="rfq-notes" className="block text-xs font-semibold">
              Instruksi Khusus / Syarat Preferensi (Opsional)
            </label>
            <textarea
              id="rfq-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: minta lampiran COA lot, jadwal pengiriman bertahap..."
              className={inputClass}
            />
          </div>

          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/60 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Paperclip className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Lampiran Spesifikasi (Opsional)</span>
              </div>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Format didukung: PDF, JPG, PNG, WebP, CSV · Maks. 5 MB
              </span>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]">
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pilih File Lampiran</span>
              <input
                type="file"
                data-testid="rfq-attachment-input"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {attachmentError && (
              <div
                data-testid="rfq-attachment-error"
                role="alert"
                className="flex items-start gap-2 rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{attachmentError}</span>
              </div>
            )}

            {attachments.length > 0 && (
              <ul className="space-y-1 text-xs">
                {attachments.map((att) => (
                  <li
                    key={att.id}
                    className="flex items-center justify-between rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5"
                  >
                    <span className="font-mono">
                      {att.fileName} ({Math.ceil(att.sizeBytes / 1024)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                      }
                      className="text-[11px] text-rose-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* STEP 5: REVIEW, PRIVACY & SUBMIT */}
      {step === 5 && (
        <div data-testid="rfq-step-5" className="space-y-4">
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/65 p-4 space-y-2.5 text-xs">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Ringkasan Permintaan Penawaran ({rows.length} baris)
            </h3>
            <div className="divide-y divide-[var(--border-subtle)]">
              {rows.map((r, i) => (
                <div key={r.rowId} className="flex flex-wrap justify-between gap-2 py-2">
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {i + 1}. {r.productName}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      {r.gradeOrVariant} · {r.packaging}
                      {r.isBelowMoqException ? ' · Pengecualian MOQ' : ''}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {r.quantity !== null ? `${r.quantity} ${r.unitOfMeasure}` : 'Akan dibahas'}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-secondary)]">
              <p>
                Tujuan: <strong className="text-[var(--text-primary)]">{country}</strong>
                {destinationPort ? ` (${destinationPort})` : ''} · {incoterm}
              </p>
              <p>
                Kontak: <strong className="text-[var(--text-primary)]">{contactName}</strong> ({email} ·{' '}
                {phone})
              </p>
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs cursor-pointer">
            <input
              type="checkbox"
              data-testid="rfq-privacy-checkbox"
              checked={privacyConsentAccepted}
              onChange={(e) => {
                setPrivacyConsentAccepted(e.target.checked);
                if (errors.submit) setErrors((p) => ({ ...p, submit: '' }));
              }}
              className="mt-0.5 h-4 w-4 accent-[var(--accent-primary)]"
            />
            <span className="text-[var(--text-secondary)] leading-relaxed">
              Saya menyetujui pemrosesan data kontak dan kebutuhan produk ini untuk penerbitan quotation resmi COMOVIA sesuai kebijakan privasi. Tidak ada komitmen harga mengikat sebelum quotation diterbitkan.
            </span>
          </label>

          {errors.submit && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {errors.submit}
            </p>
          )}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4 | 5) : s))}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali</span>
          </button>
        ) : (
          <span className="text-xs text-[var(--text-secondary)]">
            Langkah {step} dari 5
          </span>
        )}

        {step < 5 ? (
          <button
            type="button"
            data-testid="rfq-next-step-btn"
            onClick={handleNextStep}
            className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <span>Lanjut</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            data-testid="rfq-submit-final-btn"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-55 transition-colors"
          >
            <span>{submitting ? 'Mengirim RFQ...' : 'Kirim Permintaan Penawaran (RFQ)'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
};
