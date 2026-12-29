import type {
  CurrencyCode,
  CustomerAccountContext,
  MarketCode,
  MoqPolicy,
  PricingRuleRecord,
  PublicCatalogProduct,
  QuantityValidationResult,
  ResolvedPriceDisplay,
  VolumeTier,
} from '../types/pricingCommerce';

const MONEY_SCALE = 100;

/**
 * Decimal-safe integer-scaled money arithmetic (§13.1 — avoid float drift such as 19.99 * 3).
 */
export function toMinorUnits(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * MONEY_SCALE);
}

export function fromMinorUnits(minorUnits: number, currency?: CurrencyCode): number {
  if (!Number.isFinite(minorUnits)) return 0;
  if (currency === 'IDR') {
    return Math.round(minorUnits / MONEY_SCALE);
  }
  return Math.round(minorUnits) / MONEY_SCALE;
}

export function multiplyMoney(unitAmount: number, quantity: number, currency: CurrencyCode): number {
  if (!Number.isFinite(unitAmount) || !Number.isFinite(quantity) || unitAmount <= 0 || quantity <= 0) {
    return 0;
  }
  const unitMinor = toMinorUnits(unitAmount);
  const qtyScaled = Math.round(quantity);
  return fromMinorUnits(unitMinor * qtyScaled, currency);
}

export function addMoney(a: number, b: number, currency: CurrencyCode): number {
  return fromMinorUnits(toMinorUnits(a) + toMinorUnits(b), currency);
}

export function formatMoneyIso(
  amount: number | null | undefined,
  currency: CurrencyCode,
  locale: 'id-ID' | 'en-US' = 'id-ID'
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount) || amount <= 0) {
    return 'Request a Quote';
  }
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'IDR' ? 0 : amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: currency === 'IDR' ? 0 : 2,
  }).format(amount);
  return formatted;
}

const DEFAULT_GUEST_CONTEXT: CustomerAccountContext = {
  isAuthenticated: false,
  customerId: null,
  accountId: null,
  segment: 'guest',
  approvedAccountIds: [],
};

function isRuleDateValid(rule: PricingRuleRecord, nowMs: number): boolean {
  const fromMs = Date.parse(rule.validFrom);
  const untilMs = Date.parse(rule.validUntil);
  if (Number.isNaN(fromMs) || Number.isNaN(untilMs)) return false;
  return nowMs >= fromMs && nowMs <= untilMs;
}

function hasValidNumericRuleFields(rule: PricingRuleRecord): boolean {
  if (!rule.currency || !rule.priceUnit || rule.priceUnit.trim().length === 0) {
    return false;
  }
  if (rule.mode === 'REQUEST_QUOTE') {
    return true;
  }
  if (rule.mode === 'PUBLIC_FIXED' || rule.mode === 'ACCOUNT_PRICE') {
    return typeof rule.fixedAmount === 'number' && Number.isFinite(rule.fixedAmount) && rule.fixedAmount > 0;
  }
  if (rule.mode === 'STARTING_FROM') {
    return (
      typeof rule.startingFromAmount === 'number' &&
      Number.isFinite(rule.startingFromAmount) &&
      rule.startingFromAmount > 0
    );
  }
  if (rule.mode === 'INDICATIVE_RANGE') {
    return (
      typeof rule.rangeMinAmount === 'number' &&
      typeof rule.rangeMaxAmount === 'number' &&
      Number.isFinite(rule.rangeMinAmount) &&
      Number.isFinite(rule.rangeMaxAmount) &&
      rule.rangeMinAmount > 0 &&
      rule.rangeMinAmount <= rule.rangeMaxAmount
    );
  }
  return false;
}

