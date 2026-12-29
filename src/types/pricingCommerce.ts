export type PricingVisibilityMode =
  | 'PUBLIC_FIXED'
  | 'STARTING_FROM'
  | 'INDICATIVE_RANGE'
  | 'REQUEST_QUOTE'
  | 'ACCOUNT_PRICE';

export type MarketCode = 'ID_DOMESTIC' | 'GLOBAL_EXPORT';

export type CurrencyCode = 'IDR' | 'USD';

export type ApprovalState = 'APPROVED' | 'DRAFT' | 'REJECTED';

export type TaxFreightStatus =
  | 'EXCLUDED'
  | 'INCLUDED'
  | 'TO_BE_CONFIRMED'
  | 'NOT_APPLICABLE';

export type BelowMoqPolicy = 'block_direct' | 'allow_exception_rfq';

export type TransactionPath = 'direct' | 'rfq';

export type CustomerSegment = 'guest' | 'b2c' | 'b2b' | 'contract_b2b';

export type CustomerRfqStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'NEED_INFORMATION'
  | 'QUOTATION_READY'
  | 'QUOTATION_EXPIRED'
  | 'CLOSED'
  | 'CANCELLED';

export type QuotationRevisionStatus =
  | 'QUOTATION_READY'
  | 'SUPERSEDED'
  | 'ACCEPTED'
  | 'REVISION_REQUESTED'
  | 'DECLINED'
  | 'QUOTATION_EXPIRED';

export type DirectOrderStatus =
  | 'PENDING_CONFIRMATION'
  | 'AWAITING_PAYMENT'
  | 'PAYMENT_CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUND_PENDING'
  | 'REFUNDED';

export interface MoqPolicy {
  minimumQuantity: number;
  unitOfMeasure: string;
  orderMultiple: number;
  packSize?: number;
  maxQuantity?: number;
  moqNoteId: string;
  moqNoteEn: string;
  belowMoqPolicy: BelowMoqPolicy;
}

export interface ProductVariantSpec {
  variantId: string;
  sku: string;
  labelId: string;
  labelEn: string;
  grade: string;
  packaging: string;
  unitOfMeasure: string;
  eligibleMarkets: MarketCode[];
  moq: MoqPolicy;
  attributes: Array<{ label: string; value: string }>;
}

export interface VolumeTier {
  id: string;
  minQty: number;
  maxQty?: number;
  unitOfMeasure: string;
  currency: CurrencyCode;
  unitAmount: number | null;
  displayNoteId: string;
  displayNoteEn: string;
  allowedAccountId?: string;
  validUntil: string;
  approvalState: ApprovalState;
}

export interface PricingRuleRecord {
  ruleId: string;
  productId: string;
  variantId?: string;
  categoryKey?: string;
  market: MarketCode;
  mode: PricingVisibilityMode;
  directPurchaseEnabled: boolean;
  currency: CurrencyCode;
  priceUnit: string;
  fixedAmount?: number;
  startingFromAmount?: number;
  rangeMinAmount?: number;
  rangeMaxAmount?: number;
  allowedAccountId?: string;
  validFrom: string;
  validUntil: string;
  lastVerifiedAt: string;
  approvalState: ApprovalState;
  taxStatus: TaxFreightStatus;
  freightStatus: TaxFreightStatus;
  validityContextId: string;
  validityContextEn: string;
  volumeTiers?: VolumeTier[];
}

export interface CustomerAccountContext {
  isAuthenticated: boolean;
  customerId: string | null;
  accountId: string | null;
  companyName?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  segment: CustomerSegment;
  approvedAccountIds: string[];
}

export interface ResolvedPriceDisplay {
  productId: string;
  variantId: string;
  market: MarketCode;
  mode: PricingVisibilityMode;
  ruleId: string | null;
  directPurchaseEligible: boolean;
  rfqEligible: boolean;
  currency: CurrencyCode;
  priceUnit: string;
  fixedAmount: number | null;
  startingFromAmount: number | null;
  rangeMinAmount: number | null;
  rangeMaxAmount: number | null;
  validFrom: string | null;
  validUntil: string | null;
  lastVerifiedAt: string | null;
  taxStatus: TaxFreightStatus;
  freightStatus: TaxFreightStatus;
  validityContextId: string;
  validityContextEn: string;
  headlineId: string;
  headlineEn: string;
  guidanceId: string;
  guidanceEn: string;
  numericLocked: boolean;
  isExpiredOrInvalidFallback: boolean;
  isNonBindingIndicative: boolean;
  approvedVolumeTiers: VolumeTier[];
}

export interface QuantityValidationResult {
  valid: boolean;
  quantity: number;
  unitOfMeasure: string;
  minimumQuantity: number;
  orderMultiple: number;
  packSize: number;
  maxQuantity?: number;
  belowMoq: boolean;
  invalidMultiple: boolean;
  aboveMax: boolean;
  canRequestException: boolean;
  directEligible: boolean;
  rfqEligible: boolean;
  nearestValidLower: number;
  nearestValidHigher: number;
  reasonId: string | null;
  reasonEn: string | null;
}

