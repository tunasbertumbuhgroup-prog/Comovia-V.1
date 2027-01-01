export type OrgId = 'ORG-TBG-COMOVIA';

export type DataTier =
  | 'PUBLIC'
  | 'OPERATIONAL'
  | 'FINANCE_RESTRICTED'
  | 'AI_GOVERNANCE';

export type Incoterm = 'EXW' | 'FOB' | 'CIF';

export type UserRole =
  | 'managing_director'
  | 'commercial_lead'
  | 'procurement_officer'
  | 'finance_controller'
  | 'compliance_qc';

export interface RoleProfile {
  id: UserRole;
  title: string;
  department: string;
  holderName: string;
  allowedTiers: DataTier[];
  canApprove: ApprovalCategory[];
}

export type CommodityCategory = 'coffee' | 'sweeteners' | 'oils' | 'biomass' | 'industrial';

export interface CommoditySpec {
  id: string;
  recordId: string;
  orgId: OrgId;
  version: number;
  updatedAt: string;
  slug: string;
  name: string;
  shortName: string;
  category: CommodityCategory;
  origin: string;
  hsCodeReference: string;
  hsVerificationNote: string;
  moqMt: number;
  loadingPort: string;
  leadTimeDays: string;
  packagingOptions: string[];
  certifications: string[];
  imageUrl: string;
  summary: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
  defaultPurchaseUsdPerMt: number;
  defaultPackagingUsdPerMt: number;
  defaultInlandUsdPerMt: number;
  defaultHandlingUsdPerMt: number;
  defaultExportDocsUsdPerLot: number;
  defaultPortChargesUsdPerLot: number;
  defaultOceanFreightUsdPerMt: number;
  defaultInsuranceRatePct: number;
  minGrossMarginPct: number;
}

export type RfqStatus =
  | 'new'
  | 'ai_triaged'
  | 'costing'
  | 'pending_approval'
  | 'quoted'
  | 'won'
  | 'closed';

export interface RfqRecord {
  recordId: string;
  orgId: OrgId;
  version: number;
  createdAt: string;
  updatedAt: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  commodityId: string;
  commodityName: string;
  quantityMt: number;
  incoterm: Incoterm;
  destinationPort: string;
  targetDelivery: string;
  notes: string;
  status: RfqStatus;
  source: 'public_form' | 'seed_demo' | 'offline_sync';
  assignedRole: UserRole;
  estimatedValueUsd: number | null;
}

export type SupplierVerificationTier = 'verified_audit' | 'provisional' | 'pending_review';

export interface SupplierRecord {
  recordId: string;
  orgId: OrgId;
  version: number;
  createdAt: string;
  updatedAt: string;
  companyName: string;
  originRegion: string;
  commodityIds: string[];
  verificationTier: SupplierVerificationTier;
  monthlyCapacityMt: number;
  leadTimeDays: number;
  qcStatus: 'passed' | 'inspection_due' | 'hold';
  contactPerson: string;
  lastAuditDate: string;
  notes: string;
}

export type ApprovalCategory =
  | 'quotation_delivery'
  | 'commercial_price'
  | 'contract_approval'
  | 'payment_authorization'
  | 'hs_classification'
  | 'supplier_commitment';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalRequest {
  recordId: string;
  orgId: OrgId;
  version: number;
  createdAt: string;
  updatedAt: string;
  category: ApprovalCategory;
  title: string;
  summary: string;
  relatedRecordId: string;
  requestedByAgentOrRole: string;
  amountUsd: number | null;
  requiredRoles: UserRole[];
  status: ApprovalStatus;
  decidedBy?: string;
  decidedAt?: string;
  decisionNote?: string;
}

export type AutomationEventType =
  | 'rfq.created'
  | 'supplier.updated'
  | 'qc.completed'
  | 'costing.completed'
  | 'quotation.drafted'
  | 'quotation.approved'
  | 'shipment.updated'
  | 'invoice.overdue';

export interface AutomationJob {
  recordId: string;
  orgId: OrgId;
  version: number;
  eventType: AutomationEventType;
  idempotencyKey: string;
  payloadSummary: string;
  targetAdapter: 'sheets_sync' | 'docs_gen' | 'gmail_draft' | 'approval_queue' | 'audit_log';
  status: 'queued' | 'completed' | 'retrying' | 'failed';
  attempts: number;
  maxAttempts: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  recordId: string;
  orgId: OrgId;
  timestamp: string;
  actor: string;
  actorRole: UserRole | 'system' | 'public_visitor';
  action: string;
  entityId: string;
  dataTier: DataTier;
  details: string;
}

export interface AgentDefinition {
  id: string;
  name: string;
  roleTitle: string;
  dataTier: DataTier;
  status: 'ready' | 'awaiting_approval' | 'restricted';
  purpose: string;
  authorizedTools: string[];
  prohibitedActions: string[];
  humanApprovalGate: string;
  lastStructuredOutput: {
    summary: string;
    references: string[];
    confidenceNote: string;
    demoTag: string;
  };
}