function buildSafeQuoteFallback(params: {
  product: PublicCatalogProduct;
  variantId: string;
  unitOfMeasure: string;
  market: MarketCode;
  isExpiredOrInvalidFallback: boolean;
  reasonId?: string;
  reasonEn?: string;
}): ResolvedPriceDisplay {
  const defaultCurr: CurrencyCode = params.market === 'GLOBAL_EXPORT' ? 'USD' : 'IDR';
  return {
    productId: params.product.productId,
    variantId: params.variantId,
    market: params.market,
    mode: 'REQUEST_QUOTE',
    ruleId: null,
    directPurchaseEligible: false,
    rfqEligible: true,
    currency: defaultCurr,
    priceUnit: params.unitOfMeasure || 'unit',
    fixedAmount: null,
    startingFromAmount: null,
    rangeMinAmount: null,
    rangeMaxAmount: null,
    validFrom: null,
    validUntil: null,
    lastVerifiedAt: null,
    taxStatus: 'TO_BE_CONFIRMED',
    freightStatus: 'TO_BE_CONFIRMED',
    validityContextId: params.isExpiredOrInvalidFallback
      ? 'Harga perlu dikonfirmasi. Minta quotation terbaru.'
      : 'Harga disiapkan berdasarkan spesifikasi, volume, dan tujuan pesanan.',
    validityContextEn: params.isExpiredOrInvalidFallback
      ? 'Price needs confirmation. Request an updated quotation.'
      : 'Pricing is prepared based on order specification, volume, and destination.',
    headlineId: params.isExpiredOrInvalidFallback ? 'Harga perlu dikonfirmasi' : 'Request a Quote',
    headlineEn: params.isExpiredOrInvalidFallback ? 'Price needs confirmation' : 'Request a Quote',
    guidanceId:
      params.reasonId ??
      (params.isExpiredOrInvalidFallback
        ? 'Harga perlu dikonfirmasi. Minta quotation terbaru.'
        : 'Request a Quote — harga disiapkan berdasarkan spesifikasi dan jumlah pesanan.'),
    guidanceEn:
      params.reasonEn ??
      (params.isExpiredOrInvalidFallback
        ? 'Price needs confirmation. Please request a fresh quotation.'
        : 'Request a Quote — prepared based on specifications and order quantity.'),
    numericLocked: false,
    isExpiredOrInvalidFallback: params.isExpiredOrInvalidFallback,
    isNonBindingIndicative: false,
    approvedVolumeTiers: [],
  };
}

function filterApprovedTiers(
  tiers: VolumeTier[] | undefined,
  customer: CustomerAccountContext,
  nowMs: number
): VolumeTier[] {
  if (!tiers || tiers.length === 0) return [];
  return tiers.filter((t) => {
    if (t.approvalState !== 'APPROVED') return false;
    const untilMs = Date.parse(t.validUntil);
    if (Number.isNaN(untilMs) || nowMs > untilMs) return false;
    if (t.allowedAccountId) {
      if (!customer.isAuthenticated) return false;
      if (!customer.approvedAccountIds.includes(t.allowedAccountId)) return false;
    }
    return true;
  });
}

/**
 * Authoritative Hybrid Pricing Resolver (§4.2):
 * Priority:
 * 1. Authorized customer account + exact product/variant + market + valid window
 * 2. Exact variant/grade + market + valid window
 * 3. Product-level default + market + valid window
 * 4. Category fallback / safe REQUEST_QUOTE fallback (NEVER renders expired/0/"Gratis")
 */
