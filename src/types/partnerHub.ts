export type FieldRequirementTag = 'M' | 'C' | 'O' | 'A' | 'S' | 'R';

export type OrganizationLegalType =
  | 'individual'
  | 'cooperative'
  | 'pt'
  | 'cv'
  | 'foundation'
  | 'partnership'
  | 'other_lawful';

export type PartnerCategory =
  | 'supplier'
  | 'manufacturer'
  | 'producer'
  | 'distributor'
  | 'exporter_importer'
  | 'strategic_service';

export type SupplierTeamRole =
  | 'organization_owner'
  | 'company_admin'
  | 'sales_commercial'
  | 'quality_manager'
  | 'logistics'
  | 'finance'
  | 'document_manager'
  | 'read_only_member';

export type InternalConsoleRole =
  | 'super_admin'
  | 'onboarding_verifier'
  | 'compliance_reviewer'
  | 'legal_contract_reviewer'
  | 'catalogue_editor'
  | 'commercial_pricing_analyst'
  | 'procurement_rfq_manager'
  | 'operations_logistics_manager'
  | 'quality_inspector'
  | 'partner_support_agent';

export type SupplierApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'NEEDS_REVISION'
  | 'RESUBMITTED'
  | 'DUE_DILIGENCE'
  | 'CONDITIONAL_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'AGREEMENT_PREPARATION'
  | 'INTERNAL_SIGNATURE'
  | 'PARTNER_SIGNATURE'
  | 'ACTIVE'
  | 'SUSPENDED';

export type DocumentCategoryGroup =
  | 'legal_entity'
  | 'certificate'
  | 'agreement'
  | 'transaction_record'
  | 'supporting_evidence';

export type DocumentVerificationStatus =
  | 'PENDING_SCAN'
  | 'QUARANTINED'
  | 'UPLOADED'
  | 'VERIFIED'
  | 'REVISION_REQUIRED'
  | 'REJECTED'
  | 'EXPIRED';

export type AgreementStatus =
  | 'DRAFT'
  | 'INTERNAL_REVIEW'
  | 'AWAITING_INTERNAL_SIGNATURE'
  | 'AWAITING_PARTNER_SIGNATURE'
  | 'PARTIALLY_SIGNED'
  | 'EXECUTED'
  | 'DECLINED'
  | 'VOIDED'
  | 'SUPERSEDED'
  | 'EXPIRED_TERMINATED';

export type CatalogueSubmissionMode = 'AI_UPLOAD' | 'MANUAL' | 'HYBRID';

export type CatalogueState =
  | 'DRAFT'
  | 'AI_PROCESSING'
  | 'SUPPLIER_REVIEW'
  | 'SUBMITTED'
  | 'INTERNAL_REVIEW'
  | 'NEEDS_REVISION'
  | 'APPROVED_INTERNAL'
  | 'PUBLISHED'
  | 'SUSPENDED'
  | 'ARCHIVED';

export type ProductCategorySchemaKey =
  | 'agriculture'
  | 'food_beverage'
  | 'minerals'
  | 'industrial_materials'
  | 'manufacturing'
  | 'packaging'
  | 'services';

export type PriceRecordLifecycle =
  | 'DRAFT_PRICE'
  | 'SUPPLIER_CONFIRMED'
  | 'SUBMITTED'
  | 'INTERNAL_REVIEW'
  | 'ACCEPTED_FOR_EVALUATION'
  | 'NEEDS_CLARIFICATION'
  | 'REJECTED'
  | 'SUPERSEDED'
  | 'EXPIRED';

export type ComparabilityTier = 'EXACT_MATCH' | 'ADJUSTED_MATCH' | 'REFERENCE_ONLY';

export type HubRfqLifecycle =
  | 'DRAFT'
  | 'INTERNAL_APPROVAL'
  | 'OPEN_INVITED'
  | 'SUPPLIER_VIEWED'
  | 'QUOTE_DRAFT'
  | 'QUOTE_SUBMITTED'
  | 'CLARIFICATION_REVISION'
  | 'INTERNAL_EVALUATION'
  | 'SELECTED'
  | 'NOT_SELECTED'
  | 'EXPIRED'
  | 'CANCELLED';

export type OrderMilestoneState =
  | 'ORDER_ISSUED'
  | 'CONFIRMATION'
  | 'PREPARATION_PRODUCTION'
  | 'QUALITY_INSPECTION'
  | 'READY_TO_DISPATCH'
  | 'DISPATCHED_IN_TRANSIT'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'DISPUTED';

export type TicketLifecycleStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_PARTNER'
  | 'WAITING_FOR_INTERNAL'
  | 'RESOLVED'
  | 'CLOSED'
  | 'ESCALATED';

export interface OperatingLocation {
  id: string;
  name: string;
  locationType: 'office' | 'factory' | 'farm' | 'warehouse' | 'port' | 'service_hub' | 'other';
  country: string;
  regionCity: string;
  address?: string;
  mapPin?: string;
  contactPerson?: string;
  facilityCapability?: string;
  operatingHours?: string;
}

