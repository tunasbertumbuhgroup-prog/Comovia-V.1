import type {
  AdvancedCommercialTerms,
  AgreementStatus,
  BenchmarkRow,
  CatalogueState,
  ComparabilityTier,
  HubCatalogueProduct,
  HubConversation,
  HubOrderRecord,
  HubRfqInvitation,
  InternalConsoleRole,
  PartnerAgreementRecord,
  PriceRecordLifecycle,
  SignatureEvent,
  SupplierApplicationStatus,
  SupplierPriceOffer,
  PartnerTeamMember,
  SupplierTeamRole,
} from '../../types/partnerHub';

const ALLOWED_APPLICATION_TRANSITIONS: Record<SupplierApplicationStatus, SupplierApplicationStatus[]> = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['UNDER_REVIEW', 'NEEDS_REVISION'],
  UNDER_REVIEW: ['NEEDS_REVISION', 'DUE_DILIGENCE', 'CONDITIONAL_APPROVAL', 'APPROVED', 'REJECTED'],
  NEEDS_REVISION: ['RESUBMITTED'],
  RESUBMITTED: ['UNDER_REVIEW', 'NEEDS_REVISION', 'APPROVED', 'REJECTED'],
  DUE_DILIGENCE: ['CONDITIONAL_APPROVAL', 'APPROVED', 'REJECTED', 'NEEDS_REVISION'],
  CONDITIONAL_APPROVAL: ['APPROVED', 'NEEDS_REVISION', 'REJECTED'],
  APPROVED: ['AGREEMENT_PREPARATION', 'SUSPENDED'],
  REJECTED: [],
  AGREEMENT_PREPARATION: ['INTERNAL_SIGNATURE', 'SUSPENDED'],
  INTERNAL_SIGNATURE: ['PARTNER_SIGNATURE', 'SUSPENDED'],
  PARTNER_SIGNATURE: ['ACTIVE', 'SUSPENDED'],
  ACTIVE: ['SUSPENDED'],
  SUSPENDED: ['ACTIVE', 'UNDER_REVIEW'],
};

export function canTransitionApplicationStatus(
  current: SupplierApplicationStatus,
  next: SupplierApplicationStatus
): boolean {
  if (current === next) return false;
  return ALLOWED_APPLICATION_TRANSITIONS[current]?.includes(next) ?? false;
}

export interface SeparationOfDutiesInput {
  submitterUserId: string;
  reviewerUserId: string;
  requireSeparation?: boolean;
}

export function checkSeparationOfDuties(input: SeparationOfDutiesInput): {
  allowed: boolean;
  reason?: string;
} {
  const enforce = input.requireSeparation ?? true;
  if (enforce && input.submitterUserId && input.reviewerUserId && input.submitterUserId === input.reviewerUserId) {
    return {
      allowed: false,
      reason: 'Separation-of-duties policy prohibits the submitter from approving their own submission.',
    };
  }
  return { allowed: true };
}

