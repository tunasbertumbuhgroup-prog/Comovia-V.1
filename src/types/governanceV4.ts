export type InternalMembershipStatus =
  | 'invited'
  | 'pending'
  | 'active'
  | 'suspended'
  | 'revoked';

export type CanonicalInternalRole =
  | 'director_owner'
  | 'system_admin'
  | 'division_manager'
  | 'supervisor'
  | 'staff_operator'
  | 'finance'
  | 'auditor'
  | 'viewer';

export type PermissionVerb =
  | 'read'
  | 'create'
  | 'edit'
  | 'submit'
  | 'approve'
  | 'export'
  | 'delete'
  | 'manage_access';

export type WorkspaceModuleKey =
  | 'command_center'
  | 'analytics_bi'
  | 'commerce_sales'
  | 'partner_sourcing'
  | 'product_quality'
  | 'operations_logistics'
  | 'finance_commercial'
  | 'documents_admin'
  | 'multi_ai'
  | 'integrations'
  | 'identity_governance'
  | 'audit_logs';

export type ConnectorLifecycleStatus =
  | 'not_configured'
  | 'available_for_setup'
  | 'authorizing'
  | 'connected_unverified'
  | 'connected_verified'
  | 'degraded'
  | 'reauthorization_required'
  | 'disconnected';

export type ConnectorGroupKey =
  | 'identity'
  | 'productivity'
  | 'trade_sourcing'
  | 'communication'
  | 'logistics'
  | 'payments_finance'
  | 'trade_documentation'
  | 'technology'
  | 'ai_creative';

export type DocumentTaxonomyCategory =
  | 'corporate_legal'
  | 'contracts_agreements'
  | 'correspondence'
  | 'buyer_sales'
  | 'supplier_procurement'
  | 'commodity_quality'
  | 'export_import'
  | 'logistics_shipment'
  | 'finance_tax'
  | 'hr_administration'
  | 'sop_governance'
  | 'brand_ip'
  | 'reports_archive';

export type AiActionLevel = 'READ' | 'DRAFT' | 'PREPARE' | 'EXECUTE';

export type AuthProviderMethodId =
  | 'google'
  | 'microsoft'
  | 'apple'
  | 'linkedin_oidc'
  | 'email_verified'
  | 'passkey'
  | 'github'
  | 'whatsapp_otp';

export interface LinkedAuthProvider {
  providerId: AuthProviderMethodId;
  providerUid: string;
  verifiedEmail?: string;
  linkedAt: string;
  proofVerified: boolean;
}

export interface InternalMembershipRecord {
  membershipId: string;
  internalUserId: string;
  email: string;
  displayName: string;
  division: string;
  role: CanonicalInternalRole;
  status: InternalMembershipStatus;
  mfaRequired: boolean;
  mfaEnrolled: boolean;
  linkedProviders: LinkedAuthProvider[];
  invitedBy?: string;
  approvedBy?: string;
  updatedAt: string;
  isDemoFixture?: boolean;
}

export interface ApprovalMatrixRule {
  id: string;
  activity: string;
  processOwner: string;
  controlRequirement: string;
  requiredRoles: CanonicalInternalRole[];
  requiresSeparationOfDuties: boolean;
  requiresReauth: boolean;
}

export interface ConnectorRegistryItem {
  id: string;
  name: string;
  group: ConnectorGroupKey;
  purpose: string;
  authModel: 'OAuth/OIDC' | 'API Key (Server)' | 'Service Account' | 'Webhook' | 'Manual / File';
  status: ConnectorLifecycleStatus;
  scopes: string;
  manualFallback: string;
  owner: string;
  lastVerifiedAt: string | null;
}

export interface MultiAiAgentCatalogItem {
  id: string;
  name: string;
  useCase: string;
  maxActionLevel: AiActionLevel;
  defaultModelProvider: string;
  status: 'active_gemini_proxy' | 'blueprint_only' | 'not_configured';
  requiresHumanApproval: string;
  dataBoundary: string;
}

export interface ModelRegistryEntry {
  provider: string;
  modelId: string;
  modality: string;
  regionPolicy: string;
  status: 'active' | 'not_configured' | 'blueprint';
  notes: string;
}

export interface DocumentTaxonomyEntry {
  key: DocumentTaxonomyCategory;
  label: string;
  examples: string;
  defaultClassification: 'Internal' | 'Confidential' | 'Restricted';
  retentionPolicy: string;
  requiresLegalReview: boolean;
}

export interface BiDomainDefinition {
  key: string;
  label: string;
  kpis: string;
  dataSource: string;
  owner: string;
  confidenceRule: string;
}
