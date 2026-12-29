import type {
  ApprovalMatrixRule,
  BiDomainDefinition,
  CanonicalInternalRole,
  ConnectorRegistryItem,
  DocumentTaxonomyEntry,
  InternalMembershipRecord,
  InternalMembershipStatus,
  LinkedAuthProvider,
  ModelRegistryEntry,
  MultiAiAgentCatalogItem,
  PermissionVerb,
  WorkspaceModuleKey,
} from '../types/governanceV4';

export const CANONICAL_ROLE_LABELS: Record<CanonicalInternalRole, string> = {
  director_owner: 'Director / Owner',
  system_admin: 'System Administrator',
  division_manager: 'Division Manager',
  supervisor: 'Supervisor',
  staff_operator: 'Staff / Operator',
  finance: 'Finance',
  auditor: 'Auditor',
  viewer: 'Viewer',
};

export const MEMBERSHIP_STATUS_LABELS: Record<InternalMembershipStatus, string> = {
  invited: 'Invited',
  pending: 'Pending Approval',
  active: 'Active',
  suspended: 'Suspended',
  revoked: 'Revoked',
};

export const ALL_PERMISSION_VERBS: PermissionVerb[] = [
  'read',
  'create',
  'edit',
  'submit',
  'approve',
  'export',
  'delete',
  'manage_access',
];

export const ALL_CANONICAL_ROLES: CanonicalInternalRole[] = [
  'director_owner',
  'system_admin',
  'division_manager',
  'supervisor',
  'staff_operator',
  'finance',
  'auditor',
  'viewer',
];

const ALL_MODULES: WorkspaceModuleKey[] = [
  'command_center',
  'analytics_bi',
  'commerce_sales',
  'partner_sourcing',
  'product_quality',
  'operations_logistics',
  'finance_commercial',
  'documents_admin',
  'multi_ai',
  'integrations',
  'identity_governance',
  'audit_logs',
];

/**
 * Default deny-by-default RBAC matrix aligned with Master Golden Build Plan V4.0 §04.
 * Note: System Administrator manages technical config & access but does NOT automatically
 * hold business/financial approval authority unless explicitly delegated under SoD.
 */
export const ROLE_PERMISSION_MATRIX: Record<
  CanonicalInternalRole,
  Partial<Record<WorkspaceModuleKey, PermissionVerb[]>>
> = {
  director_owner: Object.fromEntries(
    ALL_MODULES.map((m) => [m, [...ALL_PERMISSION_VERBS]])
  ) as Partial<Record<WorkspaceModuleKey, PermissionVerb[]>>,
  system_admin: {
    command_center: ['read', 'create', 'edit'],
    analytics_bi: ['read', 'export'],
    commerce_sales: ['read'],
    partner_sourcing: ['read'],
    product_quality: ['read'],
    operations_logistics: ['read'],
    finance_commercial: ['read'],
    documents_admin: ['read', 'create', 'edit'],
    multi_ai: ['read', 'create', 'edit', 'manage_access'],
    integrations: ['read', 'create', 'edit', 'delete', 'manage_access'],
    identity_governance: ['read', 'create', 'edit', 'manage_access'],
    audit_logs: ['read', 'export'],
  },
  division_manager: {
    command_center: ['read'],
    analytics_bi: ['read', 'export'],
    commerce_sales: ['read', 'create', 'edit', 'submit', 'approve', 'export'],
    partner_sourcing: ['read', 'create', 'edit', 'submit', 'approve', 'export'],
    product_quality: ['read', 'create', 'edit', 'submit', 'approve'],
    operations_logistics: ['read', 'create', 'edit', 'submit', 'approve'],
    finance_commercial: ['read', 'submit'],
    documents_admin: ['read', 'create', 'edit', 'submit', 'approve'],
    multi_ai: ['read', 'create', 'submit'],
    integrations: ['read'],
    audit_logs: ['read'],
  },
  supervisor: {
    command_center: ['read'],
    analytics_bi: ['read'],
    commerce_sales: ['read', 'create', 'edit', 'submit'],
    partner_sourcing: ['read', 'create', 'edit', 'submit'],
    product_quality: ['read', 'create', 'edit', 'submit'],
    operations_logistics: ['read', 'create', 'edit', 'submit'],
    finance_commercial: ['read'],
    documents_admin: ['read', 'create', 'edit', 'submit'],
    multi_ai: ['read', 'create'],
    integrations: ['read'],
  },
  staff_operator: {
    command_center: ['read'],
    commerce_sales: ['read', 'create', 'edit', 'submit'],
    partner_sourcing: ['read', 'create', 'edit', 'submit'],
    product_quality: ['read', 'create', 'edit'],
    operations_logistics: ['read', 'create', 'edit', 'submit'],
    documents_admin: ['read', 'create'],
    multi_ai: ['read', 'create'],
  },
  finance: {
    command_center: ['read'],
    analytics_bi: ['read', 'export'],
    commerce_sales: ['read'],
    partner_sourcing: ['read'],
    finance_commercial: ['read', 'create', 'edit', 'submit', 'approve', 'export'],
    documents_admin: ['read', 'create', 'submit'],
    audit_logs: ['read'],
  },
  auditor: {
    command_center: ['read'],
    analytics_bi: ['read', 'export'],
    commerce_sales: ['read'],
    partner_sourcing: ['read'],
    product_quality: ['read'],
    operations_logistics: ['read'],
    finance_commercial: ['read'],
    documents_admin: ['read'],
    multi_ai: ['read'],
    integrations: ['read'],
    identity_governance: ['read'],
    audit_logs: ['read', 'export'],
  },
  viewer: {
    command_center: ['read'],
    analytics_bi: ['read'],
    commerce_sales: ['read'],
    product_quality: ['read'],
    operations_logistics: ['read'],
  },
};

