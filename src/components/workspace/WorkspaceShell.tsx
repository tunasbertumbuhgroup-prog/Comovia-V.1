import React, { Suspense, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Factory,
  Calculator,
  Bot,
  ShieldCheck,
  Database,
  ArrowLeft,
  Menu,
  X,
  Users,
  UploadCloud,
  Link2,
  LogOut,
  HardDrive,
  FileSpreadsheet,
  Mail,
  MapPin,
  Building2,
  Sliders,
  BarChart3,
  FileCheck2,
  Network,
  KeyRound,
  Paintbrush,
} from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';
import type {
  AgentDefinition,
  ApprovalRequest,
  AuditLogEntry,
  AutomationJob,
  CommoditySpec,
  RfqRecord,
  RfqStatus,
  SupplierRecord,
  SupplierVerificationTier,
  UserRole,
  ContactRecord,
  ContactType,
  OrderRecord,
  PublishedCatalogItem,
  StockStatus,
  ConnectedApp,
  PortalUser,
} from '../../types/domain';
import type { DataAdapterStatus } from '../../adapters/dataAdapter';
import { ROLE_PROFILES } from '../../utils/workflowRules';
import { useLanguage } from '../../i18n/LanguageContext';
import { getWorkspaceText } from '../../i18n/workspaceText';
import { LanguageSelector } from '../LanguageSelector';
import { PWAInstallButton } from '../PWAInstallButton';
import { ThemeQuickToggle } from '../ThemeQuickToggle';
import { ComoviaHeaderBrand, TbgEmblemBadge } from '../BrandMark';
import type { SuiteSubTab } from './GoogleWorkspaceSuiteView';

const WorkspaceOverview = React.lazy(() =>
  import('./WorkspaceOverview').then((m) => ({ default: m.WorkspaceOverview }))
);
const RfqManagementView = React.lazy(() =>
  import('./RfqManagementView').then((m) => ({ default: m.RfqManagementView }))
);
const SupplierManagementView = React.lazy(() =>
  import('./SupplierManagementView').then((m) => ({ default: m.SupplierManagementView }))
);
const CostingCalculatorView = React.lazy(() =>
  import('./CostingCalculatorView').then((m) => ({ default: m.CostingCalculatorView }))
);
const AiAgentCenterView = React.lazy(() =>
  import('./AiAgentCenterView').then((m) => ({ default: m.AiAgentCenterView }))
);
const AutomationApprovalView = React.lazy(() =>
  import('./AutomationApprovalView').then((m) => ({ default: m.AutomationApprovalView }))
);
const DataLayerView = React.lazy(() =>
  import('./DataLayerView').then((m) => ({ default: m.DataLayerView }))
);
const ContactsCrmView = React.lazy(() =>
  import('./ContactsCrmView').then((m) => ({ default: m.ContactsCrmView }))
);
const CatalogUploadView = React.lazy(() =>
  import('./CatalogUploadView').then((m) => ({ default: m.CatalogUploadView }))
);
const IntegrationsHubView = React.lazy(() =>
  import('./IntegrationsHubView').then((m) => ({ default: m.IntegrationsHubView }))
);
const GoogleDriveView = React.lazy(() =>
  import('./GoogleDriveView').then((m) => ({ default: m.GoogleDriveView }))
);
const GoogleSheetsView = React.lazy(() =>
  import('./GoogleSheetsView').then((m) => ({ default: m.GoogleSheetsView }))
);
const GoogleWorkspaceSuiteView = React.lazy(() =>
  import('./GoogleWorkspaceSuiteView').then((m) => ({ default: m.GoogleWorkspaceSuiteView }))
);
const TradePortsMapView = React.lazy(() =>
  import('./TradePortsMapView').then((m) => ({ default: m.TradePortsMapView }))
);
const PartnerHubInternalConsoleView = React.lazy(() =>
  import('./PartnerHubInternalConsoleView').then((m) => ({
    default: m.PartnerHubInternalConsoleView,
  }))
);
const AnalyticsBiCenterView = React.lazy(() =>
  import('./AnalyticsBiCenterView').then((m) => ({
    default: m.AnalyticsBiCenterView,
  }))
);
const DocumentIntelligenceCenterView = React.lazy(() =>
  import('./DocumentIntelligenceCenterView').then((m) => ({
    default: m.DocumentIntelligenceCenterView,
  }))
);
const MultiAiGovernanceView = React.lazy(() =>
  import('./MultiAiGovernanceView').then((m) => ({
    default: m.MultiAiGovernanceView,
  }))
);
const IntegrationConnectorCenterView = React.lazy(() =>
  import('./IntegrationConnectorCenterView').then((m) => ({
    default: m.IntegrationConnectorCenterView,
  }))
);
const IdentityGovernanceView = React.lazy(() =>
  import('./IdentityGovernanceView').then((m) => ({
    default: m.IdentityGovernanceView,
  }))
);
const SiteCustomizerView = React.lazy(() =>
  import('./SiteCustomizerView').then((m) => ({
    default: m.SiteCustomizerView,
  }))
);
import type { InternalHubTab } from './PartnerHubInternalConsoleView';
import type { PartnerHubStateSnapshot } from '../../utils/partnerHub/partnerHubSeed';
import type {
  DocumentCategoryGroup,
  PartnerDocumentRecord,
  SupplierApplicationStatus,
} from '../../types/partnerHub';
import type {
  DirectWorkbookConfig,
  SavedAppsScriptConfig,
} from '../../services/appsScriptIntegration';

