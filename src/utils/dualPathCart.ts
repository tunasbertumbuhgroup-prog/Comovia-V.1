import type {
  CartLineItem,
  CurrencyCode,
  CurrencySubtotal,
  CustomerAccountContext,
  DualPathCartState,
  DualPathCartSummary,
  MarketCode,
  PricingRuleRecord,
  PublicCatalogProduct,
  TransactionPath,
} from '../types/pricingCommerce';
import {
  addMoney,
  multiplyMoney,
  resolveDirectUnitPriceForQuantity,
  resolvePricingDisplay,
  validateQuantityPolicy,
} from './flexiblePricingEngine';

export function createEmptyDualPathCart(ownerKey = 'guest-session'): DualPathCartState {
  return {
    ownerKey,
    directLines: [],
    rfqLines: [],
    updatedAt: new Date().toISOString(),
  };
}

export function buildCartLine(params: {
  product: PublicCatalogProduct;
  variantId: string;
  market: MarketCode;
  quantity: number;
  requestedPath: TransactionPath;
  rules: PricingRuleRecord[];
  customer?: CustomerAccountContext;
  isExceptionRequest?: boolean;
  exceptionReason?: string;
  notes?: string;
  nowIso?: string;
}): { line: CartLineItem | null; error?: string; routedToPath: TransactionPath } {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const variant =
    params.product.variants.find((v) => v.variantId === params.variantId) ??
    params.product.variants[0];

  if (!variant || !params.product.published) {
    return {
      line: null,
      routedToPath: 'rfq',
      error: 'Produk atau varian tidak tersedia / belum dipublikasikan.',
    };
  }

  const resolved = resolvePricingDisplay({
    product: params.product,
    variantId: variant.variantId,
    market: params.market,
    customer: params.customer,
    rules: params.rules,
    nowIso,
  });

  const qtyValidation = validateQuantityPolicy({
    moq: variant.moq,
    quantity: params.quantity,
  });

  // Strict lane classification (C-01):
  // Direct Purchase allowed ONLY if resolved pricing enables direct AND qty passes MOQ/multiple/max
  const canUseDirect =
    resolved.directPurchaseEligible &&
    qtyValidation.valid &&
    qtyValidation.directEligible &&
    !params.isExceptionRequest;

  const actualLane: TransactionPath =
    params.requestedPath === 'direct' && canUseDirect ? 'direct' : 'rfq';

  if (params.requestedPath === 'direct' && !resolved.directPurchaseEligible) {
    // Non-direct mode (INDICATIVE_RANGE, REQUEST_QUOTE, locked ACCOUNT_PRICE, expired) cannot enter Direct lane
    if (!params.isExceptionRequest) {
      return {
        line: null,
        routedToPath: 'rfq',
        error:
          'Produk atau varian ini tidak memenuhi syarat Direct Checkout dan harus melalui jalur RFQ.',
      };
    }
  }

  if (params.requestedPath === 'direct' && !qtyValidation.valid && !params.isExceptionRequest) {
    return {
      line: null,
      routedToPath: 'direct',
      error: qtyValidation.reasonId ?? 'Jumlah belum memenuhi ketentuan MOQ / kelipatan order.',
    };
  }

  const effectiveUnitPrice =
    actualLane === 'direct' ? resolveDirectUnitPriceForQuantity(resolved, params.quantity) : null;
  const lineTotal =
    actualLane === 'direct' && effectiveUnitPrice !== null
      ? multiplyMoney(effectiveUnitPrice, params.quantity, resolved.currency)
      : null;

  const lineId = `LINE-${params.product.productId}-${variant.variantId}-${params.market}-${actualLane}${
    params.isExceptionRequest ? '-EXC' : ''
  }`;

  return {
    routedToPath: actualLane,
    line: {
      lineId,
      lane: actualLane,
      productId: params.product.productId,
      productName: params.product.name,
      variantId: variant.variantId,
      variantLabel: variant.labelId,
      grade: variant.grade,
      packaging: variant.packaging,
      market: params.market,
      quantity: params.quantity,
      unitOfMeasure: variant.moq.unitOfMeasure,
      moqQuantity: variant.moq.minimumQuantity,
      orderMultiple: variant.moq.orderMultiple,
      modeAtAdd: resolved.mode,
      currentMode: resolved.mode,
      currency: resolved.currency,
      snapshotUnitPrice: effectiveUnitPrice,
      currentUnitPrice: effectiveUnitPrice,
      lineTotal,
      isExceptionRequest: Boolean(params.isExceptionRequest || qtyValidation.canRequestException),
      exceptionReason: params.exceptionReason,
      notes: params.notes,
      priceChanged: false,
      priceChangeConfirmed: true,
      shiftedFromDirectToRfq: false,
      isExpiredOrUnavailable: resolved.isExpiredOrInvalidFallback,
      quantityValidation: qtyValidation,
      updatedAt: nowIso,
    },
  };
}