export interface CostingInput {
  commodityName: string;
  quantityMt: number;
  incoterm: Incoterm;
  exchangeRateIdrPerUsd: number | null;
  purchasePriceUsdPerMt: number | null;
  packagingUsdPerMt: number | null;
  inlandTransportUsdPerMt: number | null;
  handlingUsdPerMt: number | null;
  exportDocsUsdPerLot: number | null;
  portChargesUsdPerLot: number | null;
  oceanFreightUsdPerMt: number | null;
  insuranceRatePct: number | null;
  otherCostUsdPerLot: number | null;
  targetSellingPriceUsdPerMt: number | null;
  minGrossMarginPct: number;
}

export interface CostingResult {
  valid: boolean;
  incoterm: Incoterm;
  quantityMt: number;
  missingFields: string[];
  unverifiedWarnings: string[];
  exwTotalUsd: number | null;
  exwPerMtUsd: number | null;
  fobTotalUsd: number | null;
  fobPerMtUsd: number | null;
  cifTotalUsd: number | null;
  cifPerMtUsd: number | null;
  activeTotalCostUsd: number | null;
  activeUnitCostUsd: number | null;
  totalRevenueUsd: number | null;
  grossProfitUsd: number | null;
  grossMarginPct: number | null;
  suggestedMinPricePerMtUsd: number | null;
  marginGuardPassed: boolean;
  approvalReady: boolean;
  totalCostIdr: number | null;
  breakdown: Array<{ label: string; amountUsd: number | null; basis: string; missing: boolean }>;
}

export type MarketDivision = 'commodities' | 'fmcg' | 'tech' | 'future';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type PortalAudience = 'customer' | 'external' | 'internal';

export interface PortalUser {
  id: string;
  audience: PortalAudience;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  internalRole?: UserRole;
  signedInAt: string;
  authMode: 'firebase_google' | 'firebase_email' | 'firebase_oauth' | 'local_demo_session';
  providerLabel?: string;
  photoURL?: string;
}

export interface PublishedCatalogItem {
  recordId: string;
  orgId: OrgId;
  division: MarketDivision;
  isCoreFocus: boolean;
  name: string;
  categoryLabel: string;
  /** Hierarchical company/principal supplier for FMCG drill-down (e.g., Mayora). */
  supplierCompany?: string;
  /** Sub-category inside supplierCompany (e.g., Biscuits & Wafer). */
  productCategory?: string;
  /** Bullet product specifications displayed neatly on public & internal cards. */
  specifications?: string[];
  /** Honest attribution of product image source/optimization method. */
  photoSourceNote?: string;
  summary: string;
  unit: string;
  moqLabel: string;
  originOrVendor: string;
  currency: 'IDR' | 'USD';
  /** Supplier cost stays strictly internal — never rendered on the public site. */
  supplierBasePrice: number;
  /** COMOVIA fee % applied to derive publicPrice. */
  feePercent: number;
  publicPrice: number;
  stockStatus: StockStatus;
  publishedToPublic: boolean;
  imageUrl?: string;
  pdfAssetUrl?: string;
  videoUrl?: string;
  mediaFiles?: CatalogMediaFile[];
  assetKind: 'image_compressed' | 'svg_vector_optimized' | 'pdf_vector_preserved' | 'seeded';
  assetFileName?: string;
  compressionNote?: string;
  vectorSafe?: boolean;
  source: 'seeded_demo' | 'supplier_upload';
  linkedCommodityId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogMediaFile {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeLabel: string;
}

export type ContactType = 'buyer' | 'supplier' | 'external_partner';

export interface ContactActivity {
  id: string;
  timestamp: string;
  channel: 'whatsapp' | 'email' | 'phone' | 'note';
  summary: string;
}

export interface ContactRecord {
  recordId: string;
  orgId: OrgId;
  type: ContactType;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  countryOrCity: string;
  commodityFocus: string;
  source: 'rfq_auto' | 'order_auto' | 'supplier_sync' | 'manual' | 'seed_demo';
  notes: string;
  nextFollowUpDate?: string;
  activities: ContactActivity[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
  recordId: string;
  orgId: OrgId;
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
  status: 'new' | 'admin_contacted' | 'quoted' | 'confirmed' | 'awaiting_restock';
  createdAt: string;
}

export interface ConnectedApp {
  id: string;
  name: string;
  category: 'google_workspace' | 'commerce' | 'messaging' | 'erp_internal' | 'analytics';
  description: string;
  status: 'active_local_demo' | 'ready_to_configure' | 'external_linked' | 'not_connected';
  endpointOrUrl: string;
  syncScope: string;
  ownerNote: string;
  enabled: boolean;
}

