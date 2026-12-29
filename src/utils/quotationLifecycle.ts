import type {
  CartLineItem,
  CustomerAccountContext,
  CustomerQuotationRecord,
  CustomerRfqAttachment,
  CustomerRfqRecord,
  DirectCheckoutSubmission,
  DirectOrderRecord,
  MarketCode,
  MultiLineRfqRow,
  PricingRuleRecord,
  PublicCatalogProduct,
  QuotationLineItem,
  QuotationRevision,
  TaxFreightStatus,
} from '../types/pricingCommerce';
import {
  addMoney,
  multiplyMoney,
  resolveDirectUnitPriceForQuantity,
  resolvePricingDisplay,
  validateQuantityPolicy,
} from './flexiblePricingEngine';

export const ALLOWED_RFQ_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'csv'] as const;
export const MAX_RFQ_FILE_BYTES = 5 * 1024 * 1024;

export function validateRfqAttachmentMeta(file: {
  name: string;
  size: number;
  type: string;
}): { ok: boolean; errorId?: string; attachment?: CustomerRfqAttachment } {
  const parts = file.name.trim().split('.');
  const ext = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  const isAllowedExt = (ALLOWED_RFQ_EXTENSIONS as readonly string[]).includes(ext);

  if (!isAllowedExt) {
    return {
      ok: false,
      errorId: `Format lampiran "${file.name}" tidak didukung. Gunakan: PDF, JPG, PNG, WebP, atau CSV. Isian formulir Anda tetap dipertahankan.`,
    };
  }
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_RFQ_FILE_BYTES) {
    return {
      ok: false,
      errorId: `Ukuran file "${file.name}" melebihi batas maksimal 5 MB. Isian formulir Anda tetap dipertahankan.`,
    };
  }

  return {
    ok: true,
    attachment: {
      id: `ATT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fileName: file.name,
      extension: ext,
      sizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
      scanStatus: 'clean_client_validated',
    },
  };
}

export interface MultiLineRfqInput {
  idempotencyKey: string;
  customerAccountId: string;
  isGuestSubmission: boolean;
  market: MarketCode;
  lines: MultiLineRfqRow[];
  destinationCountry: string;
  destinationCity: string;
  targetDeliveryWindow: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  companyName: string;
  intendedUse: string;
  preferredPaymentOrIncoterm: string;
  specialInstructions: string;
  attachments: CustomerRfqAttachment[];
  privacyConsentAccepted: boolean;
}

export function submitMultiLineRfq(
  input: MultiLineRfqInput,
  existingRfqs: CustomerRfqRecord[],
  nowIso = new Date().toISOString()
): { ok: true; rfq: CustomerRfqRecord; deduplicated: boolean } | { ok: false; errorId: string } {
  const duplicate = existingRfqs.find(
    (r) => r.idempotencyKey && r.idempotencyKey === input.idempotencyKey
  );
  if (duplicate) {
    return { ok: true, rfq: duplicate, deduplicated: true };
  }

  if (!input.lines || input.lines.length === 0) {
    return {
      ok: false,
      errorId: 'Tambahkan minimal satu baris produk/grade sebelum mengirim RFQ.',
    };
  }

  const hasValidRow = input.lines.every(
    (row) => row.productName.trim().length > 0 && row.unitOfMeasure.trim().length > 0
  );
  if (!hasValidRow) {
    return {
      ok: false,
      errorId: 'Pastikan setiap baris produk memiliki nama produk dan satuan yang jelas.',
    };
  }

  if (
    input.contactName.trim().length < 2 ||
    !input.contactEmail.includes('@') ||
    input.contactPhone.trim().length < 6
  ) {
    return {
      ok: false,
      errorId: 'Lengkapi nama kontak, email valid, dan nomor telepon untuk menindaklanjuti RFQ.',
    };
  }

  if (input.destinationCountry.trim().length < 2) {
    return {
      ok: false,
      errorId: 'Masukkan negara/wilayah tujuan pengiriman untuk kalkulasi quotation.',
    };
  }

  if (!input.privacyConsentAccepted) {
    return {
      ok: false,
      errorId: 'Harap menyetujui pemberitahuan privasi pemrosesan RFQ sebelum mengirim.',
    };
  }

  const suffix = Math.floor(1000 + Math.random() * 9000);
  const referenceNumber = `RFQ-2026-${suffix}`;
  const rfq: CustomerRfqRecord = {
    rfqId: `RFQ-REC-${Date.now()}-${suffix}`,
    referenceNumber,
    idempotencyKey: input.idempotencyKey,
    customerAccountId: input.customerAccountId,
    isGuestSubmission: input.isGuestSubmission,
    status: 'SUBMITTED',
    market: input.market,
    lines: input.lines,
    destinationCountry: input.destinationCountry.trim(),
    destinationCity: input.destinationCity.trim(),
    targetDeliveryWindow: input.targetDeliveryWindow.trim() || 'Dikonfirmasi di quotation',
    contactName: input.contactName.trim(),
    contactEmail: input.contactEmail.trim(),
    contactPhone: input.contactPhone.trim(),
    companyName: input.companyName.trim() || input.contactName.trim(),
    intendedUse: input.intendedUse.trim(),
    preferredPaymentOrIncoterm: input.preferredPaymentOrIncoterm.trim(),
    specialInstructions: input.specialInstructions.trim(),
    attachments: input.attachments,
    privacyConsentAccepted: true,
    slaNoteId:
      'Permintaan Anda telah tercatat. Tim komersial COMOVIA akan meninjau spesifikasi dan menyiapkan quotation berversi tanpa janji waktu otomatis sebelum SLA disepakati.',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return { ok: true, rfq, deduplicated: false };
}

/**
 * Publishes an immutable new revision on an existing quotation.
 * Prior active revision is marked SUPERSEDED without mutating historical amounts/terms (Q-01).
 */
export function publishImmutableQuotationRevision(params: {
  quotation: CustomerQuotationRecord;
  lines: Omit<QuotationLineItem, 'lineSubtotal'>[];
  validFrom: string;
  validUntil: string;
  taxStatus: TaxFreightStatus;
  taxAmountOrNote: string;
  freightStatus: TaxFreightStatus;
  freightAmountOrNote: string;
  paymentTerms: string;
  deliveryTerms: string;
  estimatedLeadTime: string;
  destinationAssumption: string;
  approvedDocumentNames?: string[];
  nowIso?: string;
}): CustomerQuotationRecord {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const nextNumber = params.quotation.revisions.length + 1;
  const newRevisionId = `REV-${params.quotation.quotationId}-${nextNumber}`;

  const firstCurrency = params.lines[0]?.currency ?? 'USD';
  const computedLines: QuotationLineItem[] = params.lines.map((l) => ({
    ...l,
    lineSubtotal: multiplyMoney(l.unitPrice, l.quantity, l.currency),
  }));
  const subtotalAmount = computedLines.reduce(
    (acc, item) => addMoney(acc, item.lineSubtotal, item.currency),
    0
  );

  const newRevision: QuotationRevision = {
    revisionId: newRevisionId,
    revisionNumber: nextNumber,
    revisionCode: `REV-${nextNumber}`,
    status: 'QUOTATION_READY',
    issuedAt: nowIso,
    validFrom: params.validFrom,
    validUntil: params.validUntil,
    currency: firstCurrency,
    lines: computedLines,
    subtotalAmount,
    taxStatus: params.taxStatus,
    taxAmountOrNote: params.taxAmountOrNote,
    freightStatus: params.freightStatus,
    freightAmountOrNote: params.freightAmountOrNote,
    paymentTerms: params.paymentTerms,
    deliveryTerms: params.deliveryTerms,
    estimatedLeadTime: params.estimatedLeadTime,
    destinationAssumption: params.destinationAssumption,
    approvedDocumentNames: params.approvedDocumentNames ?? [],
  };

  const updatedPrevious = params.quotation.revisions.map((rev) =>
    rev.status === 'QUOTATION_READY' || rev.status === 'REVISION_REQUESTED'
      ? { ...rev, status: 'SUPERSEDED' as const }
      : rev
  );

  return {
    ...params.quotation,
    activeRevisionId: newRevisionId,
    status: 'QUOTATION_READY',
    revisions: [...updatedPrevious, newRevision],
    updatedAt: nowIso,
  };
}

export type CustomerQuotationActionType =
  | 'ACCEPT'
  | 'REQUEST_REVISION'
  | 'ASK_QUESTION'
  | 'DECLINE';

/**
 * Validates customer quotation actions against ownership (S-01), expiry (Q-02), and active revision ID.
 */
export function executeCustomerQuotationAction(params: {
  quotation: CustomerQuotationRecord;
  requesterAccountId: string;
  revisionId: string;
  action: CustomerQuotationActionType;
  note?: string;
  nowIso?: string;
}):
  | { ok: true; updatedQuotation: CustomerQuotationRecord; messageId: string }
  | { ok: false; statusCode: 403 | 400; errorId: string } {
  const nowIso = params.nowIso ?? new Date().toISOString();

  // S-01: Strict tenant / customer account ownership isolation
  if (
    !params.requesterAccountId ||
    params.quotation.customerAccountId !== params.requesterAccountId
  ) {
    return {
      ok: false,
      statusCode: 403,
      errorId: 'Akses ditolak.',
    };
  }

  const targetRevision = params.quotation.revisions.find(
    (r) => r.revisionId === params.revisionId
  );
  if (!targetRevision) {
    return {
      ok: false,
      statusCode: 400,
      errorId: 'Revisi quotation tidak ditemukan.',
    };
  }

  if (
    params.revisionId !== params.quotation.activeRevisionId ||
    targetRevision.status === 'SUPERSEDED'
  ) {
    return {
      ok: false,
      statusCode: 400,
      errorId:
        'Revisi ini telah digantikan oleh versi terbaru. Silakan tinjau revisi aktif terbaru.',
    };
  }

  const isExpired =
    params.quotation.status === 'QUOTATION_EXPIRED' ||
    targetRevision.status === 'QUOTATION_EXPIRED' ||
    Date.parse(nowIso) > Date.parse(targetRevision.validUntil);

  // Q-02: Expired quotation cannot be accepted
  if (params.action === 'ACCEPT' && isExpired) {
    return {
      ok: false,
      statusCode: 400,
      errorId:
        'Masa berlaku quotation ini telah berakhir. Aksi penerimaan dinonaktifkan — silakan ajukan permintaan quotation terbaru.',
    };
  }

  if (params.action === 'ACCEPT') {
    const updatedRevs = params.quotation.revisions.map((r) =>
      r.revisionId === targetRevision.revisionId
        ? {
            ...r,
            status: 'ACCEPTED' as const,
            customerResponseNote: params.note || 'Disetujui oleh pelanggan',
            customerRespondedAt: nowIso,
          }
        : r
    );
    return {
      ok: true,
      updatedQuotation: {
        ...params.quotation,
        status: 'CLOSED',
        revisions: updatedRevs,
        updatedAt: nowIso,
      },
      messageId: `Quotation ${params.quotation.quotationNumber} (${targetRevision.revisionCode}) berhasil diterima dan diteruskan ke konfirmasi order.`,
    };
  }

  if (params.action === 'REQUEST_REVISION') {
    const updatedRevs = params.quotation.revisions.map((r) =>
      r.revisionId === targetRevision.revisionId
        ? {
            ...r,
            status: 'REVISION_REQUESTED' as const,
            customerResponseNote: params.note || 'Pelanggan meminta revisi penawaran.',
            customerRespondedAt: nowIso,
          }
        : r
    );
    return {
      ok: true,
      updatedQuotation: {
        ...params.quotation,
        status: 'UNDER_REVIEW',
        revisions: updatedRevs,
        updatedAt: nowIso,
      },
      messageId: `Permintaan revisi untuk ${params.quotation.quotationNumber} (${targetRevision.revisionCode}) telah dikirim ke tim komersial.`,
    };
  }

  if (params.action === 'DECLINE') {
    const updatedRevs = params.quotation.revisions.map((r) =>
      r.revisionId === targetRevision.revisionId
        ? {
            ...r,
            status: 'DECLINED' as const,
            customerResponseNote: params.note || 'Penawaran ditolak oleh pelanggan.',
            customerRespondedAt: nowIso,
          }
        : r
    );
    return {
      ok: true,
      updatedQuotation: {
        ...params.quotation,
        status: 'CANCELLED',
        revisions: updatedRevs,
        updatedAt: nowIso,
      },
      messageId: `Quotation ${params.quotation.quotationNumber} ditandai ditolak sesuai pilihan Anda.`,
    };
  }

  // ASK_QUESTION
  const updatedRevs = params.quotation.revisions.map((r) =>
    r.revisionId === targetRevision.revisionId
      ? {
          ...r,
          customerResponseNote: params.note || 'Pertanyaan klarifikasi diajukan.',
          customerRespondedAt: nowIso,
        }
      : r
  );
  return {
    ok: true,
    updatedQuotation: {
      ...params.quotation,
      status: 'NEED_INFORMATION',
      revisions: updatedRevs,
      updatedAt: nowIso,
    },
    messageId: `Pertanyaan klarifikasi Anda terkait ${params.quotation.quotationNumber} telah dicatat.`,
  };
}

/**
 * Authoritative Direct Checkout validation & Order creation (§11, §14.1).
 * Blocks any RFQ-only items, below-MOQ/invalid-multiple items, or expired pricing rules.
 */
export function createDirectOrderFromCheckout(params: {
  submission: DirectCheckoutSubmission;
  products: PublicCatalogProduct[];
  rules: PricingRuleRecord[];
  existingOrders: DirectOrderRecord[];
  customer?: CustomerAccountContext;
  nowIso?: string;
}): { ok: true; order: DirectOrderRecord; deduplicated: boolean } | { ok: false; errorId: string } {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const { submission, products, rules, existingOrders, customer } = params;

  const duplicate = existingOrders.find(
    (o) => o.idempotencyKey && o.idempotencyKey === submission.idempotencyKey
  );
  if (duplicate) {
    return { ok: true, order: duplicate, deduplicated: true };
  }

  if (!submission.lines || submission.lines.length === 0) {
    return {
      ok: false,
      errorId: 'Tidak ada item Direct Purchase yang siap dikirim untuk checkout.',
    };
  }

  if (!submission.termsAccepted) {
    return {
      ok: false,
      errorId: 'Harap setujui ringkasan biaya dan ketentuan pemesanan sebelum mengirim order.',
    };
  }

  if (
    submission.contactName.trim().length < 2 ||
    !submission.contactEmail.includes('@') ||
    submission.contactPhone.trim().length < 6 ||
    submission.shippingAddress.trim().length < 5
  ) {
    return {
      ok: false,
      errorId: 'Lengkapi kontak, alamat pengiriman, dan detail penagihan yang valid.',
    };
  }

  const verifiedOrderLines: DirectOrderRecord['lines'] = [];
  const totalsMap = new Map<'IDR' | 'USD', { currency: 'IDR' | 'USD'; amount: number; lineCount: number }>();

  for (const line of submission.lines) {
    // Reject any RFQ item attempting to bypass into Direct Checkout (C-01)
    if (line.lane !== 'direct' || line.isExceptionRequest) {
      return {
        ok: false,
        errorId: `Item "${line.productName}" berada pada jalur RFQ dan tidak boleh masuk ke Direct Checkout.`,
      };
    }

    const prod = products.find((p) => p.productId === line.productId);
    const variant = prod?.variants.find((v) => v.variantId === line.variantId);
    if (!prod || !variant || !prod.published) {
      return {
        ok: false,
        errorId: `Produk "${line.productName}" tidak lagi tersedia untuk Direct Checkout.`,
      };
    }

    const qtyCheck = validateQuantityPolicy({
      moq: variant.moq,
      quantity: line.quantity,
    });
    if (!qtyCheck.valid || !qtyCheck.directEligible) {
      return {
        ok: false,
        errorId:
          qtyCheck.reasonId ??
          `Jumlah "${line.productName}" tidak memenuhi aturan MOQ / kelipatan order.`,
      };
    }

    const resolved = resolvePricingDisplay({
      product: prod,
      variantId: variant.variantId,
      market: submission.market,
      customer,
      rules,
      nowIso,
    });
    if (!resolved.directPurchaseEligible) {
      return {
        ok: false,
        errorId: `Penawaran "${line.productName}" tidak aktif untuk Direct Purchase (mode: ${resolved.mode}). Silakan ajukan melalui RFQ.`,
      };
    }

    const serverUnitPrice = resolveDirectUnitPriceForQuantity(resolved, line.quantity);
    if (serverUnitPrice === null || serverUnitPrice <= 0) {
      return {
        ok: false,
        errorId: `Harga valid untuk "${line.productName}" belum tersedia.`,
      };
    }

    // Require explicit customer confirmation if price drifted since added to cart
    if (
      line.snapshotUnitPrice !== null &&
      line.snapshotUnitPrice !== serverUnitPrice &&
      !submission.confirmedPriceShiftLineIds.includes(line.lineId)
    ) {
      return {
        ok: false,
        errorId: `Harga terbaru untuk "${line.productName}" telah berubah. Mohon konfirmasi pembaruan harga terlebih dahulu.`,
      };
    }

    const lineTotal = multiplyMoney(serverUnitPrice, line.quantity, resolved.currency);
    verifiedOrderLines.push({
      lineId: line.lineId,
      productId: prod.productId,
      productName: prod.name,
      variantLabel: variant.labelId,
      quantity: line.quantity,
      unitOfMeasure: variant.moq.unitOfMeasure,
      currency: resolved.currency,
      unitPriceSnapshot: serverUnitPrice,
      lineTotal,
    });

    const cur = totalsMap.get(resolved.currency) ?? {
      currency: resolved.currency,
      amount: 0,
      lineCount: 0,
    };
    totalsMap.set(resolved.currency, {
      currency: resolved.currency,
      amount: addMoney(cur.amount, lineTotal, resolved.currency),
      lineCount: cur.lineCount + 1,
    });
  }

  const orderSuffix = Math.floor(10000 + Math.random() * 89999);
  const initialStatus =
    submission.paymentMethod === 'BANK_TRANSFER_VERIFIED'
      ? 'AWAITING_PAYMENT'
      : 'PENDING_CONFIRMATION';

  const order: DirectOrderRecord = {
    orderId: `ORD-${Date.now()}-${orderSuffix}`,
    orderNumber: `CMD-2026-${orderSuffix}`,
    idempotencyKey: submission.idempotencyKey,
    customerAccountId: submission.customerAccountId,
    status: initialStatus,
    market: submission.market,
    currencyTotals: Array.from(totalsMap.values()),
    lines: verifiedOrderLines,
    taxDisclosure: 'Pajak berlaku dikonfirmasi terpisah pada faktur komersial resmi.',
    freightDisclosure: `Biaya kirim (${submission.shippingMethodLabel}) dikonfirmasi pada instruksi pengiriman resmi.`,
    paymentMethod: submission.paymentMethod,
    paymentInstructionId: `PAY-INST-${orderSuffix}`,
    shippingAddressSummary: `${submission.shippingAddress}, ${submission.shippingCity}, ${submission.shippingCountry}`,
    contactSummary: {
      name: submission.contactName.trim(),
      email: submission.contactEmail.trim(),
      phone: submission.contactPhone.trim(),
      companyName: submission.companyName.trim() || submission.contactName.trim(),
    },
    isDemo: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return { ok: true, order, deduplicated: false };
}

export function sanitizeCartLineForDisplay(line: CartLineItem): CartLineItem {
  return { ...line };
}