export interface InternalAccessEvaluation {
  allowed: boolean;
  reasonCode:
    | 'AUTHORIZED'
    | 'UNAUTHENTICATED'
    | 'EMAIL_NOT_VERIFIED'
    | 'NO_MEMBERSHIP'
    | 'MEMBERSHIP_INVITED'
    | 'MEMBERSHIP_PENDING'
    | 'MEMBERSHIP_SUSPENDED'
    | 'MEMBERSHIP_REVOKED'
    | 'PERMISSION_DENIED';
  message: string;
}

export function hasPermission(
  role: CanonicalInternalRole,
  moduleKey: WorkspaceModuleKey,
  verb: PermissionVerb
): boolean {
  const verbs = ROLE_PERMISSION_MATRIX[role]?.[moduleKey];
  if (!verbs) return false;
  return verbs.includes(verb);
}

export function evaluateInternalAccess(params: {
  authenticated: boolean;
  emailVerified: boolean;
  membership: Pick<InternalMembershipRecord, 'status' | 'role'> | null;
  moduleKey?: WorkspaceModuleKey;
  verb?: PermissionVerb;
}): InternalAccessEvaluation {
  if (!params.authenticated) {
    return {
      allowed: false,
      reasonCode: 'UNAUTHENTICATED',
      message: 'Authentication is required before accessing the internal workspace.',
    };
  }
  if (!params.emailVerified) {
    return {
      allowed: false,
      reasonCode: 'EMAIL_NOT_VERIFIED',
      message: 'Verified email address is required before internal membership evaluation.',
    };
  }
  if (!params.membership) {
    return {
      allowed: false,
      reasonCode: 'NO_MEMBERSHIP',
      message: 'Authenticated account has no internal company membership record.',
    };
  }

  switch (params.membership.status) {
    case 'invited':
      return {
        allowed: false,
        reasonCode: 'MEMBERSHIP_INVITED',
        message: 'Invitation has not been activated yet. Waiting for admin approval.',
      };
    case 'pending':
      return {
        allowed: false,
        reasonCode: 'MEMBERSHIP_PENDING',
        message: 'Access request is pending review by Director or delegated System Admin.',
      };
    case 'suspended':
      return {
        allowed: false,
        reasonCode: 'MEMBERSHIP_SUSPENDED',
        message: 'Internal membership is suspended. All workspace and API access is blocked.',
      };
    case 'revoked':
      return {
        allowed: false,
        reasonCode: 'MEMBERSHIP_REVOKED',
        message: 'Internal membership has been revoked. Audit history is preserved.',
      };
    case 'active':
      break;
  }

  if (params.moduleKey && params.verb) {
    if (!hasPermission(params.membership.role, params.moduleKey, params.verb)) {
      return {
        allowed: false,
        reasonCode: 'PERMISSION_DENIED',
        message: `Role "${params.membership.role}" is not permitted to perform "${params.verb}" on "${params.moduleKey}".`,
      };
    }
  }

  return {
    allowed: true,
    reasonCode: 'AUTHORIZED',
    message: 'Access granted via active verified internal membership.',
  };
}