export function canTransitionCatalogueState(
  current: CatalogueState,
  next: CatalogueState,
  actorType: 'supplier' | 'system' | 'internal_reviewer' | 'catalogue_publisher',
  hasSupplierConfirmedDraft = false
): { allowed: boolean; reason?: string } {
  if (current === 'AI_PROCESSING' && next === 'SUPPLIER_REVIEW' && actorType === 'system') {
    return { allowed: true };
  }
  if (
    (current === 'DRAFT' || current === 'SUPPLIER_REVIEW' || current === 'NEEDS_REVISION') &&
    next === 'SUBMITTED'
  ) {
    if (actorType !== 'supplier') {
      return { allowed: false, reason: 'Only an authorized supplier user can submit a draft for review.' };
    }
    if (current === 'SUPPLIER_REVIEW' && !hasSupplierConfirmedDraft) {
      return {
        allowed: false,
        reason: 'Supplier confirmation of AI-extracted draft fields is mandatory before submission (AT-06).',
      };
    }
    return { allowed: true };
  }
  if (current === 'SUBMITTED' && next === 'INTERNAL_REVIEW' && (actorType === 'internal_reviewer' || actorType === 'catalogue_publisher')) {
    return { allowed: true };
  }
  if (
    (current === 'INTERNAL_REVIEW' || current === 'SUBMITTED') &&
    (next === 'APPROVED_INTERNAL' || next === 'NEEDS_REVISION') &&
    (actorType === 'internal_reviewer' || actorType === 'catalogue_publisher')
  ) {
    return { allowed: true };
  }
  if (next === 'PUBLISHED') {
    if (actorType !== 'catalogue_publisher') {
      return { allowed: false, reason: 'Only an authorized internal catalogue publisher may publish a product.' };
    }
    if (current !== 'APPROVED_INTERNAL') {
      return {
        allowed: false,
        reason: 'Unapproved catalogue items cannot bypass Approved Internal before publication.',
      };
    }
    return { allowed: true };
  }
  if (next === 'SUSPENDED' && (actorType === 'internal_reviewer' || actorType === 'catalogue_publisher')) {
    return { allowed: true };
  }
  if (next === 'ARCHIVED' && (actorType === 'supplier' || actorType === 'internal_reviewer' || actorType === 'catalogue_publisher')) {
    return { allowed: true };
  }
  return { allowed: false, reason: `Invalid catalogue transition from ${current} to ${next}.` };
}

export function canCatalogueSubmitToReview(product: HubCatalogueProduct): {
  allowed: boolean;
  reason?: string;
} {
  if (!product.productMasterName.trim()) {
    return { allowed: false, reason: 'Product name is required.' };
  }
  if (!product.unit.trim()) {
    return { allowed: false, reason: 'Product unit is required.' };
  }
  if (product.provenanceFields.length > 0) {
    const unconfirmed = product.provenanceFields.filter((f) => f.flaggedForReview && !f.supplierConfirmed);
    if (unconfirmed.length > 0) {
      return {
        allowed: false,
        reason: `Confirm ${unconfirmed.length} flagged AI-extracted field(s) before submitting.`,
      };
    }
  }
  return { allowed: true };
}

export interface PriceSubmissionValidationInput {
  catalogueProductId: string;
  finalOfferedPrice: number;
  currency: string;
  priceUnit: string;
  advancedTerms?: AdvancedCommercialTerms;
  rfqRequiredAdvancedFields?: Array<keyof AdvancedCommercialTerms>;
  allowZeroSampleException?: boolean;
}