export type WorkspaceTab =
  | 'overview'
  | 'analyticsBi'
  | 'rfqs'
  | 'contacts'
  | 'suppliers'
  | 'catalogUpload'
  | 'costing'
  | 'documentsCenter'
  | 'agents'
  | 'multiAiGovernance'
  | 'automation'
  | 'googleDrive'
  | 'googleSheets'
  | 'googleSuite'
  | 'logisticsMap'
  | 'integrations'
  | 'connectorCenter'
  | 'identityGovernance'
  | 'siteCustomizer'
  | 'partnerHub'
  | 'dataLayer';

interface Props {
  activeTab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  commodities: CommoditySpec[];
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  jobs: AutomationJob[];
  auditLogs: AuditLogEntry[];
  agents: AgentDefinition[];
  activeAdapter: DataAdapterStatus;
  sheetsAdapter: DataAdapterStatus;
  costingSeed?: { commodityId: string; quantityMt?: number; rfqId?: string };
  onBackToSite: () => void;
  onTransitionRfqStatus: (recordId: string, nextStatus: RfqStatus) => void;
  onAddSupplier: (payload: {
    companyName: string;
    originRegion: string;
    commodityIds: string[];
    verificationTier: SupplierVerificationTier;
    monthlyCapacityMt: number;
    leadTimeDays: number;
    contactPerson: string;
    notes: string;
  }) => void;
  onOpenCostingFromRfq: (commodityId: string, quantityMt: number, rfqId: string) => void;
  onSubmitCostingApproval: (payload: {
    title: string;
    summary: string;
    relatedRecordId: string;
    amountUsd: number;
  }) => void;
  onDecideApproval: (recordId: string, decision: 'approved' | 'rejected', note: string) => void;
  onRetryJob: (recordId: string) => void;
  contacts: ContactRecord[];
  orders: OrderRecord[];
  catalogItems: PublishedCatalogItem[];
  connectedApps: ConnectedApp[];
  currentUser: PortalUser | null;
  gasConfig: SavedAppsScriptConfig | null;
  serverGasConfigured: boolean;
  directWorkbook: DirectWorkbookConfig | null;
  onGasConfigChange: (config: SavedAppsScriptConfig | null) => void;
  onDirectWorkbookChange: (config: DirectWorkbookConfig | null) => void;
  onLogGasAudit: (action: string, entityId: string, details: string) => void;
  onSignOut: () => void;
  onAddContact: (payload: {
    type: ContactType;
    name: string;
    companyName: string;
    email: string;
    phone: string;
    countryOrCity: string;
    commodityFocus: string;
    notes: string;
    nextFollowUpDate?: string;
  }) => void;
  onLogContactActivity: (
    contactId: string,
    channel: 'whatsapp' | 'email' | 'phone' | 'note',
    summary: string
  ) => void;
  onSaveRfqToContacts: (rfq: RfqRecord) => void;
  onPublishCatalogItem: (
    item: Omit<PublishedCatalogItem, 'recordId' | 'orgId' | 'createdAt' | 'updatedAt'>
  ) => void;
  onUpdateCatalogStock: (recordId: string, stockStatus: StockStatus) => void;
  onUpdateCatalogItem?: (
    recordId: string,
    patch: Partial<
      Pick<
        PublishedCatalogItem,
        'name' | 'summary' | 'imageUrl' | 'videoUrl' | 'pdfAssetUrl' | 'mediaFiles'
      >
    >
  ) => void;
  onToggleCatalogPublish: (recordId: string) => void;
  onDeleteCatalogItem: (recordId: string) => void;
  onSaveConnectedApp: (appId: string, endpointOrUrl: string, enabled: boolean) => void;
  onAddConnectedApp: (payload: {
    name: string;
    category: ConnectedApp['category'];
    description: string;
    endpointOrUrl: string;
    syncScope: string;
  }) => void;
  hubState?: PartnerHubStateSnapshot;
  initialPartnerConsoleTab?: InternalHubTab;
  onDecideHubSupplierStatus?: (payload: {
    orgId: string;
    nextStatus: SupplierApplicationStatus;
    reasonCode: string;
    explanation: string;
    targetDoc?: string;
  }) => void;
  onApproveHubCatalogueProduct?: (productId: string, publishToPublic: boolean) => void;
  onGenerateHubAgreementDraft?: (orgId: string) => void;
  onCreateHubDocument?: (payload: {
    organizationId: string;
    categoryGroup: DocumentCategoryGroup;
    documentType: string;
    fileName: string;
    documentNumber?: string;
    documentUrl?: string;
    notes?: string;
    visibleToPartner: boolean;
    lockedByInternal: boolean;
    isAgreementOrCooperation: boolean;
  }) => void;
  onUpdateHubDocument?: (
    docId: string,
    patch: Partial<
      Pick<
        PartnerDocumentRecord,
        | 'fileName'
        | 'documentType'
        | 'documentNumber'
        | 'documentUrl'
        | 'notes'
        | 'reviewerNote'
        | 'lockedByInternal'
        | 'visibleToPartner'
        | 'isAgreementOrCooperation'
        | 'categoryGroup'
      >
    >
  ) => void;
  onDeleteHubDocument?: (docId: string) => void;
}