export function canApproveWithSeparationOfDuties(params: {
  approverUserId: string;
  creatorUserId: string;
  approverRole: CanonicalInternalRole;
  moduleKey: WorkspaceModuleKey;
  requiresSeparationOfDuties: boolean;
  allowDirectorSoloBootstrap?: boolean;
}): { allowed: boolean; reason: string } {
  if (!hasPermission(params.approverRole, params.moduleKey, 'approve')) {
    return {
      allowed: false,
      reason: `Role "${params.approverRole}" lacks approve permission on "${params.moduleKey}".`,
    };
  }
  if (
    params.requiresSeparationOfDuties &&
    params.approverUserId === params.creatorUserId &&
    !(params.allowDirectorSoloBootstrap && params.approverRole === 'director_owner')
  ) {
    return {
      allowed: false,
      reason: 'Separation of duties violation: record creator cannot approve their own submission.',
    };
  }
  return {
    allowed: true,
    reason: 'Approval permitted under RBAC and separation of duties policy.',
  };
}

export function canLinkProviderAccount(params: {
  existingProviders: LinkedAuthProvider[];
  candidate: LinkedAuthProvider;
  currentUserConfirmedSession: boolean;
  candidateProofVerified: boolean;
  existingOwnerUserIdForCandidate?: string | null;
  currentInternalUserId: string;
}): { allowed: boolean; reason: string } {
  if (!params.currentUserConfirmedSession) {
    return {
      allowed: false,
      reason: 'Current session must be re-authenticated before linking another provider.',
    };
  }
  if (!params.candidateProofVerified || !params.candidate.proofVerified) {
    return {
      allowed: false,
      reason: 'Candidate identity provider proof is unverified; automatic merge by email is prohibited.',
    };
  }
  if (
    params.existingOwnerUserIdForCandidate &&
    params.existingOwnerUserIdForCandidate !== params.currentInternalUserId
  ) {
    return {
      allowed: false,
      reason: 'Identity provider collision: this provider account is already linked to another user.',
    };
  }
  const alreadyLinked = params.existingProviders.some(
    (p) =>
      p.providerId === params.candidate.providerId &&
      p.providerUid === params.candidate.providerUid
  );
  if (alreadyLinked) {
    return { allowed: false, reason: 'Provider identity is already linked to this account.' };
  }
  return {
    allowed: true,
    reason: 'Verified provider account can be safely linked with audit event.',
  };
}

export function canUnlinkProviderAccount(params: {
  existingProviders: LinkedAuthProvider[];
  providerIdToRemove: LinkedAuthProvider['providerId'];
  providerUidToRemove: string;
  reauthenticated: boolean;
}): { allowed: boolean; reason: string } {
  if (!params.reauthenticated) {
    return {
      allowed: false,
      reason: 'Re-authentication is required before unlinking an identity provider.',
    };
  }
  const remaining = params.existingProviders.filter(
    (p) => !(p.providerId === params.providerIdToRemove && p.providerUid === params.providerUidToRemove)
  );
  if (remaining.length === 0) {
    return {
      allowed: false,
      reason: 'Cannot unlink the last remaining sign-in method to prevent account lockout.',
    };
  }
  return {
    allowed: true,
    reason: 'Provider account can be unlinked; at least one verified recovery path remains.',
  };
}