export interface PublicCatalogProduct {
  productId: string;
  sku: string;
  name: string;
  categoryKey: string;
  categoryLabel: string;
  division: 'commodities' | 'fmcg' | 'tech' | 'future';
  summaryId: string;
  summaryEn: string;
  verifiedOrigin: string;
  verifiedCertifications: string[];
  leadTimeNoteId: string;
  leadTimeNoteEn: string;
  imageUrl: string;
  defaultMode: PricingVisibilityMode;
  variants: ProductVariantSpec[];
  published: boolean;
  isDemo: boolean;
  updatedAt: string;
}

export interface CartLineItem {
  lineId: string;
  lane: TransactionPath;
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  grade: string;
  packaging: string;
  market: MarketCode;
  quantity: number;
  unitOfMeasure: string;
  moqQuantity: number;
  orderMultiple: number;
  modeAtAdd: PricingVisibilityMode;
  currentMode: PricingVisibilityMode;
  currency: CurrencyCode;
  snapshotUnitPrice: number | null;
  currentUnitPrice: number | null;
  lineTotal: number | null;
  isExceptionRequest: boolean;
  exceptionReason?: string;
  notes?: string;
  priceChanged: boolean;
  priceChangeConfirmed: boolean;
  shiftedFromDirectToRfq: boolean;
  isExpiredOrUnavailable: boolean;
  quantityValidation: QuantityValidationResult;
  updatedAt: string;
}

export interface DualPathCartState {
  ownerKey: string;
  directLines: CartLineItem[];
  rfqLines: CartLineItem[];
  updatedAt: string;
}

export interface CurrencySubtotal {
  currency: CurrencyCode;
  amount: number;
  lineCount: number;
}

export interface DualPathCartSummary {
  directCount: number;
  rfqCount: number;
  totalItems: number;
  directSubtotals: CurrencySubtotal[];
  rfqDisplayLabel: 'Akan dikutip';
  hasUnconfirmedPriceChanges: boolean;
  hasInvalidDirectQuantities: boolean;
  canProceedToDirectCheckout: boolean;
  canProceedToRfq: boolean;
}

export interface MultiLineRfqRow {
  rowId: string;
  productId: string;
  productName: string;
  variantId: string;
  gradeOrVariant: string;
  packaging: string;
  quantity: number | null;
  unitOfMeasure: string;
  isBelowMoqException: boolean;
  targetSpecsOrNotes: string;
}

export interface CustomerRfqAttachment {
  id: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
  mimeType: string;
  scanStatus: 'clean_client_validated' | 'rejected';
}

export interface CustomerRfqRecord {
  rfqId: string;
  referenceNumber: string;
  idempotencyKey: string;
  customerAccountId: string;
  isGuestSubmission: boolean;
  status: CustomerRfqStatus;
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
  slaNoteId: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationLineItem {
  lineId: string;
  productId: string;
  productName: string;
  variantLabel: string;
  grade: string;
  specifications: string;
  quantity: number;
  unitOfMeasure: string;
  packaging: string;
  currency: CurrencyCode;
  unitPrice: number;
  priceBasis: string;
  lineSubtotal: number;
  moqFulfilled: boolean;
  approvedMoqExceptionNote?: string;
}

export interface QuotationRevision {
  revisionId: string;
  revisionNumber: number;
  revisionCode: string;
  status: QuotationRevisionStatus;
  issuedAt: string;
  validFrom: string;
  validUntil: string;
  currency: CurrencyCode;
  lines: QuotationLineItem[];
  subtotalAmount: number;
  taxStatus: TaxFreightStatus;
  taxAmountOrNote: string;
  freightStatus: TaxFreightStatus;
  freightAmountOrNote: string;
  paymentTerms: string;
  deliveryTerms: string;
  estimatedLeadTime: string;
  destinationAssumption: string;
  approvedDocumentNames: string[];
  customerResponseNote?: string;
  customerRespondedAt?: string;
}

export interface CustomerQuotationRecord {
  quotationId: string;
  quotationNumber: string;
  rfqReference: string;
  customerAccountId: string;
  customerCompanyName: string;
  customerContactName: string;
  activeRevisionId: string;
  status: CustomerRfqStatus;
  revisions: QuotationRevision[];
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DirectPaymentMethodCode =
  | 'BANK_TRANSFER_VERIFIED'
  | 'HOSTED_VA_GATEWAY'
  | 'CORPORATE_INVOICE_APPROVED';

export interface DirectCheckoutSubmission {
  idempotencyKey: string;
  customerAccountId: string;
  isGuestCheckout: boolean;
  market: MarketCode;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  companyName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingCountry: string;
  shippingMethodLabel: string;
  paymentMethod: DirectPaymentMethodCode;
  termsAccepted: boolean;
  confirmedPriceShiftLineIds: string[];
  lines: CartLineItem[];
}

export interface DirectOrderRecord {
  orderId: string;
  orderNumber: string;
  idempotencyKey: string;
  customerAccountId: string;
  status: DirectOrderStatus;
  market: MarketCode;
  currencyTotals: CurrencySubtotal[];
  lines: Array<{
    lineId: string;
    productId: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    unitOfMeasure: string;
    currency: CurrencyCode;
    unitPriceSnapshot: number;
    lineTotal: number;
  }>;
  taxDisclosure: string;
  freightDisclosure: string;
  paymentMethod: DirectPaymentMethodCode;
  paymentInstructionId: string;
  shippingAddressSummary: string;
  contactSummary: {
    name: string;
    email: string;
    phone: string;
    companyName: string;
  };
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}