export function validatePriceSubmission(input: PriceSubmissionValidationInput): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!input.catalogueProductId.trim()) {
    errors.push('Select a product or variant from your catalogue.');
  }
  if (
    typeof input.finalOfferedPrice !== 'number' ||
    Number.isNaN(input.finalOfferedPrice) ||
    (!input.allowZeroSampleException && input.finalOfferedPrice <= 0) ||
    input.finalOfferedPrice < 0
  ) {
    errors.push('Final offered price must be a positive number.');
  }
  if (!['IDR', 'USD', 'EUR', 'SGD'].includes(input.currency)) {
    errors.push('Select a valid ISO 4217 currency.');
  }
  if (!input.priceUnit.trim()) {
    errors.push('Select a standardized price unit.');
  }

  // Only validate advanced fields when explicitly required by a specific RFQ rule
  if (input.rfqRequiredAdvancedFields && input.rfqRequiredAdvancedFields.length > 0) {
    for (const reqField of input.rfqRequiredAdvancedFields) {
      const val = input.advancedTerms?.[reqField];
      if (val === undefined || val === null || val === '') {
        errors.push(`RFQ conditionally requires field: ${String(reqField)}.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

const FX_TO_USD_RATES: Record<SupplierPriceOffer['currency'], number> = {
  USD: 1,
  IDR: 1 / 16200,
  EUR: 1.08,
  SGD: 0.74,
};

const UNIT_CONVERSION_TO_KG: Record<string, number> = {
  kg: 1,
  gram: 0.001,
  g: 0.001,
  mt: 1000,
  ton: 1000,
  quintal: 100,
};

export function evaluateComparabilityAndNormalize(
  offer: SupplierPriceOffer,
  targetUnit = 'kg',
  targetIncoterm: AdvancedCommercialTerms['incoterm'] | undefined = 'FOB',
  supplierName = 'Anonymous Supplier'
): BenchmarkRow {
  const rate = FX_TO_USD_RATES[offer.currency] ?? 1;
  const fxSourceDate = '2026-12-28 (BI/Treasury Reference Snapshot)';
  const rawUnitKey = offer.priceUnit.trim().toLowerCase();
  const targetUnitKey = targetUnit.trim().toLowerCase();

  const adjustmentNotes: string[] = [];
  let comparabilityTier: ComparabilityTier = 'EXACT_MATCH';
  let normalizedUsdPerBaseUnit: number | null = null;

  if (rawUnitKey === targetUnitKey) {
    normalizedUsdPerBaseUnit = Number((offer.finalOfferedPrice * rate).toFixed(4));
  } else if (UNIT_CONVERSION_TO_KG[rawUnitKey] && UNIT_CONVERSION_TO_KG[targetUnitKey]) {
    const ratio = UNIT_CONVERSION_TO_KG[rawUnitKey] / UNIT_CONVERSION_TO_KG[targetUnitKey];
    normalizedUsdPerBaseUnit = Number(((offer.finalOfferedPrice * rate) / ratio).toFixed(4));
    adjustmentNotes.push(`Unit converted (${offer.priceUnit} -> ${targetUnit})`);
    comparabilityTier = 'ADJUSTED_MATCH';
  } else {
    comparabilityTier = 'REFERENCE_ONLY';
    adjustmentNotes.push(`Non-convertible unit (${offer.priceUnit} vs ${targetUnit})`);
  }

  if (targetIncoterm && offer.advancedTerms.incoterm && offer.advancedTerms.incoterm !== targetIncoterm) {
    if (comparabilityTier === 'EXACT_MATCH') comparabilityTier = 'ADJUSTED_MATCH';
    adjustmentNotes.push(
      `Delivery basis differs (${offer.advancedTerms.incoterm} vs ${targetIncoterm}); do not treat as landed cost without missing components`
    );
  } else if (targetIncoterm && !offer.advancedTerms.incoterm) {
    comparabilityTier = comparabilityTier === 'EXACT_MATCH' ? 'ADJUSTED_MATCH' : comparabilityTier;
    adjustmentNotes.push('No delivery basis (Incoterm) declared in Basic price mode');
  }

  if (offer.currency !== 'USD') {
    adjustmentNotes.push(`FX normalized from ${offer.currency} at ${rate.toFixed(6)} USD/${offer.currency}`);
  }

  return {
    offerId: offer.id,
    organizationId: offer.organizationId,
    supplierName,
    productLabel: `${offer.productLabel} · ${offer.variantLabel}`,
    rawPrice: offer.finalOfferedPrice,
    currency: offer.currency,
    unit: offer.priceUnit,
    normalizedUsdPerBaseUnit,
    comparabilityTier,
    adjustmentNotes,
    outlierFlagged: false,
    fxSourceDate,
    fxRateUsed: rate,
  };
}

export function flagBenchmarkOutliers(rows: BenchmarkRow[]): BenchmarkRow[] {
  const numericComparable = rows
    .filter((r) => r.comparabilityTier !== 'REFERENCE_ONLY' && r.normalizedUsdPerBaseUnit !== null)
    .map((r) => r.normalizedUsdPerBaseUnit as number)
    .sort((a, b) => a - b);

  if (numericComparable.length < 3) {
    return rows;
  }

  const mid = Math.floor(numericComparable.length / 2);
  const median =
    numericComparable.length % 2 === 0
      ? (numericComparable[mid - 1] + numericComparable[mid]) / 2
      : numericComparable[mid];

  return rows.map((row) => {
    if (row.comparabilityTier === 'REFERENCE_ONLY' || row.normalizedUsdPerBaseUnit === null || median <= 0) {
      return row;
    }
    const deviationRatio = Math.abs(row.normalizedUsdPerBaseUnit - median) / median;
    return {
      ...row,
      outlierFlagged: deviationRatio > 0.35,
    };
  });
}

export function verifyAgreementSignatureAction(
  agreement: PartnerAgreementRecord,
  event: Omit<SignatureEvent, 'id' | 'signedAt'>
): { valid: boolean; nextStatus?: AgreementStatus; error?: string } {
  if (event.stampImageOnly) {
    return {
      valid: false,
      error: 'A scanned stamp image alone is never a certified electronic signature (MFS Section 10.5).',
    };
  }
  if (!event.explicitConsentConfirmed) {
    return {
      valid: false,
      error: 'Signer must explicitly review and consent to the exact document version.',
    };
  }
  if (event.versionNumber !== agreement.versionNumber || event.versionHash !== agreement.versionHash) {
    return {
      valid: false,
      error: 'Signature version hash does not match current immutable agreement version.',
    };
  }
  if (agreement.blockingMissingVariables.length > 0) {
    return {
      valid: false,
      error: `Cannot sign while mandatory merge variables are missing: ${agreement.blockingMissingVariables.join(', ')}.`,
    };
  }

  const existingParties = new Set(agreement.signatures.map((s) => s.signerParty));
  existingParties.add(event.signerParty);

  const hasInternal = existingParties.has('internal');
  const hasPartner = existingParties.has('partner');

  if (hasInternal && hasPartner) {
    return { valid: true, nextStatus: 'EXECUTED' };
  }
  if (hasInternal && !hasPartner) {
    return { valid: true, nextStatus: 'AWAITING_PARTNER_SIGNATURE' };
  }
  return { valid: true, nextStatus: 'PARTIALLY_SIGNED' };
}

export type PartnerPermissionAction =
  | 'view_org_overview'
  | 'edit_company_profile'
  | 'manage_team_invitations'
  | 'transfer_ownership'
  | 'upload_legal_documents'
  | 'view_restricted_bank_legal'
  | 'manage_catalogue_drafts'
  | 'submit_private_price'
  | 'respond_rfq'
  | 'update_order_logistics'
  | 'respond_quality_capa'
  | 'sign_partner_agreement'
  | 'publish_public_catalogue'
  | 'view_internal_benchmarks';

const SUPPLIER_ROLE_PERMISSIONS: Record<SupplierTeamRole, PartnerPermissionAction[]> = {
  organization_owner: [
    'view_org_overview',
    'edit_company_profile',
    'manage_team_invitations',
    'transfer_ownership',
    'upload_legal_documents',
    'view_restricted_bank_legal',
    'manage_catalogue_drafts',
    'submit_private_price',
    'respond_rfq',
    'update_order_logistics',
    'respond_quality_capa',
    'sign_partner_agreement',
  ],
  company_admin: [
    'view_org_overview',
    'edit_company_profile',
    'manage_team_invitations',
    'upload_legal_documents',
    'manage_catalogue_drafts',
    'submit_private_price',
    'respond_rfq',
    'update_order_logistics',
    'respond_quality_capa',
  ],
  sales_commercial: [
    'view_org_overview',
    'manage_catalogue_drafts',
    'submit_private_price',
    'respond_rfq',
  ],
  quality_manager: [
    'view_org_overview',
    'manage_catalogue_drafts',
    'respond_quality_capa',
  ],
  logistics: [
    'view_org_overview',
    'update_order_logistics',
  ],
  finance: [
    'view_org_overview',
    'view_restricted_bank_legal',
  ],
  document_manager: [
    'view_org_overview',
    'upload_legal_documents',
  ],
  read_only_member: ['view_org_overview'],
};

const INTERNAL_ROLE_PERMISSIONS: Record<InternalConsoleRole, PartnerPermissionAction[]> = {
  super_admin: [
    'view_org_overview',
    'edit_company_profile',
    'manage_team_invitations',
    'upload_legal_documents',
    'view_restricted_bank_legal',
    'manage_catalogue_drafts',
    'publish_public_catalogue',
    'view_internal_benchmarks',
  ],
  onboarding_verifier: ['view_org_overview', 'view_restricted_bank_legal'],
  compliance_reviewer: ['view_org_overview', 'view_restricted_bank_legal'],
  legal_contract_reviewer: ['view_org_overview', 'view_restricted_bank_legal'],
  catalogue_editor: ['view_org_overview', 'manage_catalogue_drafts', 'publish_public_catalogue'],
  commercial_pricing_analyst: ['view_org_overview', 'view_internal_benchmarks'],
  procurement_rfq_manager: ['view_org_overview', 'view_internal_benchmarks'],
  operations_logistics_manager: ['view_org_overview', 'update_order_logistics'],
  quality_inspector: ['view_org_overview', 'respond_quality_capa'],
  partner_support_agent: ['view_org_overview'],
};

export function authorizePartnerAction(params: {
  actorType: 'supplier' | 'internal';
  actorOrgId?: string;
  targetOrgId: string;
  supplierRole?: SupplierTeamRole;
  internalRole?: InternalConsoleRole;
  action: PartnerPermissionAction;
}): { allowed: boolean; reason?: string } {
  if (params.actorType === 'supplier') {
    if (!params.actorOrgId || params.actorOrgId !== params.targetOrgId) {
      return {
        allowed: false,
        reason: 'Cross-tenant access denied: organization membership does not match target record (AT-16).',
      };
    }
    const role = params.supplierRole;
    if (!role) {
      return { allowed: false, reason: 'Deny by default: no verified supplier role assigned.' };
    }
    const perms = SUPPLIER_ROLE_PERMISSIONS[role] ?? [];
    if (!perms.includes(params.action)) {
      return {
        allowed: false,
        reason: `Role "${role}" is not permitted to perform "${params.action}" (AT-17).`,
      };
    }
    return { allowed: true };
  }

  const iRole = params.internalRole;
  if (!iRole) {
    return { allowed: false, reason: 'Deny by default: internal role required.' };
  }
  const perms = INTERNAL_ROLE_PERMISSIONS[iRole] ?? [];
  if (!perms.includes(params.action)) {
    return {
      allowed: false,
      reason: `Internal role "${iRole}" lacks permission "${params.action}".`,
    };
  }
  return { allowed: true };
}

export function scopeOffersForActor(
  offers: SupplierPriceOffer[],
  actor: { type: 'supplier'; orgId: string; memberRole: SupplierTeamRole } | { type: 'internal'; internalRole: InternalConsoleRole }
): SupplierPriceOffer[] {
  if (actor.type === 'internal') {
    return offers;
  }
  // Quality/logistics/document/read-only members cannot inspect commercial pricing unless granted
  if (!authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: actor.orgId,
    targetOrgId: actor.orgId,
    supplierRole: actor.memberRole,
    action: 'submit_private_price',
  }).allowed && actor.memberRole !== 'finance' && actor.memberRole !== 'organization_owner') {
    return [];
  }
  return offers.filter((o) => o.organizationId === actor.orgId);
}

export function scopeOrdersForOrg(orders: HubOrderRecord[], actorOrgId: string): HubOrderRecord[] {
  return orders.filter((o) => o.organizationId === actorOrgId);
}

export function scopeRfqsForOrg(rfqs: HubRfqInvitation[], actorOrgId: string): HubRfqInvitation[] {
  return rfqs.filter((r) => r.invitedOrgIds.includes(actorOrgId));
}

export function scopeConversationsForUser(
  conversations: HubConversation[],
  actorOrgId: string,
  userEmail: string
): HubConversation[] {
  const cleanEmail = userEmail.trim().toLowerCase();
  return conversations.filter(
    (c) =>
      c.organizationId === actorOrgId &&
      c.participantEmails.some((p) => p.trim().toLowerCase() === cleanEmail)
  );
}

export function filterActiveMemberships(members: PartnerTeamMember[], userEmail: string): PartnerTeamMember[] {
  const cleanEmail = userEmail.trim().toLowerCase();
  return members.filter((m) => m.status === 'active' && m.email.trim().toLowerCase() === cleanEmail);
}