export function upsertCartLine(
  cart: DualPathCartState,
  newLine: CartLineItem
): DualPathCartState {
  const targetList = newLine.lane === 'direct' ? cart.directLines : cart.rfqLines;
  const existingIdx = targetList.findIndex((l) => l.lineId === newLine.lineId);
  const nextList = [...targetList];

  if (existingIdx >= 0) {
    nextList[existingIdx] = newLine;
  } else {
    nextList.push(newLine);
  }

  return {
    ...cart,
    directLines: newLine.lane === 'direct' ? nextList : cart.directLines,
    rfqLines: newLine.lane === 'rfq' ? nextList : cart.rfqLines,
    updatedAt: newLine.updatedAt,
  };
}

export function removeCartLine(cart: DualPathCartState, lineId: string): DualPathCartState {
  return {
    ...cart,
    directLines: cart.directLines.filter((l) => l.lineId !== lineId),
    rfqLines: cart.rfqLines.filter((l) => l.lineId !== lineId),
    updatedAt: new Date().toISOString(),
  };
}

export function updateCartLineQuantity(params: {
  cart: DualPathCartState;
  lineId: string;
  quantity: number;
  products: PublicCatalogProduct[];
  rules: PricingRuleRecord[];
  customer?: CustomerAccountContext;
  nowIso?: string;
}): DualPathCartState {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const updateList = (lines: CartLineItem[]) =>
    lines.map((line) => {
      if (line.lineId !== params.lineId) return line;
      const prod = params.products.find((p) => p.productId === line.productId);
      const variant = prod?.variants.find((v) => v.variantId === line.variantId);
      if (!prod || !variant) return line;

      const resolved = resolvePricingDisplay({
        product: prod,
        variantId: variant.variantId,
        market: line.market,
        customer: params.customer,
        rules: params.rules,
        nowIso,
      });

      // Never auto-round user input quantity
      const qtyValidation = validateQuantityPolicy({
        moq: variant.moq,
        quantity: params.quantity,
      });

      const unitPrice =
        line.lane === 'direct'
          ? resolveDirectUnitPriceForQuantity(resolved, params.quantity)
          : null;
      const lineTotal =
        line.lane === 'direct' && unitPrice !== null && qtyValidation.valid
          ? multiplyMoney(unitPrice, params.quantity, resolved.currency)
          : null;

      return {
        ...line,
        quantity: params.quantity,
        currentMode: resolved.mode,
        currentUnitPrice: unitPrice,
        snapshotUnitPrice: unitPrice ?? line.snapshotUnitPrice,
        lineTotal,
        quantityValidation: qtyValidation,
        updatedAt: nowIso,
      };
    });

  return {
    ...params.cart,
    directLines: updateList(params.cart.directLines),
    rfqLines: updateList(params.cart.rfqLines),
    updatedAt: nowIso,
  };
}

/**
 * Reconciles Cart against live catalog & pricing rules (§8.1, §17):
 * - Detects stale prices (sets priceChanged=true and requires confirmation before checkout)
 * - Moves items that shifted from Direct to Quote-only/Expired into RFQ lane cleanly without silent charges
 */