export function resolvePricingDisplay(params: {
  product: PublicCatalogProduct;
  variantId?: string;
  market: MarketCode;
  customer?: CustomerAccountContext;
  rules: PricingRuleRecord[];
  nowIso?: string;
  locale?: 'id-ID' | 'en-US';
}): ResolvedPriceDisplay {
  const {
    product,
    market,
    rules,
    customer = DEFAULT_GUEST_CONTEXT,
    nowIso = new Date().toISOString(),
    locale = 'id-ID',
  } = params;

  const variant =
    product.variants.find((v) => v.variantId === params.variantId) ?? product.variants[0];
  const variantId = variant?.variantId ?? 'DEFAULT';
  const unitFallback = variant?.moq.unitOfMeasure || variant?.unitOfMeasure || 'unit';
  const nowMs = Date.parse(nowIso);

  if (!product.published) {
    return buildSafeQuoteFallback({
      product,
      variantId,
      unitOfMeasure: unitFallback,
      market,
      isExpiredOrInvalidFallback: true,
      reasonId: 'Produk belum dipublikasikan untuk pembelian langsung. Hubungi kami melalui RFQ.',
      reasonEn: 'Product is not published for direct checkout. Please contact us via RFQ.',
    });
  }

  const productRules = rules.filter((r) => r.productId === product.productId && r.market === market);

  // Track if an approved rule exists for this variant/product/market but expired
  const matchingVariantScopeRules = productRules.filter(
    (r) => r.approvalState === 'APPROVED' && (r.variantId === variantId || !r.variantId)
  );
  const hasExpiredApprovedCandidate = matchingVariantScopeRules.some(
    (r) => r.mode !== 'REQUEST_QUOTE' && !isRuleDateValid(r, nowMs)
  );

  // Filter strictly valid, approved rules within active date range and valid numeric schema
  const activeValidRules = matchingVariantScopeRules.filter(
    (r) => isRuleDateValid(r, nowMs) && hasValidNumericRuleFields(r)
  );

  // Step 1: Account-specific authorized rule
  const accountRule = activeValidRules.find((r) => {
    if (r.mode !== 'ACCOUNT_PRICE' || !r.allowedAccountId) return false;
    return (
      customer.isAuthenticated && customer.approvedAccountIds.includes(r.allowedAccountId)
    );
  });

  // Check if there is an ACCOUNT_PRICE-only rule for which user is NOT authorized
  const lockedAccountRule = activeValidRules.find(
    (r) =>
      r.mode === 'ACCOUNT_PRICE' &&
      r.variantId === variantId &&
      (!customer.isAuthenticated ||
        !r.allowedAccountId ||
        !customer.approvedAccountIds.includes(r.allowedAccountId))
  );

  // Step 2: Exact variant/grade non-account public rule
  const exactVariantPublicRule = activeValidRules.find(
    (r) => r.variantId === variantId && r.mode !== 'ACCOUNT_PRICE'
  );

  // Step 3: Product-level default rule
  const productDefaultRule = activeValidRules.find(
    (r) => !r.variantId && r.mode !== 'ACCOUNT_PRICE'
  );

  // Step 4: Category fallback (approved & valid)
  const categoryRule = rules.find(
    (r) =>
      r.categoryKey === product.categoryKey &&
      !r.productId &&
      r.market === market &&
      r.approvalState === 'APPROVED' &&
      isRuleDateValid(r, nowMs) &&
      hasValidNumericRuleFields(r)
  );

  const chosenRule =
    accountRule ??
    exactVariantPublicRule ??
    lockedAccountRule ??
    productDefaultRule ??
    categoryRule;

  if (!chosenRule) {
    return buildSafeQuoteFallback({
      product,
      variantId,
      unitOfMeasure: unitFallback,
      market,
      isExpiredOrInvalidFallback: hasExpiredApprovedCandidate,
    });
  }

  // Handle locked ACCOUNT_PRICE cleanly WITHOUT leaking numeric price
  if (
    chosenRule.mode === 'ACCOUNT_PRICE' &&
    (!customer.isAuthenticated ||
      !chosenRule.allowedAccountId ||
      !customer.approvedAccountIds.includes(chosenRule.allowedAccountId))
  ) {
    return {
      productId: product.productId,
      variantId,
      market,
      mode: 'ACCOUNT_PRICE',
      ruleId: chosenRule.ruleId,
      directPurchaseEligible: false,
      rfqEligible: true,
      currency: chosenRule.currency,
      priceUnit: chosenRule.priceUnit,
      fixedAmount: null,
      startingFromAmount: null,
      rangeMinAmount: null,
      rangeMaxAmount: null,
      validFrom: null,
      validUntil: null,
      lastVerifiedAt: chosenRule.lastVerifiedAt,
      taxStatus: chosenRule.taxStatus,
      freightStatus: chosenRule.freightStatus,
      validityContextId: chosenRule.validityContextId,
      validityContextEn: chosenRule.validityContextEn,
      headlineId: 'Masuk untuk melihat harga akun',
      headlineEn: 'Sign in to view account price',
      guidanceId: 'Masuk untuk melihat harga akun Anda yang telah disetujui.',
      guidanceEn: 'Sign in to view your authorized contract account pricing.',
      numericLocked: true,
      isExpiredOrInvalidFallback: false,
      isNonBindingIndicative: false,
      approvedVolumeTiers: [],
    };
  }

  if (chosenRule.mode === 'REQUEST_QUOTE') {
    return {
      ...buildSafeQuoteFallback({
        product,
        variantId,
        unitOfMeasure: chosenRule.priceUnit || unitFallback,
        market,
        isExpiredOrInvalidFallback: false,
      }),
      ruleId: chosenRule.ruleId,
      validFrom: chosenRule.validFrom,
      validUntil: chosenRule.validUntil,
      lastVerifiedAt: chosenRule.lastVerifiedAt,
      validityContextId: chosenRule.validityContextId,
      validityContextEn: chosenRule.validityContextEn,
    };
  }

  const tiers = filterApprovedTiers(chosenRule.volumeTiers, customer, nowMs);

  if (chosenRule.mode === 'PUBLIC_FIXED' || chosenRule.mode === 'ACCOUNT_PRICE') {
    const val = chosenRule.fixedAmount ?? 0;
    const formatted = formatMoneyIso(val, chosenRule.currency, locale);
    return {
      productId: product.productId,
      variantId,
      market,
      mode: chosenRule.mode,
      ruleId: chosenRule.ruleId,
      directPurchaseEligible: chosenRule.directPurchaseEnabled,
      rfqEligible: true,
      currency: chosenRule.currency,
      priceUnit: chosenRule.priceUnit,
      fixedAmount: val,
      startingFromAmount: null,
      rangeMinAmount: null,
      rangeMaxAmount: null,
      validFrom: chosenRule.validFrom,
      validUntil: chosenRule.validUntil,
      lastVerifiedAt: chosenRule.lastVerifiedAt,
      taxStatus: chosenRule.taxStatus,
      freightStatus: chosenRule.freightStatus,
      validityContextId: chosenRule.validityContextId,
      validityContextEn: chosenRule.validityContextEn,
      headlineId: `${formatted} / ${chosenRule.priceUnit}`,
      headlineEn: `${formatted} / ${chosenRule.priceUnit}`,
      guidanceId:
        chosenRule.mode === 'ACCOUNT_PRICE'
          ? `${formatted} / ${chosenRule.priceUnit} — harga khusus akun kontrak yang telah disetujui.`
          : `${formatted} / ${chosenRule.priceUnit} — harga pasti yang telah disetujui.`,
      guidanceEn:
        chosenRule.mode === 'ACCOUNT_PRICE'
          ? `${formatted} / ${chosenRule.priceUnit} — approved contract account price.`
          : `${formatted} / ${chosenRule.priceUnit} — approved public fixed price.`,
      numericLocked: false,
      isExpiredOrInvalidFallback: false,
      isNonBindingIndicative: false,
      approvedVolumeTiers: tiers,
    };
  }

  if (chosenRule.mode === 'STARTING_FROM') {
    const val = chosenRule.startingFromAmount ?? 0;
    const formatted = formatMoneyIso(val, chosenRule.currency, locale);
    return {
      productId: product.productId,
      variantId,
      market,
      mode: 'STARTING_FROM',
      ruleId: chosenRule.ruleId,
      directPurchaseEligible: chosenRule.directPurchaseEnabled,
      rfqEligible: true,
      currency: chosenRule.currency,
      priceUnit: chosenRule.priceUnit,
      fixedAmount: val,
      startingFromAmount: val,
      rangeMinAmount: null,
      rangeMaxAmount: null,
      validFrom: chosenRule.validFrom,
      validUntil: chosenRule.validUntil,
      lastVerifiedAt: chosenRule.lastVerifiedAt,
      taxStatus: chosenRule.taxStatus,
      freightStatus: chosenRule.freightStatus,
      validityContextId: chosenRule.validityContextId,
      validityContextEn: chosenRule.validityContextEn,
      headlineId: `Mulai dari ${formatted} / ${chosenRule.priceUnit}`,
      headlineEn: `From ${formatted} / ${chosenRule.priceUnit}`,
      guidanceId: `Mulai dari ${formatted} / ${chosenRule.priceUnit} — harga akhir mengikuti opsi dan jumlah yang dipilih.`,
      guidanceEn: `From ${formatted} / ${chosenRule.priceUnit} — final price depends on selected options and quantity.`,
      numericLocked: false,
      isExpiredOrInvalidFallback: false,
      isNonBindingIndicative: false,
      approvedVolumeTiers: tiers,
    };
  }

  // INDICATIVE_RANGE (non-binding, RFQ only)
  const minVal = chosenRule.rangeMinAmount ?? 0;
  const maxVal = chosenRule.rangeMaxAmount ?? 0;
  const minStr = formatMoneyIso(minVal, chosenRule.currency, locale);
  const maxStr = formatMoneyIso(maxVal, chosenRule.currency, locale);
  return {
    productId: product.productId,
    variantId,
    market,
    mode: 'INDICATIVE_RANGE',
    ruleId: chosenRule.ruleId,
    directPurchaseEligible: false,
    rfqEligible: true,
    currency: chosenRule.currency,
    priceUnit: chosenRule.priceUnit,
    fixedAmount: null,
    startingFromAmount: null,
    rangeMinAmount: minVal,
    rangeMaxAmount: maxVal,
    validFrom: chosenRule.validFrom,
    validUntil: chosenRule.validUntil,
    lastVerifiedAt: chosenRule.lastVerifiedAt,
    taxStatus: chosenRule.taxStatus,
    freightStatus: chosenRule.freightStatus,
    validityContextId: chosenRule.validityContextId,
    validityContextEn: chosenRule.validityContextEn,
    headlineId: `Harga indikatif ${minStr} – ${maxStr} / ${chosenRule.priceUnit}`,
    headlineEn: `Indicative ${minStr} – ${maxStr} / ${chosenRule.priceUnit}`,
    guidanceId: `Harga indikatif: ${minStr} – ${maxStr} / ${chosenRule.priceUnit}. Harga final dikonfirmasi melalui quotation.`,
    guidanceEn: `Indicative range: ${minStr} – ${maxStr} / ${chosenRule.priceUnit}. Binding price confirmed via quotation.`,
    numericLocked: false,
    isExpiredOrInvalidFallback: false,
    isNonBindingIndicative: true,
    approvedVolumeTiers: tiers,
  };
}