export const APPROVAL_MATRIX_BASELINE: ApprovalMatrixRule[] = [
  {
    id: 'APR-01',
    activity: 'Internal account creation & activation',
    processOwner: 'System Admin',
    controlRequirement: 'Director or delegated Admin; elevated roles require Director approval',
    requiredRoles: ['director_owner', 'system_admin'],
    requiresSeparationOfDuties: true,
    requiresReauth: true,
  },
  {
    id: 'APR-02',
    activity: 'Role / permission escalation',
    processOwner: 'System Admin',
    controlRequirement: 'Director/Owner approval with written justification and audit log',
    requiredRoles: ['director_owner'],
    requiresSeparationOfDuties: true,
    requiresReauth: true,
  },
  {
    id: 'APR-03',
    activity: 'Supplier verification / activation',
    processOwner: 'Partner / Sourcing',
    controlRequirement: 'Assigned reviewer checks KYC/qualification evidence before activation',
    requiredRoles: ['director_owner', 'division_manager'],
    requiresSeparationOfDuties: true,
    requiresReauth: false,
  },
  {
    id: 'APR-04',
    activity: 'Supplier agreement execution',
    processOwner: 'Partner + Legal / Admin',
    controlRequirement: 'Authorized company signatory and partner via reviewed e-sign provider',
    requiredRoles: ['director_owner'],
    requiresSeparationOfDuties: true,
    requiresReauth: true,
  },
  {
    id: 'APR-05',
    activity: 'Product / catalog publication',
    processOwner: 'Product / Quality',
    controlRequirement: 'Spec, grade, media, and certificate verification prior to buyer visibility',
    requiredRoles: ['director_owner', 'division_manager'],
    requiresSeparationOfDuties: true,
    requiresReauth: false,
  },
  {
    id: 'APR-06',
    activity: 'Buyer quotation / special price',
    processOwner: 'Sales / Commercial',
    controlRequirement: 'Price policy & discount authority matrix validation; immutable revision',
    requiredRoles: ['director_owner', 'division_manager', 'finance'],
    requiresSeparationOfDuties: true,
    requiresReauth: false,
  },
  {
    id: 'APR-07',
    activity: 'Payment release / bank account change',
    processOwner: 'Finance',
    controlRequirement: 'Strict separation of duties and verified settlement details',
    requiredRoles: ['director_owner', 'finance'],
    requiresSeparationOfDuties: true,
    requiresReauth: true,
  },
  {
    id: 'APR-08',
    activity: 'Document deletion / sensitive export',
    processOwner: 'Document Owner / Admin',
    controlRequirement: 'Explicit export/delete verb, retention check, reason & immutable audit log',
    requiredRoles: ['director_owner', 'auditor'],
    requiresSeparationOfDuties: true,
    requiresReauth: true,
  },
];

export const V4_DOCUMENT_TAXONOMY: DocumentTaxonomyEntry[] = [
  { key: 'corporate_legal', label: 'Corporate & Legal', examples: 'Akta, NIB, NPWP, izin, profil legal, kebijakan korporasi', defaultClassification: 'Restricted', retentionPolicy: 'Permanent / statutory', requiresLegalReview: true },
  { key: 'contracts_agreements', label: 'Contracts & Agreements', examples: 'NDA, supplier agreement, sales agreement, SLA, amandemen', defaultClassification: 'Restricted', retentionPolicy: 'Term + 10 years', requiresLegalReview: true },
  { key: 'correspondence', label: 'Correspondence', examples: 'Surat masuk/keluar, email resmi, notulensi, memo', defaultClassification: 'Internal', retentionPolicy: '5 years', requiresLegalReview: false },
  { key: 'buyer_sales', label: 'Buyer & Sales', examples: 'RFQ, quotation, PO, sales contract, onboarding buyer', defaultClassification: 'Confidential', retentionPolicy: '7 years', requiresLegalReview: false },
  { key: 'supplier_procurement', label: 'Supplier & Procurement', examples: 'Profil, kualifikasi, penawaran privat, review supplier', defaultClassification: 'Confidential', retentionPolicy: '7 years', requiresLegalReview: false },
  { key: 'commodity_quality', label: 'Commodity & Quality', examples: 'Spesifikasi, grade, COA, laporan inspeksi, hasil uji lab', defaultClassification: 'Internal', retentionPolicy: '5 years', requiresLegalReview: false },
  { key: 'export_import', label: 'Export & Import', examples: 'Commercial invoice, packing list, COO, dokumen kepabeanan', defaultClassification: 'Confidential', retentionPolicy: '10 years', requiresLegalReview: true },
  { key: 'logistics_shipment', label: 'Logistics & Shipment', examples: 'Booking confirmation, Bill of Lading, tracking, POD', defaultClassification: 'Confidential', retentionPolicy: '7 years', requiresLegalReview: false },
  { key: 'finance_tax', label: 'Finance & Tax', examples: 'Invoice, kwitansi, bukti bayar, laporan keuangan, pajak', defaultClassification: 'Restricted', retentionPolicy: '10 years', requiresLegalReview: true },
  { key: 'hr_administration', label: 'HR & Administration', examples: 'Dokumen personel, penugasan, persetujuan internal', defaultClassification: 'Restricted', retentionPolicy: 'Employment + 5 years', requiresLegalReview: true },
  { key: 'sop_governance', label: 'SOP & Governance', examples: 'SOP, kebijakan, approval matrix, register risiko, bukti audit', defaultClassification: 'Internal', retentionPolicy: 'Versioned / 7 years', requiresLegalReview: false },
  { key: 'brand_ip', label: 'Brand & IP', examples: 'Brand guideline, logo master, merek dagang, lisensi kreatif', defaultClassification: 'Internal', retentionPolicy: 'Permanent', requiresLegalReview: false },
  { key: 'reports_archive', label: 'Reports & Archive', examples: 'Laporan manajemen, laporan periodik, arsip keputusan', defaultClassification: 'Confidential', retentionPolicy: '10 years', requiresLegalReview: false },
];