export interface PartnerOrganization {
  id: string;
  legalName: string;
  tradingName?: string;
  organizationType: OrganizationLegalType;
  categories: PartnerCategory[];
  country: string;
  businessAddress?: string;
  primaryContactName: string;
  primaryEmail: string;
  primaryPhone?: string;
  website?: string;
  yearEstablished?: string;
  businessDescription?: string;
  taxIdentifier?: string;
  bankAccountMasked?: string;
  locations: OperatingLocation[];
  applicationStatus: SupplierApplicationStatus;
  suspensionScope?: 'account' | 'product' | 'document' | 'transaction' | 'all';
  createdAt: string;
  updatedAt: string;
}

export interface PartnerTeamMember {
  id: string;
  organizationId: string;
  userId: string;
  name: string;
  email: string;
  role: SupplierTeamRole;
  status: 'active' | 'invited' | 'revoked';
  lastAccessAt?: string;
  invitedBy?: string;
  expiresAt?: string;
}

export interface RevisionRequestItem {
  id: string;
  targetSection: 'company' | 'locations' | 'documents' | 'catalogue';
  targetFieldOrDoc: string;
  reasonCode: string;
  explanation: string;
  requestedBy: string;
  requestedAt: string;
  resolvedAt?: string;
}

export interface VerificationDecisionRecord {
  id: string;
  organizationId: string;
  fromStatus: SupplierApplicationStatus;
  toStatus: SupplierApplicationStatus;
  actorId: string;
  actorName: string;
  actorRole: InternalConsoleRole;
  reasonCode: string;
  explanation: string;
  evidenceSummary?: string;
  revisions?: RevisionRequestItem[];
  timestamp: string;
}

export interface PartnerDocumentRecord {
  id: string;
  organizationId: string;
  categoryGroup: DocumentCategoryGroup;
  documentType: string;
  documentNumber?: string;
  issuingAuthority?: string;
  issueDate?: string;
  expiryDate?: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  objectKey: string;
  checksumSha256: string;
  verificationStatus: DocumentVerificationStatus;
  reviewerNote?: string;
  version: number;
  uploadedBy: string;
  uploadedAt: string;
  /** Which party originated the document ('internal' = read-only for partners). */
  uploadedBySide?: 'internal' | 'partner';
  /** When true, partners cannot replace/edit this document. */
  lockedByInternal?: boolean;
  /** When false, this document is hidden from the Partner Hub view. */
  visibleToPartner?: boolean;
  /** Marks cooperation/agreement files (MoU, PKS, NDA, etc.) as read-only for partners. */
  isAgreementOrCooperation?: boolean;
  /** Optional validated external/local URL to preview/open the file. */
  documentUrl?: string;
  /** Internal editable note/summary. */
  notes?: string;
}

export interface SignatureEvent {
  id: string;
  agreementId: string;
  versionNumber: number;
  versionHash: string;
  signerParty: 'internal' | 'partner';
  signerUserId: string;
  signerName: string;
  signerAuthority: string;
  psreProvider: string;
  explicitConsentConfirmed: boolean;
  stampImageOnly: boolean;
  signedAt: string;
}