/**
 * Resolves the effective unit price for a given direct-eligible quantity when approved
 * fixed-unit volume tiers exist, without fabricating custom discounts.
 */
export function resolveDirectUnitPriceForQuantity(
  resolved: ResolvedPriceDisplay,
  quantity: number
): number | null {
  if (!resolved.directPurchaseEligible || resolved.fixedAmount === null) {
    return null;
  }
  const matchingTier = resolved.approvedVolumeTiers.find(
    (tier) =>
      tier.unitAmount !== null &&
      tier.currency === resolved.currency &&
      quantity >= tier.minQty &&
      (tier.maxQty === undefined || quantity <= tier.maxQty)
  );
  return matchingTier?.unitAmount ?? resolved.fixedAmount;
}

/**
 * Validates customer quantity against MOQ, order_multiple, pack_size, max_quantity, and below-MOQ policy.
 * NEVER mutates/auto-rounds the input quantity (§5.2, §8.3).
 */
export function validateQuantityPolicy(params: {
  moq: MoqPolicy;
  quantity: number;
}): QuantityValidationResult {
  const { moq, quantity } = params;
  const minQ = Math.max(1, Math.floor(moq.minimumQuantity));
  const step = Math.max(1, Math.floor(moq.orderMultiple || 1));
  const pack = Math.max(1, Math.floor(moq.packSize || 1));
  const effectiveStep = pack > step && pack % step === 0 ? pack : step;

  const isPositiveInt = Number.isFinite(quantity) && quantity > 0 && Number.isInteger(quantity);
  const safeQty = Number.isFinite(quantity) ? quantity : 0;

  if (!isPositiveInt) {
    return {
      valid: false,
      quantity: safeQty,
      unitOfMeasure: moq.unitOfMeasure,
      minimumQuantity: minQ,
      orderMultiple: step,
      packSize: pack,
      maxQuantity: moq.maxQuantity,
      belowMoq: true,
      invalidMultiple: false,
      aboveMax: false,
      canRequestException: moq.belowMoqPolicy === 'allow_exception_rfq',
      directEligible: false,
      rfqEligible: moq.belowMoqPolicy === 'allow_exception_rfq',
      nearestValidLower: minQ,
      nearestValidHigher: minQ,
      reasonId: `Masukkan jumlah bilangan bulat positif dalam satuan ${moq.unitOfMeasure}.`,
      reasonEn: `Enter a positive whole quantity in ${moq.unitOfMeasure}.`,
    };
  }

  const belowMoq = quantity < minQ;
  const aboveMax = typeof moq.maxQuantity === 'number' && quantity > moq.maxQuantity;

  // Check multiple relative to MOQ or pack multiple
  const remainderAfterMoq = (quantity - minQ) % step;
  const packRemainder = pack > 1 ? quantity % pack : 0;
  const invalidMultiple = !belowMoq && (remainderAfterMoq !== 0 || packRemainder !== 0);

  // Suggest valid nearest quantities without modifying user input
  let nearestValidHigher = minQ;
  let nearestValidLower = minQ;
  if (belowMoq) {
    nearestValidLower = minQ;
    nearestValidHigher = minQ;
  } else if (invalidMultiple) {
    const unitStep = effectiveStep;
    const baseOffset = pack > 1 ? 0 : minQ;
    const stepsAbove = Math.ceil((quantity - baseOffset) / unitStep);
    const stepsBelow = Math.floor((quantity - baseOffset) / unitStep);
    nearestValidHigher = Math.max(minQ, baseOffset + stepsAbove * unitStep);
    nearestValidLower = Math.max(minQ, baseOffset + stepsBelow * unitStep);
  } else {
    nearestValidLower = quantity;
    nearestValidHigher = quantity;
  }

  const canRequestException = belowMoq && moq.belowMoqPolicy === 'allow_exception_rfq';

  if (belowMoq) {
    return {
      valid: false,
      quantity,
      unitOfMeasure: moq.unitOfMeasure,
      minimumQuantity: minQ,
      orderMultiple: step,
      packSize: pack,
      maxQuantity: moq.maxQuantity,
      belowMoq: true,
      invalidMultiple: false,
      aboveMax,
      canRequestException,
      directEligible: false,
      rfqEligible: true,
      nearestValidLower,
      nearestValidHigher,
      reasonId: canRequestException
        ? `Jumlah ini di bawah minimum order standar (${minQ} ${moq.unitOfMeasure}). Anda dapat mengajukan pengecualian untuk ditinjau melalui RFQ.`
        : `Jumlah di bawah minimum order (${minQ} ${moq.unitOfMeasure}). Pembelian langsung tidak tersedia di bawah MOQ ini.`,
      reasonEn: canRequestException
        ? `Below standard MOQ (${minQ} ${moq.unitOfMeasure}). You can submit an exception request via RFQ.`
        : `Below MOQ (${minQ} ${moq.unitOfMeasure}). Direct purchase is not permitted below this minimum.`,
    };
  }

  if (invalidMultiple) {
    const multLabel = pack > 1 ? pack : step;
    return {
      valid: false,
      quantity,
      unitOfMeasure: moq.unitOfMeasure,
      minimumQuantity: minQ,
      orderMultiple: step,
      packSize: pack,
      maxQuantity: moq.maxQuantity,
      belowMoq: false,
      invalidMultiple: true,
      aboveMax,
      canRequestException: false,
      directEligible: false,
      rfqEligible: true,
      nearestValidLower,
      nearestValidHigher,
      reasonId: `Jumlah harus mengikuti kelipatan ${multLabel} ${moq.unitOfMeasure} (contoh valid terdekat: ${nearestValidLower} atau ${nearestValidHigher} ${moq.unitOfMeasure}).`,
      reasonEn: `Quantity must be in multiples of ${multLabel} ${moq.unitOfMeasure} (nearest valid: ${nearestValidLower} or ${nearestValidHigher} ${moq.unitOfMeasure}).`,
    };
  }

  if (aboveMax && typeof moq.maxQuantity === 'number') {
    return {
      valid: false,
      quantity,
      unitOfMeasure: moq.unitOfMeasure,
      minimumQuantity: minQ,
      orderMultiple: step,
      packSize: pack,
      maxQuantity: moq.maxQuantity,
      belowMoq: false,
      invalidMultiple: false,
      aboveMax: true,
      canRequestException: false,
      directEligible: false,
      rfqEligible: true,
      nearestValidLower: moq.maxQuantity,
      nearestValidHigher: moq.maxQuantity,
      reasonId: `Jumlah melebihi batas pembelian langsung (${moq.maxQuantity} ${moq.unitOfMeasure}). Gunakan jalur RFQ untuk volume besar.`,
      reasonEn: `Quantity exceeds direct purchase limit (${moq.maxQuantity} ${moq.unitOfMeasure}). Please submit an RFQ for bulk allocation.`,
    };
  }

  return {
    valid: true,
    quantity,
    unitOfMeasure: moq.unitOfMeasure,
    minimumQuantity: minQ,
    orderMultiple: step,
    packSize: pack,
    maxQuantity: moq.maxQuantity,
    belowMoq: false,
    invalidMultiple: false,
    aboveMax: false,
    canRequestException: false,
    directEligible: true,
    rfqEligible: true,
    nearestValidLower: quantity,
    nearestValidHigher: quantity,
    reasonId: null,
    reasonEn: null,
  };
}

const FORBIDDEN_CUSTOMER_KEYS = new Set([
  'supplierCompany',
  'supplierBasePrice',
  'feePercent',
  'cogs',
  'margin',
  'grossMarginPct',
  'rawSupplierQuote',
  'internalNote',
  'originOrVendor',
  'defaultPurchaseUsdPerMt',
  'minGrossMarginPct',
]);

/**
 * Recursively strips confidential supplier, COGS, margin, and internal sourcing keys
 * from any external customer-facing API or UI payload (S-02).
 */
export function stripForbiddenCommercialFields<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripForbiddenCommercialFields(item)) as unknown as T;
  }
  if (input !== null && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (FORBIDDEN_CUSTOMER_KEYS.has(key)) continue;
      out[key] = stripForbiddenCommercialFields(value);
    }
    return out as T;
  }
  return input;
}

export function toPublicCustomerProduct(product: PublicCatalogProduct): PublicCatalogProduct {
  return stripForbiddenCommercialFields({ ...product });
}