export const V4_BI_DOMAINS: BiDomainDefinition[] = [
  { key: 'executive', label: 'Executive Intelligence', kpis: 'RFQ volume, pipeline status, confirmed orders, active approvals, alerts', dataSource: 'rfqs, orders, approvals', owner: 'Director / Owner', confidenceRule: 'Actual local/session records only; missing financial totals show Not Available' },
  { key: 'sales', label: 'Sales & Commercial', kpis: 'Buyer leads, response time, RFQ-to-order conversion, loss reasons', dataSource: 'rfqs, contacts, orders', owner: 'Sales / Commercial', confidenceRule: 'Derived from workspace records; zero fabricated conversion percentages' },
  { key: 'buyer', label: 'Buyer Intelligence', kpis: 'Country distribution, segment mix (B2B/B2C), commodity demand', dataSource: 'contacts, rfqs, orders', owner: 'Sales / Commercial', confidenceRule: 'Aggregated count only; private contact fields require authorized role' },
  { key: 'supplier', label: 'Supplier & Sourcing', kpis: 'Supplier count by tier/status, commodity coverage, monthly capacity', dataSource: 'suppliers, partnerHub', owner: 'Partner / Sourcing', confidenceRule: 'Private supplier prices excluded from public or buyer-facing views' },
  { key: 'product', label: 'Product & Quality', kpis: 'Catalog count by division, stock state, published vs draft ratio', dataSource: 'catalogItems', owner: 'Product / Quality', confidenceRule: 'Readiness checks reflect explicit metadata only' },
  { key: 'operations', label: 'Operations & Logistics', kpis: 'Order status queue, restock alerts, fulfillment readiness', dataSource: 'orders, partnerHub.orders', owner: 'Operations', confidenceRule: 'Live transit telemetry marked Not Available without carrier API' },
  { key: 'finance', label: 'Finance & Margin', kpis: 'Costing sheets, gross margin, AR/AP ageing, landed cost', dataSource: 'costing / finance ledger', owner: 'Finance', confidenceRule: 'No fabricated revenue/cashflow; displays Not Available until ledger connected' },
  { key: 'administration', label: 'Administration & Docs', kpis: 'Document completeness, pending approvals, expiring certificates', dataSource: 'approvals, partnerHub.documents', owner: 'Legal / Admin', confidenceRule: 'Expiry alerts derived only from explicit record expiry dates' },
  { key: 'integration', label: 'Integration Health', kpis: 'Configured connectors, verified sync state, webhook failures', dataSource: 'connectedApps, server /api/health', owner: 'System Admin', confidenceRule: 'Never reports connected-verified without runtime proof' },
  { key: 'ai', label: 'Multi-AI Governance', kpis: 'Active proxy status, task volume, model registry coverage', dataSource: 'agents, /api/health', owner: 'Technology / Governance', confidenceRule: 'Token cost & latency marked Not Available until usage ledger is connected' },
];

