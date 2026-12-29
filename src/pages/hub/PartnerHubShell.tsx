import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  ClipboardList,
  FileCheck,
  FileText,
  LayoutDashboard,
  Lightbulb,
  LifeBuoy,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShieldAlert,
  Tag,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';
import type { PartnerHubStateSnapshot } from '../../utils/partnerHub/partnerHubSeed';
import type {
  DocumentCategoryGroup,
  ExtractedFieldProvenance,
  HubCatalogueProduct,
  OperatingLocation,
  OrderMilestoneState,
  PartnerOrganization,
  SupplierPriceOffer,
  SupplierTeamRole,
} from '../../types/partnerHub';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPartnerHubText } from '../../i18n/partnerHubText';
import { useRouteSeo } from '../../utils/seoMeta';
import { ComoviaHeaderBrand } from '../../components/BrandMark';
import { LanguageSelector } from '../../components/LanguageSelector';
import { ThemeQuickToggle } from '../../components/ThemeQuickToggle';
import {
  scopeOffersForActor,
  scopeOrdersForOrg,
  scopeRfqsForOrg,
} from '../../utils/partnerHub/stateMachines';
import {
  PartnerHubCompanyAndTeamView,
  PartnerHubOverviewView,
} from './PartnerHubOverviewAndCompany';
import { PartnerHubVerificationAndDocsView } from './PartnerHubVerificationAndDocs';
import { PartnerHubCatalogueAndOffersView } from './PartnerHubCatalogueAndOffers';
import { PartnerHubOperationsAndSupportView } from './PartnerHubOperationsAndSupport';

export type HubSectionKey =
  | 'overview'
  | 'company'
  | 'team'
  | 'verification'
  | 'documents'
  | 'catalogue'
  | 'offers'
  | 'rfqs'
  | 'orders'
  | 'quality'
  | 'messages'
  | 'support'
  | 'ideas'
  | 'performance'
  | 'settings';

interface HubShellProps {
  hubState: PartnerHubStateSnapshot;
  onSelectActiveOrg: (orgId: string) => void;
  onUpdateOrg: (orgId: string, patch: Partial<PartnerOrganization>) => void;
  onAddLocation: (orgId: string, loc: OperatingLocation) => void;
  onInviteMember: (orgId: string, payload: { name: string; email: string; role: SupplierTeamRole }) => void;
  onRevokeMember: (orgId: string, memberId: string) => void;
  onTransferOwnership: (orgId: string, targetMemberId: string) => void;
  onResubmitApplication: (orgId: string, note: string) => void;
  onUploadDocumentVersion: (
    orgId: string,
    payload: { categoryGroup: DocumentCategoryGroup; documentType: string; fileName: string; mimeType: string; sizeBytes: number }
  ) => void;
  onSignAgreement: (
    orgId: string,
    payload: { agreementId: string; signerName: string; signerAuthority: string; explicitConsent: boolean }
  ) => void;
  onCreateCatalogueDraft: (product: HubCatalogueProduct) => void;
  onConfirmCatalogueProvenance: (
    productId: string,
    updatedProvenance: ExtractedFieldProvenance[],
    finalAttrs: Record<string, string>
  ) => void;
  onSubmitPrivateOffer: (offer: SupplierPriceOffer) => void;
  onSubmitRfqQuote: (
    orgId: string,
    payload: { rfqId: string; finalOfferedPrice: number; currency: 'IDR' | 'USD' | 'EUR' | 'SGD'; priceUnit: string; availabilityNote: string }
  ) => void;
  onUpdateOrderMilestone: (orderId: string, milestone: OrderMilestoneState, shipmentRef?: string) => void;
  onRespondCapa: (issueId: string, containment: string, rootCause: string, correctiveAction: string) => void;
  onSendMessage: (conversationId: string, senderEmail: string, senderRole: string, body: string) => void;
  onCreateTicket: (orgId: string, payload: { category: 'onboarding' | 'documents' | 'catalogue' | 'pricing_rfq' | 'orders_quality' | 'account_security'; subject: string; description: string }) => void;
  onSubmitIdea: (orgId: string, payload: { submissionType: 'criticism_feedback' | 'product_idea' | 'market_opportunity' | 'process_improvement' | 'innovation_tech' | 'partnership_proposal'; titleOrTopic: string; summary: string; anonymous: boolean }) => void;
  onCreateSupportRequest: (orgId: string, payload: { needType: 'material_supply' | 'equipment' | 'quality_upgrade' | 'working_capital_evaluation'; shortNeedDescription: string }) => void;
}