export interface PartnerAgreementRecord {
  id: string;
  organizationId: string;
  templateCode: string;
  title: string;
  versionNumber: number;
  versionHash: string;
  status: AgreementStatus;
  clausesSummary: string;
  blockingMissingVariables: string[];
  signatures: SignatureEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedFieldProvenance {
  fieldKey: string;
  extractedValue: string | null;
  confirmedValue: string | null;
  rawSourceSnippet?: string;
  sourcePageOrRegion?: string;
  confidence: number; // 0..1
  flaggedForReview: boolean;
  supplierConfirmed: boolean;
  modelName: string;
  extractedAt: string;
}

export interface HubCatalogueProduct {
  id: string;
  organizationId: string;
  productMasterName: string;
  variantLabel: string;
  categorySchema: ProductCategorySchemaKey;
  submissionMode: CatalogueSubmissionMode;
  state: CatalogueState;
  unit: string;
  moqLabel?: string;
  originLocation: string;
  summary: string;
  attributes: Record<string, string>;
  hasPriceAttached: boolean;
  sourceFileName?: string;
  provenanceFields: ExtractedFieldProvenance[];
  reviewerNote?: string;
  approvedBy?: string;
  publishedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VolumePriceTier {
  minQty: number;
  maxQty: number | null;
  price: number;
}

export interface AdvancedCommercialTerms {
  moq?: number;
  volumeTiers?: VolumePriceTier[];
  discountNote?: string;
  priceBasisLocation?: string;
  incoterm?: 'EXW' | 'FOB' | 'CIF' | 'DDP' | 'OTHER';
  freightCost?: number;
  packagingCost?: number;
  taxNote?: string;
  insuranceCost?: number;
  paymentTerms?: string;
  validityStart?: string;
  validityEnd?: string;
  samplePrice?: number;
  leadTimeDays?: number;
  commercialNote?: string;
}

export interface SupplierPriceOffer {
  id: string;
  version: number;
  organizationId: string;
  catalogueProductId: string;
  productLabel: string;
  variantLabel: string;
  finalOfferedPrice: number;
  currency: 'IDR' | 'USD' | 'EUR' | 'SGD';
  priceUnit: string;
  advancedTermsCollapsed: boolean;
  advancedTerms: AdvancedCommercialTerms;
  lifecycle: PriceRecordLifecycle;
  submittedByUserId: string;
  submittedAt: string;
  isHistoricalSnapshot: boolean;
}

export interface HubQuotationVersion {
  id: string;
  rfqId: string;
  organizationId: string;
  version: number;
  finalOfferedPrice: number;
  currency: 'IDR' | 'USD' | 'EUR' | 'SGD';
  priceUnit: string;
  availabilityNote: string;
  advancedTerms?: AdvancedCommercialTerms;
  clarifications: Array<{
    id: string;
    senderSide: 'supplier' | 'internal';
    senderName: string;
    message: string;
    sentAt: string;
  }>;
  submittedAt: string;
}

export interface HubRfqInvitation {
  id: string;
  rfqReference: string;
  title: string;
  categorySchema: ProductCategorySchemaKey;
  specificationSummary: string;
  quantity: number;
  unit: string;
  destinationPortOrCity: string;
  deadlineIso: string;
  visibilityScope: 'invited_only' | 'category_qualified';
  invitedOrgIds: string[];
  requiredAdvancedFields: Array<keyof AdvancedCommercialTerms>;
  requiredEvidenceLabels: string[];
  lifecycle: HubRfqLifecycle;
  selectedOrgId?: string;
}

export interface HubOrderRecord {
  id: string;
  orderNumber: string;
  organizationId: string;
  rfqReference: string;
  productName: string;
  quantity: number;
  unit: string;
  agreedPrice: number;
  currency: 'IDR' | 'USD' | 'EUR' | 'SGD';
  deliveryRequirement: string;
  milestone: OrderMilestoneState;
  shipmentReference?: string;
  evidenceFiles: string[];
  updatedAt: string;
}

export interface QualityIssueCapa {
  id: string;
  organizationId: string;
  orderId: string;
  productName: string;
  batchLot: string;
  affectedQuantity: string;
  issueType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  responseDueDate: string;
  ownerName: string;
  containmentAction?: string;
  rootCause?: string;
  correctiveAction?: string;
  status: 'open' | 'supplier_responded' | 'verified_closed' | 'disputed';
}

export interface HubConversation {
  id: string;
  organizationId: string;
  contextType: 'general' | 'product' | 'rfq' | 'order' | 'contract' | 'quality' | 'support';
  contextReference: string;
  subject: string;
  participantEmails: string[];
  messages: Array<{
    id: string;
    senderEmail: string;
    senderRole: string;
    body: string;
    sentAt: string;
  }>;
}

export interface HubSupportTicket {
  id: string;
  organizationId: string;
  category: 'onboarding' | 'documents' | 'catalogue' | 'pricing_rfq' | 'orders_quality' | 'account_security';
  priority: 'normal' | 'high' | 'urgent';
  subject: string;
  description: string;
  assignedTeam: string;
  status: TicketLifecycleStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface HubIdeaSubmission {
  id: string;
  organizationId?: string;
  anonymous: boolean;
  submissionType:
    | 'criticism_feedback'
    | 'product_idea'
    | 'market_opportunity'
    | 'process_improvement'
    | 'innovation_tech'
    | 'partnership_proposal';
  titleOrTopic: string;
  summary: string;
  optionalDetails?: string;
  createdAt: string;
}

export interface HubSupportRequest {
  id: string;
  organizationId: string;
  needType: 'material_supply' | 'equipment' | 'quality_upgrade' | 'working_capital_evaluation';
  shortNeedDescription: string;
  stage: 'submitted' | 'screening' | 'evaluation_requested' | 'declined' | 'approved_program';
  estimatedAmountOrQty?: string;
  nonGuaranteeAcknowledged: boolean;
  createdAt: string;
}

export interface HubAuditEvent {
  id: string;
  organizationId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  outcome: 'allowed' | 'denied' | 'recorded';
  correlationId: string;
  timestamp: string;
  summary: string;
}

export interface BenchmarkRow {
  offerId: string;
  organizationId: string;
  supplierName: string;
  productLabel: string;
  rawPrice: number;
  currency: 'IDR' | 'USD' | 'EUR' | 'SGD';
  unit: string;
  normalizedUsdPerBaseUnit: number | null;
  comparabilityTier: ComparabilityTier;
  adjustmentNotes: string[];
  outlierFlagged: boolean;
  fxSourceDate: string;
  fxRateUsed: number;
}