export const V4_MULTI_AI_AGENTS: MultiAiAgentCatalogItem[] = [
  { id: 'ai-exec', name: 'Executive AI', useCase: 'Management briefing, KPI narrative, trend & risk summary', maxActionLevel: 'DRAFT', defaultModelProvider: 'Google Gemini (@google/genai)', status: 'active_gemini_proxy', requiresHumanApproval: 'Mandatory before board distribution', dataBoundary: 'Aggregated KPIs only; no raw secrets' },
  { id: 'ai-trade', name: 'Trade Research AI', useCase: 'Market, country, HS code & commodity research', maxActionLevel: 'READ', defaultModelProvider: 'Google Gemini (@google/genai)', status: 'active_gemini_proxy', requiresHumanApproval: 'Sources must be verified by analyst', dataBoundary: 'Public market references' },
  { id: 'ai-buyer', name: 'Buyer Intelligence AI', useCase: 'Prospect research, qualification & buyer context', maxActionLevel: 'DRAFT', defaultModelProvider: 'Google Gemini (@google/genai)', status: 'active_gemini_proxy', requiresHumanApproval: 'No automated outbound messaging', dataBoundary: 'Authorized CRM scope only' },
  { id: 'ai-supplier', name: 'Supplier Intelligence AI', useCase: 'Supplier research, capability & offer comparison draft', maxActionLevel: 'DRAFT', defaultModelProvider: 'Google Gemini (@google/genai)', status: 'active_gemini_proxy', requiresHumanApproval: 'No automatic supplier approval/rejection', dataBoundary: 'Strict tenant isolation' },
  { id: 'ai-sales', name: 'Sales AI', useCase: 'RFQ triage, quotation draft, follow-up draft', maxActionLevel: 'PREPARE', defaultModelProvider: 'Google Gemini (@google/genai)', status: 'active_gemini_proxy', requiresHumanApproval: 'Commercial approval required before issuing quote', dataBoundary: 'Excludes internal cost/margin from buyer drafts' },
  { id: 'ai-procurement', name: 'Procurement AI', useCase: 'Sourcing comparison, offer normalization & shortlist', maxActionLevel: 'DRAFT', defaultModelProvider: 'Multi-provider adapter (Blueprint)', status: 'blueprint_only', requiresHumanApproval: 'Procurement manager selects vendor', dataBoundary: 'Internal confidential only' },
  { id: 'ai-ops', name: 'Operations AI', useCase: 'Order status summary, exception triage & checklist', maxActionLevel: 'DRAFT', defaultModelProvider: 'Multi-provider adapter (Blueprint)', status: 'blueprint_only', requiresHumanApproval: 'Operations lead confirms shipment changes', dataBoundary: 'Assigned order scope' },
  { id: 'ai-finance', name: 'Finance AI', useCase: 'Costing assistance, variance notes & financial drafts', maxActionLevel: 'DRAFT', defaultModelProvider: 'Not Configured', status: 'not_configured', requiresHumanApproval: 'Finance + Director approval for any posting/payment', dataBoundary: 'Restricted financial ledger' },
  { id: 'ai-admin', name: 'Administration AI', useCase: 'Document extraction draft, correspondence & metadata', maxActionLevel: 'DRAFT', defaultModelProvider: 'Google Gemini (@google/genai)', status: 'active_gemini_proxy', requiresHumanApproval: 'Human confirms every extracted field', dataBoundary: 'Quarantined upload pipeline' },
  { id: 'ai-analyst', name: 'Data Analyst AI', useCase: 'Natural-language queries over permission-filtered datasets', maxActionLevel: 'READ', defaultModelProvider: 'Not Configured', status: 'not_configured', requiresHumanApproval: 'Read-only; no raw SQL execution', dataBoundary: 'RBAC-filtered views' },
  { id: 'ai-creative', name: 'Creative AI', useCase: 'Copywriting, image/video brief & brand asset drafts', maxActionLevel: 'DRAFT', defaultModelProvider: 'Not Configured', status: 'not_configured', requiresHumanApproval: 'Brand review before publishing', dataBoundary: 'Brand guidelines & approved assets' },
  { id: 'ai-tech', name: 'Technology AI', useCase: 'Code assistance, test scaffolding & diagnostics', maxActionLevel: 'READ', defaultModelProvider: 'Multi-provider adapter (Blueprint)', status: 'blueprint_only', requiresHumanApproval: 'PR review & CI gate required', dataBoundary: 'No production credentials' },
];

export const V4_MODEL_REGISTRY: ModelRegistryEntry[] = [
  { provider: 'Google Gemini', modelId: 'gemini-helium (via server /api/* proxy)', modality: 'Text, Document, Image extraction', regionPolicy: 'Server-side API key only', status: 'active', notes: 'Active via @google/genai Interactions API proxy' },
  { provider: 'Anthropic / OpenAI / External LLM', modelId: 'Provider adapter slot', modality: 'Text, Reasoning', regionPolicy: 'Pending DPA & cost policy', status: 'not_configured', notes: 'Requires owner credentials, budget caps & approval' },
  { provider: 'AI 3D Asset Factory', modelId: 'server/ai3d blueprint', modality: '3D mesh generation', regionPolicy: 'Staging kit only', status: 'blueprint', notes: 'Pending API keys, job DB, quota ledger & asset approval' },
];