export const WorkspaceShell: React.FC<Props> = (props) => {
  const { t, activeLanguage } = useLanguage();
  const { openStudioModal } = useTheme();
  const wt = getWorkspaceText(activeLanguage.baseCode);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [suiteSubTab, setSuiteSubTab] = useState<SuiteSubTab>('docs');

  const pendingCount = props.approvals.filter((a) => a.status === 'pending').length;

  const navGroups: Array<{
    groupLabel: string;
    items: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode; count?: number }>;
  }> = [
    {
      groupLabel: '01 · Command Center',
      items: [
        { id: 'overview', label: wt.nav.overview, icon: <LayoutDashboard className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: '02 · Analytics & BI',
      items: [
        { id: 'analyticsBi', label: 'Analytics & BI Center', icon: <BarChart3 className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: '03 · Commerce & Sales',
      items: [
        { id: 'rfqs', label: wt.nav.rfqs, icon: <FileText className="h-4 w-4" />, count: props.rfqs.length },
        { id: 'contacts', label: wt.nav.contacts, icon: <Users className="h-4 w-4" />, count: props.contacts.length },
      ],
    },
    {
      groupLabel: '04 · Partner & Sourcing',
      items: [
        {
          id: 'partnerHub',
          label: activeLanguage.baseCode === 'id' ? 'Konsol Partner Hub' : 'Partner Hub Console',
          icon: <Building2 className="h-4 w-4" />,
          count:
            props.hubState?.organizations.filter(
              (o) =>
                o.applicationStatus === 'SUBMITTED' ||
                o.applicationStatus === 'RESUBMITTED' ||
                o.applicationStatus === 'UNDER_REVIEW'
            ).length || undefined,
        },
        { id: 'suppliers', label: wt.nav.suppliers, icon: <Factory className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: '05 · Product & Quality',
      items: [
        { id: 'catalogUpload', label: wt.nav.catalogUpload, icon: <UploadCloud className="h-4 w-4" />, count: props.catalogItems.length },
      ],
    },
    {
      groupLabel: '06 · Operations & Logistics',
      items: [
        { id: 'logisticsMap', label: wt.nav.logisticsMap, icon: <MapPin className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: '07 · Finance & Commercial',
      items: [
        { id: 'costing', label: wt.nav.costing, icon: <Calculator className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: '08 · Admin & Documents',
      items: [
        { id: 'documentsCenter', label: 'Document Center', icon: <FileCheck2 className="h-4 w-4" /> },
        {
          id: 'automation',
          label: wt.nav.automation,
          icon: <ShieldCheck className="h-4 w-4" />,
          count: pendingCount || undefined,
        },
        { id: 'googleDrive', label: wt.nav.googleDrive, icon: <HardDrive className="h-4 w-4" /> },
        { id: 'googleSheets', label: wt.nav.googleSheets, icon: <FileSpreadsheet className="h-4 w-4" /> },
        { id: 'googleSuite', label: wt.nav.googleSuite, icon: <Mail className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: '09 · Multi-AI Workspace',
      items: [
        { id: 'agents', label: wt.nav.agents, icon: <Bot className="h-4 w-4" /> },
        { id: 'multiAiGovernance', label: 'AI Governance & Models', icon: <ShieldCheck className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: '10 · Integration & System',
      items: [
        {
          id: 'siteCustomizer',
          label: activeLanguage.baseCode === 'id' ? 'Kustomisasi Web' : 'Website Customizer',
          icon: <Paintbrush className="h-4 w-4" />,
        },
        { id: 'connectorCenter', label: 'Connector Registry', icon: <Network className="h-4 w-4" /> },
        { id: 'identityGovernance', label: 'Identity & RBAC', icon: <KeyRound className="h-4 w-4" /> },
        { id: 'integrations', label: wt.nav.integrations, icon: <Link2 className="h-4 w-4" /> },
        { id: 'dataLayer', label: wt.nav.dataLayer, icon: <Database className="h-4 w-4" /> },
      ],
    },
  ];
  const navItems = navGroups.flatMap((g) => g.items);

  const handleSelectNav = (tab: WorkspaceTab) => {
    props.onChangeTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen comovia-workspace-ambient text-[var(--text-primary)] transition-colors">
      {/* Desktop Deep Sapphire Ambient Glass Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col comovia-sidebar-sapphire text-[#F8F8F6] lg:flex comovia-keep-static">
        <div className="flex h-[72px] items-center border-b border-white/10 px-5">
          <button
            type="button"
            onClick={props.onBackToSite}
            aria-label="Back to COMOVIA® public website"
            className="flex w-full items-center justify-start"
          >
            <ComoviaHeaderBrand showSubtitle={false} surface="dark" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto space-y-4 p-3.5">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#94A3B8]">
                {group.groupLabel}
              </p>
              {group.items.map((item) => {
                const active = props.activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-sm px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#7A1F33] text-[#F8F8F6]'
                        : 'text-[#CBD5E1] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-[#F8F8F6]' : 'text-[#DAC088]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div>
            <label htmlFor="desktop-role-select" className="block text-[11px] text-[#94A3B8]">
              {wt.nav.demoRole}
            </label>
            <select
              id="desktop-role-select"
              value={props.role}
              onChange={(e) => props.onChangeRole(e.target.value as UserRole)}
              className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#131D31] px-2.5 py-2 text-xs text-[#F8F8F6] focus:border-[#C5A25D] focus:outline-none"
            >
              {(Object.keys(ROLE_PROFILES) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_PROFILES[r].title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={props.onBackToSite}
            className="flex w-full items-center gap-2 rounded-sm border border-white/15 px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{wt.nav.backToSite}</span>
          </button>
          <div className="flex items-center gap-2.5 border-t border-white/10 pt-3">
            <TbgEmblemBadge className="h-8 w-8" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#DAC088]">
                A brand of
              </p>
              <p className="truncate text-[11px] font-medium text-[#F8F8F6]">
                PT. Tunas Bertumbuh Group
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 comovia-sidebar-sapphire text-[#F8F8F6] flex flex-col comovia-keep-static">
            <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-4">
              <ComoviaHeaderBrand showSubtitle={false} surface="dark" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close workspace navigation"
                className="p-1 text-[#F8F8F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto space-y-4 p-4">
              {navGroups.map((group) => (
                <div key={group.groupLabel} className="space-y-1">
                  <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#94A3B8]">
                    {group.groupLabel}
                  </p>
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`flex w-full items-center justify-between rounded-sm px-3 py-2 text-xs font-medium ${
                        props.activeTab === item.id
                          ? 'bg-[#7A1F33] text-white'
                          : 'text-[#CBD5E1] hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {item.icon}
                        {item.label}
                      </span>
                      {item.count !== undefined && (
                        <span className="font-mono text-[11px]">{item.count}</span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </nav>
            <div className="border-t border-white/10 p-4 space-y-3">
              <select
                aria-label="Switch demo role"
                value={props.role}
                onChange={(e) => props.onChangeRole(e.target.value as UserRole)}
                className="w-full rounded-sm border border-white/15 bg-[#131D31] px-2.5 py-2 text-xs text-white"
              >
                {(Object.keys(ROLE_PROFILES) as UserRole[]).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_PROFILES[r].title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={props.onBackToSite}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-white/15 py-2 text-xs text-[#CBD5E1]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.workspace.backToSite}
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss menu overlay"
            className="flex-1 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border-subtle)] comovia-workspace-header-glass px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--border-subtle)] text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
              <span className="text-[var(--text-primary)] font-semibold">{t.workspace.title}</span>{' '}
              <span aria-hidden="true">/</span>{' '}
              {navItems.find((n) => n.id === props.activeTab)?.label}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeQuickToggle scope="full" showLabel={false} />
            <button
              type="button"
              onClick={openStudioModal}
              data-testid="workspace-open-studio-btn"
              title="Open COMOVIA Experience Center"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] transition-colors whitespace-nowrap"
            >
              <Sliders className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>Studio</span>
            </button>
            <PWAInstallButton label={t.workspace.installApp} variant="light" />
            <LanguageSelector variant="light" />
            {props.currentUser && (
              <button
                type="button"
                onClick={props.onSignOut}
                title={`${wt.nav.signOut} (${props.currentUser.email})`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-sm border border-[var(--accent-primary)]/35 px-3 py-1.5 text-xs font-medium text-[var(--accent-primary)] hover:bg-[var(--bg-surface-warm)] whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{wt.nav.signOut}</span>
              </button>
            )}
            <button
              type="button"
              onClick={props.onBackToSite}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] whitespace-nowrap"
            >
              {wt.nav.backToSite}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-xs text-[var(--text-secondary)]">
                Loading workspace module…
              </div>
            }
          >
            {props.activeTab === 'overview' && (
            <WorkspaceOverview
              role={props.role}
              rfqs={props.rfqs}
              suppliers={props.suppliers}
              approvals={props.approvals}
              jobs={props.jobs}
              auditLogs={props.auditLogs}
              isGasConnected={props.sheetsAdapter.mode === 'live'}
              onNavigate={(tab) => props.onChangeTab(tab)}
            />
          )}
          {props.activeTab === 'rfqs' && (
            <RfqManagementView
              rfqs={props.rfqs}
              onTransitionStatus={props.onTransitionRfqStatus}
              onOpenCosting={props.onOpenCostingFromRfq}
              onSaveBuyerContact={props.onSaveRfqToContacts}
            />
          )}
          {props.activeTab === 'contacts' && (
            <ContactsCrmView
              contacts={props.contacts}
              orders={props.orders}
              onAddContact={props.onAddContact}
              onLogActivity={props.onLogContactActivity}
            />
          )}
          {props.activeTab === 'catalogUpload' && (
            <CatalogUploadView
              items={props.catalogItems}
              onPublishItem={props.onPublishCatalogItem}
              onUpdateItemStock={props.onUpdateCatalogStock}
              onUpdateItem={props.onUpdateCatalogItem}
              onTogglePublish={props.onToggleCatalogPublish}
              onDeleteItem={props.onDeleteCatalogItem}
            />
          )}
          {props.activeTab === 'googleDrive' && <GoogleDriveView />}
          {props.activeTab === 'googleSheets' && (
            <GoogleSheetsView
              rfqs={props.rfqs}
              contacts={props.contacts}
              catalogItems={props.catalogItems}
            />
          )}
          {props.activeTab === 'googleSuite' && (
            <GoogleWorkspaceSuiteView initialSubTab={suiteSubTab} />
          )}
          {props.activeTab === 'logisticsMap' && <TradePortsMapView />}
          {props.activeTab === 'integrations' && (
            <IntegrationsHubView
              apps={props.connectedApps}
              onSaveApp={props.onSaveConnectedApp}
              onAddApp={props.onAddConnectedApp}
              onOpenGoogleDrive={() => props.onChangeTab('googleDrive')}
              onOpenGoogleSheets={() => props.onChangeTab('googleSheets')}
              onOpenGoogleSuite={(tab) => {
                setSuiteSubTab(tab);
                props.onChangeTab('googleSuite');
              }}
              onOpenMaps={() => props.onChangeTab('logisticsMap')}
              onOpenCloudNotes={() => props.onChangeTab('dataLayer')}
            />
          )}
          {props.activeTab === 'suppliers' && (
            <SupplierManagementView
              suppliers={props.suppliers}
              commodities={props.commodities}
              onAddSupplier={props.onAddSupplier}
            />
          )}
          {props.activeTab === 'costing' && (
            <CostingCalculatorView
              commodities={props.commodities}
              initialCommodityId={props.costingSeed?.commodityId}
              initialQuantityMt={props.costingSeed?.quantityMt}
              linkedRfqId={props.costingSeed?.rfqId}
              onSubmitForApproval={props.onSubmitCostingApproval}
            />
          )}
          {props.activeTab === 'agents' && (
            <AiAgentCenterView agents={props.agents} rfqs={props.rfqs} />
          )}
          {props.activeTab === 'automation' && (
            <AutomationApprovalView
              role={props.role}
              approvals={props.approvals}
              jobs={props.jobs}
              auditLogs={props.auditLogs}
              onDecideApproval={props.onDecideApproval}
              onRetryJob={props.onRetryJob}
            />
          )}
          {props.activeTab === 'partnerHub' &&
            props.hubState &&
            props.onDecideHubSupplierStatus &&
            props.onApproveHubCatalogueProduct &&
            props.onGenerateHubAgreementDraft && (
              <PartnerHubInternalConsoleView
                hubState={props.hubState}
                initialSubTab={props.initialPartnerConsoleTab}
                onDecideSupplierStatus={props.onDecideHubSupplierStatus}
                onApproveCatalogueProduct={props.onApproveHubCatalogueProduct}
                onGenerateAgreementDraft={props.onGenerateHubAgreementDraft}
              />
            )}
          {props.activeTab === 'analyticsBi' && (
            <AnalyticsBiCenterView
              rfqs={props.rfqs}
              suppliers={props.suppliers}
              approvals={props.approvals}
              orders={props.orders}
              contacts={props.contacts}
              catalogItems={props.catalogItems}
              connectedApps={props.connectedApps}
            />
          )}
          {props.activeTab === 'documentsCenter' && (
            <DocumentIntelligenceCenterView
              partnerDocuments={props.hubState?.documents ?? []}
              onCreateDocument={props.onCreateHubDocument}
              onUpdateDocument={props.onUpdateHubDocument}
              onDeleteDocument={props.onDeleteHubDocument}
            />
          )}
          {props.activeTab === 'multiAiGovernance' && <MultiAiGovernanceView />}
          {props.activeTab === 'connectorCenter' && <IntegrationConnectorCenterView />}
          {props.activeTab === 'identityGovernance' && (
            <IdentityGovernanceView currentEmail={props.currentUser?.email} />
          )}
          {props.activeTab === 'siteCustomizer' && <SiteCustomizerView />}
          {props.activeTab === 'dataLayer' && (
            <DataLayerView
              activeAdapter={props.activeAdapter}
              sheetsAdapter={props.sheetsAdapter}
              gasConfig={props.gasConfig}
              serverGasConfigured={props.serverGasConfigured}
              directWorkbook={props.directWorkbook}
              rfqs={props.rfqs}
              suppliers={props.suppliers}
              approvals={props.approvals}
              auditLogs={props.auditLogs}
              onGasConfigChange={props.onGasConfigChange}
              onDirectWorkbookChange={props.onDirectWorkbookChange}
              onLogAudit={props.onLogGasAudit}
            />
          )}
          </Suspense>
        </main>
      </div>
    </div>
  );
};