export function reconcileCartWithCatalog(params: {
  cart: DualPathCartState;
  products: PublicCatalogProduct[];
  rules: PricingRuleRecord[];
  customer?: CustomerAccountContext;
  nowIso?: string;
}): DualPathCartState {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const nextDirect: CartLineItem[] = [];
  const nextRfq: CartLineItem[] = [];

  for (const line of params.cart.directLines) {
    const prod = params.products.find((p) => p.productId === line.productId);
    const variant = prod?.variants.find((v) => v.variantId === line.variantId);
    if (!prod || !variant || !prod.published) {
      nextRfq.push({
        ...line,
        lane: 'rfq',
        currentUnitPrice: null,
        lineTotal: null,
        shiftedFromDirectToRfq: true,
        isExpiredOrUnavailable: true,
        updatedAt: nowIso,
      });
      continue;
    }

    const resolved = resolvePricingDisplay({
      product: prod,
      variantId: variant.variantId,
      market: line.market,
      customer: params.customer,
      rules: params.rules,
      nowIso,
    });
    const qtyValidation = validateQuantityPolicy({
      moq: variant.moq,
      quantity: line.quantity,
    });

    if (!resolved.directPurchaseEligible) {
      nextRfq.push({
        ...line,
        lane: 'rfq',
        currentMode: resolved.mode,
        currentUnitPrice: null,
        lineTotal: null,
        shiftedFromDirectToRfq: true,
        isExpiredOrUnavailable: resolved.isExpiredOrInvalidFallback,
        quantityValidation: qtyValidation,
        updatedAt: nowIso,
      });
      continue;
    }

    const liveUnitPrice = resolveDirectUnitPriceForQuantity(resolved, line.quantity);
    const priceChanged =
      line.snapshotUnitPrice !== null &&
      liveUnitPrice !== null &&
      line.snapshotUnitPrice !== liveUnitPrice;
    const lineTotal =
      liveUnitPrice !== null && qtyValidation.valid
        ? multiplyMoney(liveUnitPrice, line.quantity, resolved.currency)
        : null;

    nextDirect.push({
      ...line,
      currentMode: resolved.mode,
      currency: resolved.currency,
      currentUnitPrice: liveUnitPrice,
      lineTotal,
      priceChanged,
      priceChangeConfirmed: priceChanged ? false : line.priceChangeConfirmed,
      isExpiredOrUnavailable: false,
      quantityValidation: qtyValidation,
      updatedAt: nowIso,
    });
  }

  for (const line of params.cart.rfqLines) {
    const prod = params.products.find((p) => p.productId === line.productId);
    const variant = prod?.variants.find((v) => v.variantId === line.variantId);
    if (!prod || !variant) {
      nextRfq.push({ ...line, isExpiredOrUnavailable: true });
      continue;
    }
    const qtyValidation = validateQuantityPolicy({
      moq: variant.moq,
      quantity: line.quantity,
    });
    nextRfq.push({
      ...line,
      currentUnitPrice: null,
      lineTotal: null,
      quantityValidation: qtyValidation,
    });
  }

  return {
    ...params.cart,
    directLines: nextDirect,
    rfqLines: nextRfq,
    updatedAt: nowIso,
  };
}

export function confirmCartPriceChanges(cart: DualPathCartState): DualPathCartState {
  return {
    ...cart,
    directLines: cart.directLines.map((line) => ({
      ...line,
      snapshotUnitPrice: line.currentUnitPrice ?? line.snapshotUnitPrice,
      priceChanged: false,
      priceChangeConfirmed: true,
    })),
    updatedAt: new Date().toISOString(),
  };
}

export function summarizeDualPathCart(cart: DualPathCartState): DualPathCartSummary {
  const byCurrency = new Map<CurrencyCode, CurrencySubtotal>();

  for (const line of cart.directLines) {
    if (line.lineTotal === null || line.lineTotal <= 0) continue;
    const prev = byCurrency.get(line.currency) ?? {
      currency: line.currency,
      amount: 0,
      lineCount: 0,
    };
    byCurrency.set(line.currency, {
      currency: line.currency,
      amount: addMoney(prev.amount, line.lineTotal, line.currency),
      lineCount: prev.lineCount + 1,
    });
  }

  const hasUnconfirmedPriceChanges = cart.directLines.some(
    (l) => l.priceChanged && !l.priceChangeConfirmed
  );
  const hasInvalidDirectQuantities = cart.directLines.some(
    (l) =>
      !l.quantityValidation.valid ||
      !l.quantityValidation.directEligible ||
      l.isExpiredOrUnavailable ||
      l.currentUnitPrice === null
  );

  return {
    directCount: cart.directLines.length,
    rfqCount: cart.rfqLines.length,
    totalItems: cart.directLines.length + cart.rfqLines.length,
    directSubtotals: Array.from(byCurrency.values()),
    rfqDisplayLabel: 'Akan dikutip',
    hasUnconfirmedPriceChanges,
    hasInvalidDirectQuantities,
    canProceedToDirectCheckout:
      cart.directLines.length > 0 && !hasUnconfirmedPriceChanges && !hasInvalidDirectQuantities,
    canProceedToRfq: cart.rfqLines.length > 0,
  };
}