export const V4_CONNECTOR_REGISTRY: ConnectorRegistryItem[] = [
  { id: 'conn-firebase-auth', name: 'Firebase Authentication', group: 'identity', purpose: 'Primary verified user identity & token validation', authModel: 'OAuth/OIDC', status: 'connected_verified', scopes: 'email, profile, verified ID token', manualFallback: 'Director recovery account', owner: 'Security / Admin', lastVerifiedAt: null },
  { id: 'conn-ms-entra', name: 'Microsoft 365 / Entra ID', group: 'identity', purpose: 'Enterprise SSO login option', authModel: 'OAuth/OIDC', status: 'not_configured', scopes: 'openid, email, profile', manualFallback: 'Google / Email verified login', owner: 'IT / Admin', lastVerifiedAt: null },
  { id: 'conn-linkedin', name: 'LinkedIn OIDC', group: 'identity', purpose: 'Professional sign-in option (not legal proof)', authModel: 'OAuth/OIDC', status: 'not_configured', scopes: 'openid, profile, email', manualFallback: 'Standard verified email sign-in', owner: 'IT / Admin', lastVerifiedAt: null },
  { id: 'conn-google-ws', name: 'Google Workspace & Apps Script', group: 'productivity', purpose: 'Sheets, Drive, Docs, Calendar sync gateway', authModel: 'OAuth/OIDC', status: 'available_for_setup', scopes: 'User-approved Workspace scopes / GAS /exec', manualFallback: 'IndexedDB workspace & CSV export', owner: 'Operations', lastVerifiedAt: null },
  { id: 'conn-alibaba', name: 'Alibaba.com / B2B Marketplaces', group: 'trade_sourcing', purpose: 'Marketplace inquiry & catalog sync (separate from login)', authModel: 'API Key (Server)', status: 'not_configured', scopes: 'Pending partner API approval', manualFallback: 'Manual RFQ / CSV import', owner: 'Commerce / Sourcing', lastVerifiedAt: null },
  { id: 'conn-whatsapp', name: 'WhatsApp Business API', group: 'communication', purpose: 'Buyer/supplier alerts & contact verification', authModel: 'Webhook', status: 'available_for_setup', scopes: 'wa.me click-to-chat active; API unconfigured', manualFallback: 'Direct wa.me / email handoff', owner: 'Operations', lastVerifiedAt: null },
  { id: 'conn-logistics', name: 'DHL / FedEx / Maersk Tracking', group: 'logistics', purpose: 'Shipment booking & live tracking events', authModel: 'API Key (Server)', status: 'not_configured', scopes: 'Pending carrier developer contract', manualFallback: 'Manual shipment milestone updates', owner: 'Logistics', lastVerifiedAt: null },
  { id: 'conn-payments', name: 'Payment Gateway (Hosted Checkout)', group: 'payments_finance', purpose: 'Direct checkout settlement & signed webhook callbacks', authModel: 'Webhook', status: 'not_configured', scopes: 'Pending merchant onboarding & webhook verification', manualFallback: 'Verified manual bank transfer instruction', owner: 'Finance', lastVerifiedAt: null },
  { id: 'conn-esign', name: 'PSrE / Electronic Signature Provider', group: 'trade_documentation', purpose: 'Certified legal agreement signing & verification evidence', authModel: 'Webhook', status: 'not_configured', scopes: 'Pending PSrE contract & legal review', manualFallback: 'Wet-ink signed PDF upload for archive', owner: 'Legal / Admin', lastVerifiedAt: null },
  { id: 'conn-firestore', name: 'Cloud Firestore', group: 'technology', purpose: 'Operational persistence & Cloud Notes', authModel: 'Service Account', status: 'connected_unverified', scopes: 'firestore.rules deny-by-default', manualFallback: 'IndexedDB offline workspace draft', owner: 'Engineering', lastVerifiedAt: null },
  { id: 'conn-gemini', name: 'Google Gemini API Proxy', group: 'ai_creative', purpose: 'Server-side catalog drafting & AI assistant endpoints', authModel: 'API Key (Server)', status: 'available_for_setup', scopes: 'Server-side GEMINI_API_KEY only', manualFallback: 'Manual catalog & drafting forms', owner: 'Technology / AI', lastVerifiedAt: null },
];