export const PartnerHubShell: React.FC<HubShellProps> = (props) => {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const { activeLanguage } = useLanguage();
  const pt = getPartnerHubText(activeLanguage.baseCode);
  const isId = pt.isId;

  const activeSection: HubSectionKey = (
    [
      'company',
      'team',
      'verification',
      'documents',
      'catalogue',
      'offers',
      'rfqs',
      'orders',
      'quality',
      'messages',
      'support',
      'ideas',
      'performance',
      'settings',
    ].includes(section || '')
      ? section
      : 'overview'
  ) as HubSectionKey;

  const [memberRole, setMemberRole] = useState<SupplierTeamRole>('organization_owner');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const activeOrg =
    props.hubState.organizations.find((o) => o.id === props.hubState.activeSupplierOrgId) ??
    props.hubState.organizations[0];

  useRouteSeo(
    `${activeOrg.tradingName || activeOrg.legalName} — COMOVIA Partner Hub`,
    'COMOVIA Supplier Partner Hub Workspace',
    section ? `/hub/${section}` : '/hub'
  );

  // Strict Tenant Isolation scoping across all org records
  const orgMembers = useMemo(
    () => props.hubState.teamMembers.filter((m) => m.organizationId === activeOrg.id),
    [props.hubState.teamMembers, activeOrg.id]
  );
  const orgDocs = useMemo(
    () => props.hubState.documents.filter((d) => d.organizationId === activeOrg.id),
    [props.hubState.documents, activeOrg.id]
  );
  const orgAgreements = useMemo(
    () => props.hubState.agreements.filter((a) => a.organizationId === activeOrg.id),
    [props.hubState.agreements, activeOrg.id]
  );
  const orgProducts = useMemo(
    () => props.hubState.catalogueProducts.filter((p) => p.organizationId === activeOrg.id),
    [props.hubState.catalogueProducts, activeOrg.id]
  );
  const orgOffers = useMemo(
    () =>
      scopeOffersForActor(props.hubState.priceOffers, {
        type: 'supplier',
        orgId: activeOrg.id,
        memberRole,
      }),
    [props.hubState.priceOffers, activeOrg.id, memberRole]
  );
  const orgRfqs = useMemo(
    () => scopeRfqsForOrg(props.hubState.rfqs, activeOrg.id),
    [props.hubState.rfqs, activeOrg.id]
  );
  const orgQuotes = useMemo(
    () => props.hubState.quotations.filter((q) => q.organizationId === activeOrg.id),
    [props.hubState.quotations, activeOrg.id]
  );
  const orgOrders = useMemo(
    () => scopeOrdersForOrg(props.hubState.orders, activeOrg.id),
    [props.hubState.orders, activeOrg.id]
  );
  const orgQuality = useMemo(
    () => props.hubState.qualityIssues.filter((q) => q.organizationId === activeOrg.id),
    [props.hubState.qualityIssues, activeOrg.id]
  );
  const orgConversations = useMemo(
    () => props.hubState.conversations.filter((c) => c.organizationId === activeOrg.id),
    [props.hubState.conversations, activeOrg.id]
  );
  const orgTickets = useMemo(
    () => props.hubState.tickets.filter((t) => t.organizationId === activeOrg.id),
    [props.hubState.tickets, activeOrg.id]
  );

  const navGroups: Array<{
    groupLabel: string;
    items: Array<{ id: HubSectionKey; label: string; path: string; icon: React.ReactNode }>;
  }> = [
    {
      groupLabel: isId ? 'Profil & Kepatuhan' : 'Overview & Compliance',
      items: [
        { id: 'overview', label: isId ? 'Ringkasan' : 'Overview', path: '/hub', icon: <LayoutDashboard className="h-4 w-4" /> },
        { id: 'verification', label: isId ? 'Verifikasi Status' : 'Verification', path: '/hub/verification', icon: <FileCheck className="h-4 w-4" /> },
        { id: 'company', label: isId ? 'Perusahaan & Lokasi' : 'Company & Locations', path: '/hub/company', icon: <Building2 className="h-4 w-4" /> },
        { id: 'team', label: isId ? 'Tim & Hak Akses' : 'Team & Roles', path: '/hub/team', icon: <Users className="h-4 w-4" /> },
        { id: 'documents', label: isId ? 'Dokumen & Kontrak' : 'Documents & Contracts', path: '/hub/documents', icon: <FileText className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: isId ? 'Katalog & Harga Privat' : 'Catalogue & Private Pricing',
      items: [
        { id: 'catalogue', label: isId ? 'Katalog Produk' : 'Catalogue', path: '/hub/catalogue', icon: <Package className="h-4 w-4" /> },
        { id: 'offers', label: isId ? 'Penawaran Harga' : 'Private Offers', path: '/hub/offers', icon: <Tag className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: isId ? 'Sourcing & Operasional' : 'Sourcing & Fulfilment',
      items: [
        { id: 'rfqs', label: isId ? 'Kotak RFQ' : 'RFQ Inbox', path: '/hub/rfqs', icon: <ClipboardList className="h-4 w-4" /> },
        { id: 'orders', label: isId ? 'Order & Logistik' : 'Orders & Delivery', path: '/hub/orders', icon: <Truck className="h-4 w-4" /> },
        { id: 'quality', label: isId ? 'Mutu & CAPA' : 'Quality & CAPA', path: '/hub/quality', icon: <ShieldAlert className="h-4 w-4" /> },
      ],
    },
    {
      groupLabel: isId ? 'Kolaborasi & Pengembangan' : 'Collaboration & Growth',
      items: [
        { id: 'messages', label: isId ? 'Pesan Aman' : 'Messages', path: '/hub/messages', icon: <MessageSquare className="h-4 w-4" /> },
        { id: 'support', label: isId ? 'Tiket Bantuan' : 'Support', path: '/hub/support', icon: <LifeBuoy className="h-4 w-4" /> },
        { id: 'ideas', label: isId ? 'Ide & Dukungan' : 'Ideas & Requests', path: '/hub/ideas', icon: <Lightbulb className="h-4 w-4" /> },
        { id: 'performance', label: isId ? 'Kinerja' : 'Performance', path: '/hub/performance', icon: <TrendingUp className="h-4 w-4" /> },
        { id: 'settings', label: isId ? 'Pengaturan & Privasi' : 'Settings', path: '/hub/settings', icon: <Settings className="h-4 w-4" /> },
      ],
    },
  ];

  const allItems = navGroups.flatMap((g) => g.items);
  const currentLabel = allItems.find((i) => i.id === activeSection)?.label || 'Overview';

  const mobilePrimary: HubSectionKey[] = ['overview', 'catalogue', 'offers', 'rfqs'];

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-16 lg:pb-0 transition-colors">
      {/* Desktop Compact Left Navigation */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] lg:flex">
        <div className="flex h-16 items-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4">
          <Link to="/partners" aria-label="Back to COMOVIA Partners" className="inline-flex items-center">
            <ComoviaHeaderBrand showSubtitle={false} />
          </Link>
        </div>

        <nav aria-label="Partner Hub navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.groupLabel}>
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5A5A60]">
                {group.groupLabel}
              </p>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                          : 'text-[#1C1C1E] hover:bg-[#F4F2ED]'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Tenant & Role Test Context Switcher */}
        <div className="border-t border-[#E5E2DC] bg-[#F4F2ED] p-3.5 space-y-2.5 text-[11px]">
          <div>
            <label htmlFor="hub-org-switcher" className="block font-semibold text-[#5A5A60]">
              {isId ? 'Organisasi Mitra Aktif (Isolasi Tenant)' : 'Active Tenant Organization'}
            </label>
            <select
              id="hub-org-switcher"
              value={activeOrg.id}
              onChange={(e) => props.onSelectActiveOrg(e.target.value)}
              className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2 py-1.5 text-xs text-[#1C1C1E]"
            >
              {props.hubState.organizations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.tradingName || o.legalName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="hub-role-switcher" className="block font-semibold text-[#5A5A60]">
              {isId ? 'Uji Peran Anggota Tim (RBAC)' : 'Simulate Team Role (RBAC)'}
            </label>
            <select
              id="hub-role-switcher"
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value as SupplierTeamRole)}
              className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2 py-1.5 text-xs text-[#1C1C1E]"
            >
              {(Object.keys(pt.teamRoles) as SupplierTeamRole[]).map((r) => (
                <option key={r} value={r}>
                  {pt.teamRoles[r].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </aside>

      {/* Mobile "More" Drawer */}
      {mobileMoreOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] flex flex-col text-[var(--text-primary)]">
            <div className="flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4">
              <span className="text-xs font-semibold text-[var(--accent-primary)]">COMOVIA Partner Hub</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close drawer"
                className="p-1 text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {navGroups.map((group) => (
                <div key={group.groupLabel}>
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5A5A60]">
                    {group.groupLabel}
                  </p>
                  <div className="mt-1 space-y-0.5">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          navigate(item.path);
                          setMobileMoreOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs ${
                          activeSection === item.id ? 'bg-[#6B1D2F] text-white' : 'text-[#1C1C1E]'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E5E2DC] bg-[#F4F2ED] p-3 space-y-2 text-[11px]">
              <select
                aria-label={isId ? 'Organisasi Mitra Aktif' : 'Active Tenant Organization'}
                value={activeOrg.id}
                onChange={(e) => props.onSelectActiveOrg(e.target.value)}
                className="w-full rounded-sm border border-[#E5E2DC] bg-white px-2 py-1.5 text-xs text-[#1C1C1E]"
              >
                {props.hubState.organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.tradingName || o.legalName}
                  </option>
                ))}
              </select>
              <select
                aria-label={isId ? 'Peran Anggota Tim' : 'Simulate Team Role'}
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value as SupplierTeamRole)}
                className="w-full rounded-sm border border-[#E5E2DC] bg-white px-2 py-1.5 text-xs text-[#1C1C1E]"
              >
                {(Object.keys(pt.teamRoles) as SupplierTeamRole[]).map((r) => (
                  <option key={r} value={r}>
                    {pt.teamRoles[r].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close overlay"
            className="flex-1 bg-black/50"
            onClick={() => setMobileMoreOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--border-subtle)] text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              <Link to="/partners" className="font-semibold text-[var(--text-primary)] hover:underline">
                Partner Hub
              </Link>{' '}
              <span aria-hidden="true">/</span>{' '}
              <span>{currentLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeQuickToggle scope="full" showLabel={false} />
            <LanguageSelector variant="light" align="right" />
            <Link
              to="/internal/suppliers"
              className="hidden sm:inline-flex items-center gap-1 rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
            >
              {isId ? 'Konsol Internal' : 'Internal Console'}
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isId ? 'Beranda' : 'Home'}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {activeSection === 'overview' && (
            <PartnerHubOverviewView
              pt={pt}
              org={activeOrg}
              memberRole={memberRole}
              docs={orgDocs}
              products={orgProducts}
              offers={orgOffers}
              rfqs={orgRfqs}
              quotes={orgQuotes}
              orders={orgOrders}
              tickets={orgTickets}
              conversations={orgConversations}
              decisions={props.hubState.verificationDecisions}
            />
          )}

          {(activeSection === 'company' || activeSection === 'team') && (
            <PartnerHubCompanyAndTeamView
              pt={pt}
              mode={activeSection}
              org={activeOrg}
              memberRole={memberRole}
              members={orgMembers}
              onUpdateOrg={(patch) => props.onUpdateOrg(activeOrg.id, patch)}
              onAddLocation={(loc) => props.onAddLocation(activeOrg.id, loc)}
              onInviteMember={(payload) => props.onInviteMember(activeOrg.id, payload)}
              onRevokeMember={(memberId) => props.onRevokeMember(activeOrg.id, memberId)}
              onTransferOwnership={(targetMemberId) => props.onTransferOwnership(activeOrg.id, targetMemberId)}
            />
          )}

          {(activeSection === 'verification' || activeSection === 'documents') && (
            <PartnerHubVerificationAndDocsView
              pt={pt}
              mode={activeSection}
              org={activeOrg}
              memberRole={memberRole}
              docs={orgDocs}
              agreements={orgAgreements}
              decisions={props.hubState.verificationDecisions}
              onResubmitApplication={(note) => props.onResubmitApplication(activeOrg.id, note)}
              onUploadNewDocumentVersion={(payload) => props.onUploadDocumentVersion(activeOrg.id, payload)}
              onSignAgreement={(payload) => props.onSignAgreement(activeOrg.id, payload)}
            />
          )}

          {(activeSection === 'catalogue' || activeSection === 'offers') && (
            <PartnerHubCatalogueAndOffersView
              pt={pt}
              mode={activeSection}
              org={activeOrg}
              memberRole={memberRole}
              products={orgProducts}
              offers={orgOffers}
              onCreateCatalogueDraft={props.onCreateCatalogueDraft}
              onConfirmProvenanceAndSubmit={props.onConfirmCatalogueProvenance}
              onSubmitPrivateOffer={props.onSubmitPrivateOffer}
            />
          )}

          {(activeSection === 'rfqs' ||
            activeSection === 'orders' ||
            activeSection === 'quality' ||
            activeSection === 'messages' ||
            activeSection === 'support' ||
            activeSection === 'ideas' ||
            activeSection === 'performance' ||
            activeSection === 'settings') && (
            <PartnerHubOperationsAndSupportView
              pt={pt}
              mode={activeSection}
              org={activeOrg}
              memberRole={memberRole}
              rfqs={orgRfqs}
              quotes={orgQuotes}
              orders={orgOrders}
              qualityIssues={orgQuality}
              conversations={orgConversations}
              tickets={orgTickets}
              ideas={props.hubState.ideas.filter((i) => !i.organizationId || i.organizationId === activeOrg.id)}
              supportRequests={props.hubState.supportRequests.filter((s) => s.organizationId === activeOrg.id)}
              onSubmitRfqQuote={(payload) => props.onSubmitRfqQuote(activeOrg.id, payload)}
              onUpdateOrderMilestone={props.onUpdateOrderMilestone}
              onRespondCapa={props.onRespondCapa}
              onSendMessage={(convId, body) =>
                props.onSendMessage(convId, activeOrg.primaryEmail, pt.teamRoles[memberRole].label, body)
              }
              onCreateTicket={(payload) => props.onCreateTicket(activeOrg.id, payload)}
              onSubmitIdea={(payload) => props.onSubmitIdea(activeOrg.id, payload)}
              onCreateSupportRequest={(payload) => props.onCreateSupportRequest(activeOrg.id, payload)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:hidden"
      >
        {allItems
          .filter((i) => mobilePrimary.includes(i.id))
          .map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center py-2 text-[10px] font-medium ${
                  active ? 'text-[var(--accent-primary)] font-semibold' : 'text-[var(--text-secondary)]'
                }`}
              >
                {item.icon}
                <span className="mt-0.5 truncate max-w-[64px]">{item.label}</span>
              </button>
            );
          })}
        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className="flex flex-col items-center justify-center py-2 text-[10px] font-medium text-[var(--text-secondary)]"
        >
          <Menu className="h-4 w-4" />
          <span className="mt-0.5">{isId ? 'Lainnya' : 'More'}</span>
        </button>
      </nav>
    </div>
  );
};
