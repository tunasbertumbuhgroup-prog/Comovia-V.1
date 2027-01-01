import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AI_AGENTS, ORG_ID, SEED_COMMODITIES } from './data/seedData';
import {
  SEED_CONNECTED_APPS,
  SEED_CONTACTS,
  SEED_ECOSYSTEM_CATALOG,
  SEED_ORDERS,
} from './data/ecosystemSeed';
import type {
  ApprovalRequest,
  AuditLogEntry,
  AutomationJob,
  ConnectedApp,
  ContactRecord,
  ContactType,
  Incoterm,
  OrderRecord,
  PortalAudience,
  PortalUser,
  PublishedCatalogItem,
  RfqRecord,
  RfqStatus,
  StockStatus,
  SupplierRecord,
  SupplierVerificationTier,
  UserRole,
} from './types/domain';
import { createLocalDemoAdapter } from './adapters/localDemoAdapter';
import { createGoogleSheetsAdapter } from './adapters/googleSheetsAdapter';
import {
  buildIdempotencyKey,
  canTransitionRfqStatus,
  generatePermanentId,
  isDuplicateJob,
  ROLE_PROFILES,
} from './utils/workflowRules';
import {
  clearOfflineRfqOutbox,
  getOfflineRfqOutbox,
  idbGet,
  idbSet,
} from './services/offlineDb';
import { LanguageProvider } from './i18n/LanguageContext';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { ExperienceCenterModal } from './components/workspace/ExperienceCenterModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import type { WorkspaceTab } from './components/workspace/WorkspaceShell';
import type { OrderModalTarget } from './components/OrderModal';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from './lib/firebase';
import { signOutAll } from './services/multiAuth';

const CommoditiesPage = React.lazy(() =>
  import('./pages/CommoditiesPage').then((m) => ({ default: m.CommoditiesPage }))
);
const QualityPage = React.lazy(() =>
  import('./pages/QualityPage').then((m) => ({ default: m.QualityPage }))
);
const AboutPage = React.lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactRfqPage = React.lazy(() =>
  import('./pages/ContactRfqPage').then((m) => ({ default: m.ContactRfqPage }))
);
const BusinessModelPage = React.lazy(() =>
  import('./pages/EcosystemRolePages').then((m) => ({ default: m.BusinessModelPage }))
);
const BuyersPage = React.lazy(() =>
  import('./pages/EcosystemRolePages').then((m) => ({ default: m.BuyersPage }))
);
const SuppliersPage = React.lazy(() =>
  import('./pages/EcosystemRolePages').then((m) => ({ default: m.SuppliersPage }))
);
const WorkspaceShell = React.lazy(() =>
  import('./components/workspace/WorkspaceShell').then((m) => ({ default: m.WorkspaceShell }))
);
const PortalDashboard = React.lazy(() =>
  import('./components/PortalDashboard').then((m) => ({ default: m.PortalDashboard }))
);
const PortalLoginModal = React.lazy(() =>
  import('./components/PortalLoginModal').then((m) => ({ default: m.PortalLoginModal }))
);
const OrderModal = React.lazy(() =>
  import('./components/OrderModal').then((m) => ({ default: m.OrderModal }))
);
const DualPathCartDrawer = React.lazy(() =>
  import('./components/catalog/DualPathCartDrawer').then((m) => ({
    default: m.DualPathCartDrawer,
  }))
);
const PartnerLandingPage = React.lazy(() =>
  import('./pages/partners/PartnerLandingPage').then((m) => ({ default: m.PartnerLandingPage }))
);
const PartnerHelpAndLegalPage = React.lazy(() =>
  import('./pages/partners/PartnerLandingPage').then((m) => ({ default: m.PartnerHelpAndLegalPage }))
);
const PartnerOnboardingWizardPage = React.lazy(() =>
  import('./pages/partners/PartnerOnboardingWizardPage').then((m) => ({
    default: m.PartnerOnboardingWizardPage,
  }))
);
const PartnerHubShell = React.lazy(() =>
  import('./pages/hub/PartnerHubShell').then((m) => ({ default: m.PartnerHubShell }))
);
import { OfflineBanner } from './components/OfflineBanner';
import { FloatingAccountWidget } from './components/FloatingAccountWidget';
import { ComoviaFullLogo } from './components/BrandMark';
import { WorkspaceAccessGate } from './components/workspace/WorkspaceAccessGate';
import type { InternalHubTab } from './components/workspace/PartnerHubInternalConsoleView';
import type {
  DocumentCategoryGroup,
  ExtractedFieldProvenance,
  HubAuditEvent,
  HubCatalogueProduct,
  OperatingLocation,
  OrderMilestoneState,
  PartnerAgreementRecord,
  PartnerDocumentRecord,
  PartnerOrganization,
  PartnerTeamMember,
  SupplierApplicationStatus,
  SupplierPriceOffer,
  SupplierTeamRole,
} from './types/partnerHub';
import {
  PARTNER_HUB_TEST_FIXTURES,
  type PartnerHubStateSnapshot,
} from './utils/partnerHub/partnerHubSeed';
import { loadPartnerHubState, savePartnerHubState } from './services/partnerHubStore';
import {
  canTransitionCatalogueState,
  verifyAgreementSignatureAction,
} from './utils/partnerHub/stateMachines';
import {
  fetchGasStatus,
  loadDirectWorkbookConfig,
  loadSavedAppsScriptConfig,
  saveDirectWorkbookConfig,
  syncToAppsScriptGateway,
  type DirectWorkbookConfig,
  type SavedAppsScriptConfig,
} from './services/appsScriptIntegration';

import {
  DEMO_AUTHORIZED_CONTRACT_GROUP,
  DEMO_CUSTOMER_ACCOUNT_ID,
  FLEXIBLE_CATALOG_PRODUCTS,
  FLEXIBLE_PRICING_RULES,
  SEED_CUSTOMER_QUOTATIONS,
  SEED_CUSTOMER_RFQS,
} from './data/flexibleCatalogFixtures';
import type {
  CartLineItem,
  CustomerAccountContext,
  CustomerQuotationRecord,
  CustomerRfqRecord,
  DirectOrderRecord,
  DualPathCartState,
  MarketCode,
  PublicCatalogProduct,
  TransactionPath,
} from './types/pricingCommerce';
import {
  buildCartLine,
  confirmCartPriceChanges,
  createEmptyDualPathCart,
  removeCartLine,
  updateCartLineQuantity,
  upsertCartLine,
} from './utils/dualPathCart';
import {
  executeCustomerQuotationAction,
  type CustomerQuotationActionType,
} from './utils/quotationLifecycle';
import { toPublicCustomerProduct } from './utils/flexiblePricingEngine';

interface EcosystemSnapshot {
  catalogItems: PublishedCatalogItem[];
  contacts: ContactRecord[];
  orders: OrderRecord[];
  connectedApps: ConnectedApp[];
}

interface CommerceSnapshot {
  activeMarket: MarketCode;
  demoContractEnabled: boolean;
  dualPathCart: DualPathCartState;
  customerRfqs: CustomerRfqRecord[];
  customerQuotations: CustomerQuotationRecord[];
  directOrders: DirectOrderRecord[];
}

const ECOSYSTEM_KV_KEY = 'ecosystem_v1';
const PORTAL_USER_KV_KEY = 'portal_user_v1';
const COMMERCE_KV_KEY = 'commerce_v1';

function isValidExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return /^(https?:\/\/|mailto:|tel:)/i.test(trimmed);
}

function ScrollToTopOnRouteChange() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, search]);
  return null;
}

function InternalConsoleRouteElement({
  renderWorkspace,
}: {
  renderWorkspace: (tab: InternalHubTab) => React.ReactNode;
}) {
  const { section } = useParams<{ section?: string }>();
  const validTabs: InternalHubTab[] = ['suppliers', 'catalogue', 'commercial', 'contracts', 'governance'];
  const mapped: InternalHubTab = validTabs.includes(section as InternalHubTab)
    ? (section as InternalHubTab)
    : 'suppliers';
  return <>{renderWorkspace(mapped)}</>;
}

function ComoviaAppRouter() {
  const navigate = useNavigate();
  const location = useLocation();
  const isOnline = useOnlineStatus();
  const localAdapter = useMemo(() => createLocalDemoAdapter(), []);
  const [gasConfig, setGasConfig] = useState<SavedAppsScriptConfig | null>(() =>
    loadSavedAppsScriptConfig()
  );
  const [serverGasConfigured, setServerGasConfigured] = useState(false);
  const [directWorkbook, setDirectWorkbook] = useState<DirectWorkbookConfig | null>(() =>
    loadDirectWorkbookConfig()
  );
  const sheetsAdapter = useMemo(
    () =>
      createGoogleSheetsAdapter({
        gatewayBaseUrl: gasConfig?.gatewayUrl,
        serverConfigured: serverGasConfigured,
      }),
    [gasConfig?.gatewayUrl, serverGasConfigured]
  );

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('overview');
  const [role, setRole] = useState<UserRole>('managing_director');
  const [costingSeed, setCostingSeed] = useState<
    { commodityId: string; quantityMt?: number; rfqId?: string } | undefined
  >(undefined);

  const [currentUser, setCurrentUser] = useState<PortalUser | null>(null);
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [, setAuthTick] = useState(0);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginAudience, setLoginAudience] = useState<PortalAudience>('customer');
  const [orderTarget, setOrderTarget] = useState<OrderModalTarget | null>(null);

  const [ready, setReady] = useState(false);
  const [rfqs, setRfqs] = useState<RfqRecord[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [jobs, setJobs] = useState<AutomationJob[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [catalogItems, setCatalogItems] = useState<PublishedCatalogItem[]>(SEED_ECOSYSTEM_CATALOG);
  const [contacts, setContacts] = useState<ContactRecord[]>(SEED_CONTACTS);
  const [orders, setOrders] = useState<OrderRecord[]>(SEED_ORDERS);
  const [connectedApps, setConnectedApps] = useState<ConnectedApp[]>(SEED_CONNECTED_APPS);
  const [activeMarket, setActiveMarket] = useState<MarketCode>('ID_DOMESTIC');
  const [demoContractEnabled, setDemoContractEnabled] = useState(false);
  const [dualPathCart, setDualPathCart] = useState<DualPathCartState>(() =>
    createEmptyDualPathCart('guest-session')
  );
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutDirectLines, setCheckoutDirectLines] = useState<CartLineItem[] | null>(null);
  const [customerRfqs, setCustomerRfqs] = useState<CustomerRfqRecord[]>(SEED_CUSTOMER_RFQS);
  const [customerQuotations, setCustomerQuotations] = useState<CustomerQuotationRecord[]>(
    SEED_CUSTOMER_QUOTATIONS
  );
  const [directOrders, setDirectOrders] = useState<DirectOrderRecord[]>([]);
  const [hubState, setHubState] = useState<PartnerHubStateSnapshot>(PARTNER_HUB_TEST_FIXTURES);
  const [hubReady, setHubReady] = useState(false);
  const [pendingOutboxCount, setPendingOutboxCount] = useState(0);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Support legacy ?workspace=1 query parameter cleanly
  useEffect(() => {
    if (location.search.includes('workspace=1') && location.pathname !== '/workspace') {
      navigate('/workspace', { replace: true });
    }
  }, [location.search, location.pathname, navigate]);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthResolved(true);
      if (!user) {
        setCurrentUser((prev) => {
          if (!prev) return null;
          if (prev.authMode !== 'local_demo_session' || prev.audience === 'internal') {
            return null;
          }
          return prev;
        });
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    if (!fbUser || !fbUser.emailVerified) {
      setServerGasConfigured(false);
      return;
    }
    void fetchGasStatus().then((st) => {
      if (active) setServerGasConfigured(st.configured);
    });
    return () => {
      active = false;
    };
  }, [fbUser, fbUser?.uid, fbUser?.emailVerified]);

  useEffect(() => {
    const nextEndpoint = gasConfig?.gatewayUrl ?? '';
    const nextEnabled = Boolean(nextEndpoint || serverGasConfigured);
    const nextStatus: ConnectedApp['status'] = nextEnabled ? 'external_linked' : 'not_connected';
    setConnectedApps((prev) => {
      const target = prev.find((app) => app.id === 'app-gas');
      if (
        !target ||
        (target.endpointOrUrl === nextEndpoint &&
          target.enabled === nextEnabled &&
          target.status === nextStatus)
      ) {
        return prev;
      }
      return prev.map((app) =>
        app.id === 'app-gas'
          ? {
              ...app,
              endpointOrUrl: nextEndpoint,
              enabled: nextEnabled,
              status: nextStatus,
            }
          : app
      );
    });
  }, [gasConfig?.gatewayUrl, serverGasConfigured]);

  // Load persisted IndexedDB workspace & ecosystem state
  useEffect(() => {
    let active = true;
    Promise.all([
      localAdapter.loadWorkspace(),
      getOfflineRfqOutbox(),
      idbGet<EcosystemSnapshot>(ECOSYSTEM_KV_KEY),
      idbGet<PortalUser>(PORTAL_USER_KV_KEY),
      idbGet<CommerceSnapshot>(COMMERCE_KV_KEY),
    ]).then(([snap, outbox, eco, savedUser, commerce]) => {
      if (!active) return;
      setRfqs(snap.rfqs);
      setSuppliers(snap.suppliers);
      setApprovals(snap.approvals);
      setJobs(snap.jobs);
      setAuditLogs(snap.auditLogs);
      if (eco) {
        if (Array.isArray(eco.catalogItems) && eco.catalogItems.length > 0) {
          const seedById = new Map(SEED_ECOSYSTEM_CATALOG.map((s) => [s.recordId, s]));
          const existingIds = new Set(eco.catalogItems.map((i) => i.recordId));
          const merged = eco.catalogItems.map((item) => {
            const seed = seedById.get(item.recordId);
            if (seed && item.source === 'seeded_demo') {
              return {
                ...seed,
                ...item,
                supplierCompany: item.supplierCompany ?? seed.supplierCompany,
                productCategory: item.productCategory ?? seed.productCategory,
                specifications: item.specifications ?? seed.specifications,
                photoSourceNote: item.photoSourceNote ?? seed.photoSourceNote,
                imageUrl: item.imageUrl ?? seed.imageUrl,
              };
            }
            return item;
          });
          const missingSeeds = SEED_ECOSYSTEM_CATALOG.filter((s) => !existingIds.has(s.recordId));
          setCatalogItems([...missingSeeds, ...merged]);
        }
        if (Array.isArray(eco.contacts) && eco.contacts.length > 0) {
          setContacts(eco.contacts);
        }
        if (Array.isArray(eco.orders)) {
          setOrders(eco.orders);
        }
        if (Array.isArray(eco.connectedApps) && eco.connectedApps.length > 0) {
          const freshWa = SEED_CONNECTED_APPS.find((a) => a.id === 'app-whatsapp');
          setConnectedApps(
            eco.connectedApps.map((app) =>
              app.id === 'app-whatsapp' &&
              app.endpointOrUrl.includes('6281200008899') &&
              freshWa
                ? freshWa
                : app
            )
          );
        }
      }
      if (savedUser) {
        const allowSaved =
          savedUser.audience !== 'internal' &&
          (savedUser.authMode === 'local_demo_session' || Boolean(auth.currentUser));
        if (allowSaved) {
          setCurrentUser(savedUser);
        }
      }
      if (commerce) {
        if (commerce.activeMarket === 'ID_DOMESTIC' || commerce.activeMarket === 'GLOBAL_EXPORT') {
          setActiveMarket(commerce.activeMarket);
        }
        if (typeof commerce.demoContractEnabled === 'boolean') {
          setDemoContractEnabled(commerce.demoContractEnabled);
        }
        if (
          commerce.dualPathCart &&
          Array.isArray(commerce.dualPathCart.directLines) &&
          Array.isArray(commerce.dualPathCart.rfqLines)
        ) {
          setDualPathCart(commerce.dualPathCart);
        }
        if (Array.isArray(commerce.customerRfqs) && commerce.customerRfqs.length > 0) {
          setCustomerRfqs(commerce.customerRfqs);
        }
        if (
          Array.isArray(commerce.customerQuotations) &&
          commerce.customerQuotations.length > 0
        ) {
          setCustomerQuotations(commerce.customerQuotations);
        }
        if (Array.isArray(commerce.directOrders)) {
          setDirectOrders(commerce.directOrders);
        }
      }
      setPendingOutboxCount(outbox.length);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [localAdapter]);

  useEffect(() => {
    if (!ready) return;
    localAdapter.saveWorkspace({
      rfqs,
      suppliers,
      approvals,
      jobs,
      auditLogs,
      lastSyncedAt: new Date().toISOString(),
    });
  }, [ready, rfqs, suppliers, approvals, jobs, auditLogs, localAdapter]);

  useEffect(() => {
    if (!ready) return;
    void idbSet<EcosystemSnapshot>(ECOSYSTEM_KV_KEY, {
      catalogItems,
      contacts,
      orders,
      connectedApps,
    });
  }, [ready, catalogItems, contacts, orders, connectedApps]);

  useEffect(() => {
    if (!ready) return;
    void idbSet<PortalUser | null>(PORTAL_USER_KV_KEY, currentUser);
  }, [ready, currentUser]);

  useEffect(() => {
    if (!ready) return;
    void idbSet<CommerceSnapshot>(COMMERCE_KV_KEY, {
      activeMarket,
      demoContractEnabled,
      dualPathCart,
      customerRfqs,
      customerQuotations,
      directOrders,
    });
  }, [
    ready,
    activeMarket,
    demoContractEnabled,
    dualPathCart,
    customerRfqs,
    customerQuotations,
    directOrders,
  ]);

  useEffect(() => {
    let active = true;
    void loadPartnerHubState().then((snapshot) => {
      if (!active) return;
      setHubState(snapshot);
      setHubReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hubReady) return;
    void savePartnerHubState(hubState);
  }, [hubReady, hubState]);

  const syncOfflineOutbox = useCallback(async () => {
    const queued = await getOfflineRfqOutbox();
    if (queued.length === 0) return;
    setRfqs((prev) => {
      const existingIds = new Set(prev.map((r) => r.recordId));
      const newOnes = queued
        .filter((q) => !existingIds.has(q.recordId))
        .map((q) => ({ ...q, source: 'offline_sync' as const }));
      return [...newOnes, ...prev];
    });
    await clearOfflineRfqOutbox();
    setPendingOutboxCount(0);
  }, []);

  useEffect(() => {
    if (isOnline && pendingOutboxCount > 0 && ready) {
      syncOfflineOutbox();
    }
  }, [isOnline, pendingOutboxCount, ready, syncOfflineOutbox]);

  const appendAudit = (
    action: string,
    entityId: string,
    dataTier: AuditLogEntry['dataTier'],
    details: string,
    actor = ROLE_PROFILES[role].holderName,
    actorRole: AuditLogEntry['actorRole'] = role
  ) => {
    const entry: AuditLogEntry = {
      recordId: generatePermanentId('AUD', 1400 + auditLogs.length + 1),
      orgId: ORG_ID,
      timestamp: new Date().toISOString(),
      actor,
      actorRole,
      action,
      entityId,
      dataTier,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const upsertContact = (payload: {
    type: ContactType;
    name: string;
    companyName: string;
    email: string;
    phone: string;
    countryOrCity: string;
    commodityFocus: string;
    source: ContactRecord['source'];
    notes: string;
    nextFollowUpDate?: string;
  }) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanPhoneDigits = payload.phone.replace(/\D/g, '');
    const now = new Date().toISOString();

    setContacts((prev) => {
      const existingIdx = prev.findIndex((c) => {
        const matchEmail = cleanEmail && c.email.trim().toLowerCase() === cleanEmail;
        const matchPhone =
          cleanPhoneDigits.length >= 8 &&
          c.phone.replace(/\D/g, '') === cleanPhoneDigits;
        return Boolean(matchEmail || matchPhone);
      });

      if (existingIdx >= 0) {
        const copy = [...prev];
        const curr = copy[existingIdx];
        copy[existingIdx] = {
          ...curr,
          name: curr.name || payload.name,
          companyName: curr.companyName || payload.companyName,
          email: curr.email || payload.email,
          phone: curr.phone || payload.phone,
          countryOrCity: curr.countryOrCity || payload.countryOrCity,
          commodityFocus: curr.commodityFocus || payload.commodityFocus,
          notes:
            payload.notes && !curr.notes.includes(payload.notes)
              ? `${curr.notes}\n${payload.notes}`.trim()
              : curr.notes,
          updatedAt: now,
        };
        return copy;
      }

      const nextRecord: ContactRecord = {
        recordId: generatePermanentId('CNT', 100 + prev.length + 1),
        orgId: ORG_ID,
        type: payload.type,
        name: payload.name.trim(),
        companyName: payload.companyName.trim() || 'Independent',
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        countryOrCity: payload.countryOrCity.trim() || 'Indonesia',
        commodityFocus: payload.commodityFocus.trim(),
        source: payload.source,
        notes: payload.notes.trim(),
        nextFollowUpDate: payload.nextFollowUpDate,
        activities: [],
        createdAt: now,
        updatedAt: now,
      };
      return [nextRecord, ...prev];
    });
  };

  const handleSubmitRfq = async (payload: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    country: string;
    commodityId: string;
    quantityMt: number;
    incoterm: Incoterm;
    destinationPort: string;
    targetDelivery: string;
    notes: string;
  }) => {
    const cmd = SEED_COMMODITIES.find((c) => c.id === payload.commodityId) ?? SEED_COMMODITIES[0];
    const now = new Date().toISOString();
    const recordId = generatePermanentId('RFQ', 100 + rfqs.length + 1);
    const estUnit = cmd.defaultPurchaseUsdPerMt * 1.18;
    const record: RfqRecord = {
      recordId,
      orgId: ORG_ID,
      version: 1,
      createdAt: now,
      updatedAt: now,
      companyName: payload.companyName,
      contactName: payload.contactName,
      email: payload.email,
      phone: payload.phone,
      country: payload.country,
      commodityId: cmd.id,
      commodityName: cmd.name,
      quantityMt: payload.quantityMt,
      incoterm: payload.incoterm,
      destinationPort: payload.destinationPort,
      targetDelivery: payload.targetDelivery,
      notes: payload.notes,
      status: 'new',
      source: isOnline ? 'public_form' : 'offline_sync',
      assignedRole: 'commercial_lead',
      estimatedValueUsd: Math.round(estUnit * payload.quantityMt),
    };

    const submitRes = await localAdapter.submitRfq(record);
    setRfqs((prev) => [record, ...prev]);
    if (!submitRes.synced) {
      setPendingOutboxCount((c) => c + 1);
    }

    const idemKey = buildIdempotencyKey('rfq.created', recordId, 1);
    setJobs((prev) => {
      if (isDuplicateJob(prev, idemKey)) return prev;
      return [
        {
          recordId: generatePermanentId('JOB', 800 + prev.length + 1),
          orgId: ORG_ID,
          version: 1,
          eventType: 'rfq.created',
          idempotencyKey: idemKey,
          payloadSummary: `Queue triage & specification check for ${payload.companyName} (${payload.quantityMt} MT ${cmd.shortName})`,
          targetAdapter: 'sheets_sync',
          status: isOnline ? 'completed' : 'queued',
          attempts: 1,
          maxAttempts: 3,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ];
    });

    upsertContact({
      type: 'buyer',
      name: payload.contactName,
      companyName: payload.companyName,
      email: payload.email,
      phone: payload.phone,
      countryOrCity: payload.country,
      commodityFocus: cmd.name,
      source: 'rfq_auto',
      notes: `Auto-saved from ${recordId} (${payload.quantityMt} MT ${payload.incoterm}).`,
    });

    appendAudit(
      'RFQ_CREATED',
      recordId,
      'PUBLIC',
      `${payload.companyName} requested ${payload.quantityMt} MT ${cmd.shortName} (${payload.incoterm} ${payload.destinationPort}).`,
      payload.contactName,
      'public_visitor'
    );

    return { record, offlineQueued: !submitRes.synced };
  };

  const handleTransitionRfqStatus = (recordId: string, nextStatus: RfqStatus) => {
    setRfqs((prev) =>
      prev.map((r) => {
        if (r.recordId !== recordId) return r;
        if (!canTransitionRfqStatus(r.status, nextStatus)) return r;
        return {
          ...r,
          status: nextStatus,
          version: r.version + 1,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    appendAudit('RFQ_STAGE_UPDATED', recordId, 'OPERATIONAL', `Stage transitioned to ${nextStatus}.`);
  };

  const handleAddSupplier = (payload: {
    companyName: string;
    originRegion: string;
    commodityIds: string[];
    verificationTier: SupplierVerificationTier;
    monthlyCapacityMt: number;
    leadTimeDays: number;
    contactPerson: string;
    notes: string;
  }) => {
    const now = new Date().toISOString();
    const recordId = generatePermanentId('SUP', 10 + suppliers.length + 1);
    const rec: SupplierRecord = {
      recordId,
      orgId: ORG_ID,
      version: 1,
      createdAt: now,
      updatedAt: now,
      companyName: payload.companyName,
      originRegion: payload.originRegion,
      commodityIds: payload.commodityIds,
      verificationTier: payload.verificationTier,
      monthlyCapacityMt: payload.monthlyCapacityMt,
      leadTimeDays: payload.leadTimeDays,
      qcStatus: 'inspection_due',
      contactPerson: payload.contactPerson,
      lastAuditDate: now.slice(0, 10),
      notes: payload.notes,
    };
    setSuppliers((prev) => [rec, ...prev]);
    setJobs((prev) => [
      {
        recordId: generatePermanentId('JOB', 800 + prev.length + 1),
        orgId: ORG_ID,
        version: 1,
        eventType: 'supplier.updated',
        idempotencyKey: buildIdempotencyKey('supplier.updated', recordId, 1),
        payloadSummary: `Schedule onboarding QC review for ${payload.companyName}`,
        targetAdapter: 'audit_log',
        status: 'completed',
        attempts: 1,
        maxAttempts: 3,
        createdAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
    upsertContact({
      type: 'supplier',
      name: payload.contactPerson,
      companyName: payload.companyName,
      email: '',
      phone: '',
      countryOrCity: payload.originRegion,
      commodityFocus: payload.commodityIds.join(', '),
      source: 'supplier_sync',
      notes: payload.notes || `Auto-saved from supplier ${recordId}.`,
    });
    appendAudit('SUPPLIER_ADDED', recordId, 'OPERATIONAL', `Registered ${payload.companyName} (${payload.originRegion}).`);
  };

  const handleSubmitCostingApproval = (payload: {
    title: string;
    summary: string;
    relatedRecordId: string;
    amountUsd: number;
  }) => {
    const now = new Date().toISOString();
    const recordId = generatePermanentId('APR', 300 + approvals.length + 1);
    const apr: ApprovalRequest = {
      recordId,
      orgId: ORG_ID,
      version: 1,
      createdAt: now,
      updatedAt: now,
      category: 'commercial_price',
      title: payload.title,
      summary: payload.summary,
      relatedRecordId: payload.relatedRecordId,
      requestedByAgentOrRole: ROLE_PROFILES[role].title,
      amountUsd: payload.amountUsd,
      requiredRoles: ['managing_director', 'commercial_lead', 'finance_controller'],
      status: 'pending',
    };
    setApprovals((prev) => [apr, ...prev]);
    appendAudit('APPROVAL_REQUESTED', recordId, 'FINANCE_RESTRICTED', payload.title);
    setWorkspaceTab('automation');
  };

  const handleDecideApproval = (
    recordId: string,
    decision: 'approved' | 'rejected',
    note: string
  ) => {
    const now = new Date().toISOString();
    const actor = ROLE_PROFILES[role].holderName;
    let relatedRfqId = '';

    setApprovals((prev) =>
      prev.map((a) => {
        if (a.recordId !== recordId) return a;
        relatedRfqId = a.relatedRecordId;
        return {
          ...a,
          status: decision,
          version: a.version + 1,
          updatedAt: now,
          decidedBy: actor,
          decidedAt: now,
          decisionNote: note,
        };
      })
    );

    if (relatedRfqId.startsWith('RFQ-') && decision === 'approved') {
      setRfqs((prev) =>
        prev.map((r) =>
          r.recordId === relatedRfqId && canTransitionRfqStatus(r.status, 'quoted')
            ? { ...r, status: 'quoted', version: r.version + 1, updatedAt: now }
            : r
        )
      );
    }

    appendAudit(
      decision === 'approved' ? 'APPROVAL_GRANTED' : 'APPROVAL_REJECTED',
      recordId,
      'AI_GOVERNANCE',
      `${actor} (${ROLE_PROFILES[role].title}) ${decision} ${recordId}${note ? `: ${note}` : '.'}`
    );
  };

  const handleGasConfigChange = (next: SavedAppsScriptConfig | null) => {
    setGasConfig(next);
    setConnectedApps((prev) =>
      prev.map((app) =>
        app.id === 'app-gas'
          ? {
              ...app,
              endpointOrUrl: next?.gatewayUrl ?? '',
              enabled: Boolean(next?.gatewayUrl || serverGasConfigured),
              status: next?.gatewayUrl || serverGasConfigured ? 'external_linked' : 'not_connected',
            }
          : app
      )
    );
  };

  const handleDirectWorkbookChange = (next: DirectWorkbookConfig | null) => {
    setDirectWorkbook(next);
    if (next) {
      saveDirectWorkbookConfig(next);
    }
  };

  const handleRetryJob = (recordId: string) => {
    const job = jobs.find((j) => j.recordId === recordId);
    const isConnected = Boolean(gasConfig?.gatewayUrl || serverGasConfigured);

    if (!job || !isConnected) {
      setJobs((prev) =>
        prev.map((j) =>
          j.recordId === recordId
            ? {
                ...j,
                attempts: j.attempts + 1,
                updatedAt: new Date().toISOString(),
                lastError:
                  'Belum terhubung ke Google Apps Script. Hubungkan URL /exec di tab Cloud Notes & Data Adapters.',
              }
            : j
        )
      );
      appendAudit('JOB_RETRY_ATTEMPTED', recordId, 'AI_GOVERNANCE', 'Retried job while Apps Script gateway is not connected.');
      return;
    }

    const mappedAction =
      job.eventType === 'rfq.created'
        ? 'rfq.create'
        : job.eventType === 'supplier.updated'
        ? 'supplier.upsert'
        : job.eventType === 'quotation.drafted'
        ? 'quotation.drafted'
        : 'audit.append';

    void syncToAppsScriptGateway({
      gatewayUrl: gasConfig?.gatewayUrl,
      action: mappedAction,
      idempotencyKey: job.idempotencyKey,
      payload: {
        recordId: job.recordId,
        eventType: job.eventType,
        summary: job.payloadSummary,
        targetAdapter: job.targetAdapter,
      },
    }).then((res) => {
      const now = new Date().toISOString();
      setJobs((prev) =>
        prev.map((j) =>
          j.recordId === recordId
            ? res.ok
              ? {
                  ...j,
                  status: 'completed',
                  attempts: j.attempts + 1,
                  updatedAt: now,
                  lastError: undefined,
                }
              : {
                  ...j,
                  status: 'failed',
                  attempts: j.attempts + 1,
                  updatedAt: now,
                  lastError: res.error || 'Sinkronisasi ke Apps Script gagal.',
                }
            : j
        )
      );
      appendAudit(
        res.ok ? 'JOB_SYNCED_GAS' : 'JOB_RETRY_FAILED',
        recordId,
        'AI_GOVERNANCE',
        res.ok
          ? `Successfully synced ${recordId} via Google Apps Script gateway.`
          : `Failed syncing ${recordId}: ${res.error || 'unknown error'}`
      );
    });
  };

  const handleOpenLogin = (audience: PortalAudience = 'customer') => {
    setLoginAudience(audience);
    setLoginOpen(true);
  };

  const handleSignIn = (user: PortalUser) => {
    setCurrentUser(user);
    if (user.audience === 'internal') {
      if (user.internalRole) {
        setRole(user.internalRole);
      }
      setWorkspaceTab('overview');
      navigate('/workspace');
    } else {
      upsertContact({
        type: user.audience === 'external' ? 'external_partner' : 'buyer',
        name: user.name,
        companyName: user.companyName,
        email: user.email,
        phone: user.phone,
        countryOrCity: 'Indonesia',
        commodityFocus: user.audience === 'external' ? 'Mitra Supplier / Eksternal' : 'Pembeli Portal',
        source: 'manual',
        notes: `Signed in via Portal (${user.audience}) on ${new Date().toISOString().slice(0, 10)}.`,
      });
      navigate('/portal');
    }
    appendAudit(
      'PORTAL_SIGN_IN',
      user.id,
      'OPERATIONAL',
      `${user.name} (${user.audience}) signed in via ${user.providerLabel || user.authMode}.`,
      user.name,
      user.audience === 'internal' ? user.internalRole ?? role : 'public_visitor'
    );
  };

  const widgetUser: PortalUser | null = useMemo(() => {
    if (currentUser) return currentUser;
    if (!fbUser) return null;
    const primaryProvider = fbUser.providerData[0]?.providerId ?? '';
    const providerLabel = primaryProvider.includes('google')
      ? 'Google'
      : primaryProvider.includes('microsoft')
      ? 'Microsoft'
      : primaryProvider.includes('apple')
      ? 'Apple'
      : primaryProvider.includes('linkedin')
      ? 'LinkedIn'
      : primaryProvider === 'password'
      ? 'Email'
      : 'Firebase';
    return {
      id: fbUser.uid,
      audience: 'customer',
      name:
        fbUser.displayName ||
        (fbUser.email ? fbUser.email.split('@')[0] : 'COMOVIA User'),
      email: fbUser.email || '',
      phone: fbUser.phoneNumber || '',
      companyName: 'Connected Account',
      signedInAt: fbUser.metadata.lastSignInTime || new Date().toISOString(),
      authMode: primaryProvider.includes('google')
        ? 'firebase_google'
        : primaryProvider === 'password'
        ? 'firebase_email'
        : 'firebase_oauth',
      providerLabel,
      photoURL: fbUser.photoURL || undefined,
    };
  }, [currentUser, fbUser]);

  const handleSignOut = () => {
    const active = currentUser ?? widgetUser;
    if (active) {
      appendAudit('PORTAL_SIGN_OUT', active.id, 'OPERATIONAL', `${active.name} signed out.`);
    }
    void signOutAll().catch((err) => {
      console.error('Sign-out error:', err);
    });
    setCurrentUser(null);
    setFbUser(null);
    navigate('/');
  };

  const handleSubmitOrder = (payload: {
    type: 'order' | 'restock_alert';
    productId: string;
    productName: string;
    division: OrderRecord['division'];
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
  }): OrderRecord => {
    const now = new Date().toISOString();
    const record: OrderRecord = {
      recordId: generatePermanentId('ORD', orders.length + 1),
      orgId: ORG_ID,
      type: payload.type,
      productId: payload.productId,
      productName: payload.productName,
      division: payload.division,
      buyerName: payload.buyerName,
      companyName: payload.companyName,
      email: payload.email,
      phone: payload.phone,
      quantity: payload.quantity,
      unit: payload.unit,
      estimatedTotal: payload.estimatedTotal,
      currency: payload.currency,
      orderChannel: payload.orderChannel,
      notes: payload.notes,
      status: payload.type === 'restock_alert' ? 'awaiting_restock' : 'new',
      createdAt: now,
    };
    setOrders((prev) => [record, ...prev]);

    upsertContact({
      type: 'buyer',
      name: payload.buyerName,
      companyName: payload.companyName,
      email: payload.email,
      phone: payload.phone,
      countryOrCity: 'Indonesia',
      commodityFocus: payload.productName,
      source: 'order_auto',
      notes: `${payload.type === 'restock_alert' ? 'Restock alert' : 'Order'} ${record.recordId}: ${payload.quantity} ${payload.unit}.`,
    });

    appendAudit(
      payload.type === 'restock_alert' ? 'RESTOCK_ALERT_CREATED' : 'ORDER_CREATED',
      record.recordId,
      'PUBLIC',
      `${payload.buyerName} (${payload.companyName}) — ${payload.productName} x${payload.quantity}.`,
      payload.buyerName,
      'public_visitor'
    );
    return record;
  };

  const handleAddContact = (payload: {
    type: ContactType;
    name: string;
    companyName: string;
    email: string;
    phone: string;
    countryOrCity: string;
    commodityFocus: string;
    notes: string;
    nextFollowUpDate?: string;
  }) => {
    upsertContact({ ...payload, source: 'manual' });
    appendAudit('CONTACT_SAVED', payload.companyName || payload.name, 'OPERATIONAL', `Saved ${payload.type} contact: ${payload.name}.`);
  };

  const handleLogContactActivity = (
    contactId: string,
    channel: 'whatsapp' | 'email' | 'phone' | 'note',
    summary: string
  ) => {
    const now = new Date().toISOString();
    setContacts((prev) =>
      prev.map((c) =>
        c.recordId === contactId
          ? {
              ...c,
              updatedAt: now,
              activities: [
                {
                  id: `ACT-${Date.now().toString(36).toUpperCase()}`,
                  timestamp: now,
                  channel,
                  summary,
                },
                ...c.activities,
              ],
            }
          : c
      )
    );
    appendAudit('CONTACT_ACTIVITY_LOGGED', contactId, 'OPERATIONAL', `[${channel}] ${summary}`);
  };

  const handleSaveRfqToContacts = (rfq: RfqRecord) => {
    upsertContact({
      type: 'buyer',
      name: rfq.contactName,
      companyName: rfq.companyName,
      email: rfq.email,
      phone: rfq.phone,
      countryOrCity: rfq.country,
      commodityFocus: rfq.commodityName,
      source: 'rfq_auto',
      notes: `Saved manually from ${rfq.recordId} (${rfq.quantityMt} MT ${rfq.incoterm} ${rfq.destinationPort}).`,
    });
    appendAudit('CONTACT_SAVED_FROM_RFQ', rfq.recordId, 'OPERATIONAL', `Saved buyer ${rfq.contactName} (${rfq.companyName}) to CRM.`);
  };

  const handlePublishCatalogItem = (
    item: Omit<PublishedCatalogItem, 'recordId' | 'orgId' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    const recordId = generatePermanentId('CAT', 100 + catalogItems.length + 1);
    const created: PublishedCatalogItem = {
      ...item,
      recordId,
      orgId: ORG_ID,
      createdAt: now,
      updatedAt: now,
    };
    setCatalogItems((prev) => [created, ...prev]);
    appendAudit(
      'CATALOG_ITEM_UPLOADED',
      recordId,
      'OPERATIONAL',
      `Uploaded "${created.name}" (${created.division}, fee ${created.feePercent}%, published=${created.publishedToPublic}).`
    );
  };

  const handleUpdateCatalogStock = (recordId: string, stockStatus: StockStatus) => {
    const now = new Date().toISOString();
    setCatalogItems((prev) =>
      prev.map((item) =>
        item.recordId === recordId ? { ...item, stockStatus, updatedAt: now } : item
      )
    );
    appendAudit('CATALOG_STOCK_UPDATED', recordId, 'PUBLIC', `Stock status set to ${stockStatus}.`);
  };

  const handleToggleCatalogPublish = (recordId: string) => {
    const now = new Date().toISOString();
    setCatalogItems((prev) =>
      prev.map((item) =>
        item.recordId === recordId
          ? { ...item, publishedToPublic: !item.publishedToPublic, updatedAt: now }
          : item
      )
    );
    appendAudit('CATALOG_PUBLISH_TOGGLED', recordId, 'PUBLIC', 'Toggled public visibility.');
  };

  const handleUpdateCatalogItem = (
    recordId: string,
    patch: Partial<
      Pick<
        PublishedCatalogItem,
        'name' | 'summary' | 'imageUrl' | 'videoUrl' | 'pdfAssetUrl' | 'mediaFiles'
      >
    >
  ) => {
    const now = new Date().toISOString();
    setCatalogItems((prev) =>
      prev.map((item) =>
        item.recordId === recordId ? { ...item, ...patch, updatedAt: now } : item
      )
    );
    appendAudit('CATALOG_MEDIA_UPDATED', recordId, 'OPERATIONAL', 'Updated catalog media assets.');
  };

  const handleDeleteCatalogItem = (recordId: string) => {
    setCatalogItems((prev) => prev.filter((item) => item.recordId !== recordId));
    appendAudit('CATALOG_ITEM_DELETED', recordId, 'OPERATIONAL', 'Removed catalog item.');
  };

  const handleSaveConnectedApp = (appId: string, endpointOrUrl: string, enabled: boolean) => {
    const clean = endpointOrUrl.trim();
    setConnectedApps((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        const nextStatus: ConnectedApp['status'] =
          isValidExternalUrl(clean) && enabled
            ? 'external_linked'
            : app.status === 'active_local_demo' && enabled
            ? 'active_local_demo'
            : clean
            ? 'ready_to_configure'
            : 'not_connected';
        return {
          ...app,
          endpointOrUrl: clean,
          enabled,
          status: nextStatus,
        };
      })
    );
    appendAudit('APP_INTEGRATION_UPDATED', appId, 'AI_GOVERNANCE', `Updated endpoint/status (enabled=${enabled}).`);
  };

  const handleAddConnectedApp = (payload: {
    name: string;
    category: ConnectedApp['category'];
    description: string;
    endpointOrUrl: string;
    syncScope: string;
  }) => {
    const id = `app-custom-${Date.now().toString(36)}`;
    const clean = payload.endpointOrUrl.trim();
    const newApp: ConnectedApp = {
      id,
      name: payload.name,
      category: payload.category,
      description: payload.description,
      endpointOrUrl: clean,
      syncScope: payload.syncScope,
      status: isValidExternalUrl(clean) ? 'external_linked' : 'ready_to_configure',
      ownerNote: 'Aplikasi kustom ditambahkan melalui Integrasi Hub.',
      enabled: Boolean(clean),
    };
    setConnectedApps((prev) => [newApp, ...prev]);
    appendAudit('APP_INTEGRATION_ADDED', id, 'AI_GOVERNANCE', `Added connected app: ${payload.name}.`);
  };

  const publicFlexibleProducts = useMemo(
    () => FLEXIBLE_CATALOG_PRODUCTS.map((p) => toPublicCustomerProduct(p)),
    []
  );

  const isContractDemoActive =
    demoContractEnabled || currentUser?.id === DEMO_CUSTOMER_ACCOUNT_ID;

  const customerContext: CustomerAccountContext = useMemo(
    () =>
      isContractDemoActive
        ? {
            isAuthenticated: true,
            customerId: DEMO_CUSTOMER_ACCOUNT_ID,
            accountId: DEMO_CUSTOMER_ACCOUNT_ID,
            segment: 'contract_b2b',
            approvedAccountIds: [DEMO_AUTHORIZED_CONTRACT_GROUP],
          }
        : currentUser
        ? {
            isAuthenticated: true,
            customerId: currentUser.id,
            accountId: currentUser.id,
            companyName: currentUser.companyName,
            contactName: currentUser.name,
            email: currentUser.email,
            phone: currentUser.phone,
            segment: currentUser.audience === 'customer' ? 'b2b' : 'guest',
            approvedAccountIds: [],
          }
        : {
            isAuthenticated: false,
            customerId: null,
            accountId: null,
            segment: 'guest',
            approvedAccountIds: [],
          },
    [isContractDemoActive, currentUser]
  );

  const handleAddToCart = useCallback(
    (params: {
      product: PublicCatalogProduct;
      variantId: string;
      market: MarketCode;
      quantity: number;
      requestedPath: TransactionPath;
      isExceptionRequest?: boolean;
      notes?: string;
    }): { ok: boolean; error?: string } => {
      const built = buildCartLine({
        product: params.product,
        variantId: params.variantId,
        market: params.market,
        quantity: params.quantity,
        requestedPath: params.requestedPath,
        rules: FLEXIBLE_PRICING_RULES,
        customer: customerContext,
        isExceptionRequest: params.isExceptionRequest,
        notes: params.notes,
      });
      if (!built.line) {
        return { ok: false, error: built.error || 'Tidak dapat menambahkan item ke keranjang.' };
      }
      setDualPathCart((prev) => upsertCartLine(prev, built.line!));
      setCartDrawerOpen(true);
      return { ok: true };
    },
    [customerContext]
  );

  const handleUpdateCartQty = useCallback(
    (lineId: string, nextQuantity: number) => {
      setDualPathCart((prev) =>
        updateCartLineQuantity({
          cart: prev,
          lineId,
          quantity: nextQuantity,
          products: publicFlexibleProducts,
          rules: FLEXIBLE_PRICING_RULES,
          customer: customerContext,
        })
      );
    },
    [publicFlexibleProducts, customerContext]
  );

  const handleRemoveCartLine = useCallback((lineId: string) => {
    setDualPathCart((prev) => removeCartLine(prev, lineId));
  }, []);

  const handleMoveToRfqException = useCallback(
    (line: CartLineItem) => {
      const prod = publicFlexibleProducts.find((p) => p.productId === line.productId);
      if (!prod) return;
      const rebuilt = buildCartLine({
        product: prod,
        variantId: line.variantId,
        market: line.market,
        quantity: line.quantity,
        requestedPath: 'rfq',
        rules: FLEXIBLE_PRICING_RULES,
        customer: customerContext,
        isExceptionRequest: true,
        exceptionReason: 'Below MOQ exception review requested from Dual-Path Cart.',
        notes: line.notes,
      });
      if (rebuilt.line) {
        setDualPathCart((prev) => upsertCartLine(removeCartLine(prev, line.lineId), rebuilt.line!));
      }
    },
    [publicFlexibleProducts, customerContext]
  );

  const handleConfirmPriceChanges = useCallback(() => {
    setDualPathCart((prev) => confirmCartPriceChanges(prev));
  }, []);

  const handleProceedToDirectCheckout = useCallback(() => {
    if (dualPathCart.directLines.length === 0) return;
    setCheckoutDirectLines([...dualPathCart.directLines]);
    setCartDrawerOpen(false);
  }, [dualPathCart.directLines]);

  const handleProceedToMultiLineRfq = useCallback(() => {
    setCartDrawerOpen(false);
    navigate('/contact?mode=rfq-cart');
  }, [navigate]);

  const handleSaveCustomerRfq = useCallback((rfq: CustomerRfqRecord) => {
    setCustomerRfqs((prev) => [rfq, ...prev]);
  }, []);

  const handleClearSubmittedCartRfqLines = useCallback(() => {
    setDualPathCart((prev) => ({
      ...prev,
      rfqLines: [],
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleSaveDirectOrder = useCallback((order: DirectOrderRecord) => {
    setDirectOrders((prev) => [order, ...prev]);
  }, []);

  const handleClearDirectCartLines = useCallback(() => {
    setDualPathCart((prev) => ({
      ...prev,
      directLines: [],
      updatedAt: new Date().toISOString(),
    }));
    setCheckoutDirectLines(null);
  }, []);

  const handleQuotationAction = useCallback(
    (
      quotationId: string,
      revisionId: string,
      action: CustomerQuotationActionType,
      note?: string
    ) => {
      if (!currentUser) return;
      setCustomerQuotations((prev) =>
        prev.map((q) => {
          if (q.quotationId !== quotationId) return q;
          const res = executeCustomerQuotationAction({
            quotation: q,
            requesterAccountId: currentUser.id,
            revisionId,
            action,
            note,
          });
          return res.ok ? res.updatedQuotation : q;
        })
      );
    },
    [currentUser]
  );

  const handleRequestFreshQuotation = useCallback(
    (expiredQuoId: string) => {
      navigate(`/contact?reQuote=${encodeURIComponent(expiredQuoId)}`);
    },
    [navigate]
  );

  const handleSignInDemoContractAccount = useCallback(() => {
    setDemoContractEnabled(true);
    setCurrentUser({
      id: DEMO_CUSTOMER_ACCOUNT_ID,
      audience: 'customer',
      name: 'Budi Santoso (DEMO Contract Buyer)',
      email: 'procurement@demo-contract.comovia.example',
      phone: '+62 811 0000 1234',
      companyName: 'PT. Demo Mitra Kontrak Nusantara (DEMO)',
      signedInAt: new Date().toISOString(),
      authMode: 'local_demo_session',
      providerLabel: 'Demo Contract Session',
    });
    navigate('/portal');
  }, [navigate]);

  const totalCartItems = dualPathCart.directLines.length + dualPathCart.rfqLines.length;

  const openPortalOrLogin = () => {
    if (currentUser?.audience === 'internal') {
      navigate('/workspace');
    } else if (currentUser) {
      navigate('/portal');
    } else {
      navigate('/portal');
    }
  };

  const openWorkspace = (tab: WorkspaceTab = 'overview') => {
    setWorkspaceTab(tab);
    navigate('/workspace');
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4">
        <div className="flex flex-col items-center text-center">
          <ComoviaFullLogo className="h-28 sm:h-36 w-auto" />
          <p className="mt-4 text-xs font-medium tracking-[0.12em] uppercase text-[var(--text-secondary)]">
            Preparing COMOVIA®…
          </p>
        </div>
      </div>
    );
  }

  const makeHubAuditEvent = (
    orgId: string,
    actorName: string,
    actorRole: string,
    action: string,
    entityType: string,
    entityId: string,
    summary: string,
    outcome: HubAuditEvent['outcome'] = 'recorded'
  ): HubAuditEvent => ({
    id: `AUD-HUB-${Date.now().toString(36).toUpperCase()}`,
    organizationId: orgId,
    actorId: actorName.toLowerCase().replace(/\s+/g, '-'),
    actorName,
    actorRole,
    action,
    entityType,
    entityId,
    outcome,
    correlationId: `CORR-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    summary,
  });

  const handleCompletePartnerOnboarding = (payload: {
    org: PartnerOrganization;
    ownerMember: PartnerTeamMember;
    docs: PartnerDocumentRecord[];
  }) => {
    setHubState((prev) => ({
      ...prev,
      activeSupplierOrgId: payload.org.id,
      organizations: [payload.org, ...prev.organizations],
      teamMembers: [payload.ownerMember, ...prev.teamMembers],
      documents: [...payload.docs, ...prev.documents],
      auditEvents: [
        makeHubAuditEvent(
          payload.org.id,
          payload.org.primaryContactName,
          'organization_owner',
          'PARTNER_APPLICATION_SUBMITTED',
          'partner_application',
          payload.org.id,
          `${payload.org.legalName} mengajukan kemitraan (${payload.org.categories.join(', ')}). Menunggu verifikasi internal.`
        ),
        ...prev.auditEvents,
      ],
    }));
    upsertContact({
      type: 'supplier',
      name: payload.org.primaryContactName,
      companyName: payload.org.legalName,
      email: payload.org.primaryEmail,
      phone: payload.org.primaryPhone || '',
      countryOrCity: payload.org.country,
      commodityFocus: payload.org.categories.join(', '),
      source: 'supplier_sync',
      notes: `Partner Hub Application ${payload.org.id} submitted (${payload.docs.length} docs).`,
    });
  };

  const handleHubUpdateOrg = (orgId: string, patch: Partial<PartnerOrganization>) => {
    const now = new Date().toISOString();
    setHubState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, ...patch, updatedAt: now } : o
      ),
      auditEvents: [
        makeHubAuditEvent(
          orgId,
          'Partner Admin',
          'company_admin',
          'ORGANIZATION_PROFILE_UPDATED',
          'organization',
          orgId,
          'Data profil organisasi mitra diperbarui.'
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubAddLocation = (orgId: string, loc: OperatingLocation) => {
    const now = new Date().toISOString();
    setHubState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, locations: [...o.locations, loc], updatedAt: now } : o
      ),
      auditEvents: [
        makeHubAuditEvent(
          orgId,
          'Partner Admin',
          'company_admin',
          'OPERATING_LOCATION_ADDED',
          'location',
          loc.id,
          `Lokasi ${loc.name} (${loc.regionCity}) ditambahkan.`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubInviteMember = (
    orgId: string,
    payload: { name: string; email: string; role: SupplierTeamRole }
  ) => {
    const memberId = `MEM-${Date.now().toString(36).toUpperCase()}`;
    const newMember: PartnerTeamMember = {
      id: memberId,
      organizationId: orgId,
      userId: `USR-${Date.now().toString(36).toUpperCase()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      role: payload.role,
      status: 'invited',
      expiresAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
    };
    setHubState((prev) => ({
      ...prev,
      teamMembers: [...prev.teamMembers, newMember],
      auditEvents: [
        makeHubAuditEvent(
          orgId,
          'Organization Owner',
          'organization_owner',
          'TEAM_MEMBER_INVITED',
          'team_member',
          memberId,
          `Undangan peran ${payload.role} dikirim ke ${newMember.email}.`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubRevokeMember = (orgId: string, memberId: string) => {
    setHubState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) =>
        m.id === memberId && m.organizationId === orgId ? { ...m, status: 'revoked' } : m
      ),
      auditEvents: [
        makeHubAuditEvent(
          orgId,
          'Organization Owner',
          'organization_owner',
          'TEAM_MEMBER_REVOKED',
          'team_member',
          memberId,
          `Akses anggota ${memberId} dicabut.`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubTransferOwnership = (orgId: string, targetMemberId: string) => {
    setHubState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) => {
        if (m.organizationId !== orgId) return m;
        if (m.id === targetMemberId) return { ...m, role: 'organization_owner', status: 'active' };
        if (m.role === 'organization_owner') return { ...m, role: 'company_admin' };
        return m;
      }),
      auditEvents: [
        makeHubAuditEvent(
          orgId,
          'Organization Owner',
          'organization_owner',
          'OWNERSHIP_TRANSFERRED',
          'organization',
          orgId,
          `Pengalihan hak Organization Owner kepada ${targetMemberId} tercatat.`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubResubmitApplication = (orgId: string, note: string) => {
    const now = new Date().toISOString();
    setHubState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, applicationStatus: 'RESUBMITTED', updatedAt: now } : o
      ),
      verificationDecisions: [
        {
          id: `VER-${Date.now().toString(36).toUpperCase()}`,
          organizationId: orgId,
          fromStatus: 'NEEDS_REVISION',
          toStatus: 'RESUBMITTED',
          actorId: 'PARTNER-OWNER',
          actorName: 'Mitra Pengaju',
          actorRole: 'onboarding_verifier',
          reasonCode: 'PARTNER_RESUBMISSION',
          explanation: note,
          timestamp: now,
        },
        ...prev.verificationDecisions,
      ],
      auditEvents: [
        makeHubAuditEvent(
          orgId,
          'Partner Owner',
          'organization_owner',
          'APPLICATION_RESUBMITTED',
          'partner_application',
          orgId,
          `Revisi pengajuan dikirim ulang: ${note}`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubUploadDocumentVersion = (
    orgId: string,
    payload: {
      categoryGroup: DocumentCategoryGroup;
      documentType: string;
      fileName: string;
      mimeType: string;
      sizeBytes: number;
    }
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => {
      const existingVersions = prev.documents.filter(
        (d) => d.organizationId === orgId && d.documentType === payload.documentType
      );
      const nextVersion = existingVersions.reduce((max, d) => Math.max(max, d.version), 0) + 1;
      const newDoc: PartnerDocumentRecord = {
        id: `DOC-${Date.now().toString(36).toUpperCase()}`,
        organizationId: orgId,
        categoryGroup: payload.categoryGroup,
        documentType: payload.documentType,
        fileName: payload.fileName,
        mimeType: payload.mimeType,
        sizeBytes: payload.sizeBytes,
        objectKey: `private/${orgId}/${payload.documentType}/v${nextVersion}`,
        checksumSha256: `sha256-v${nextVersion}-${Date.now().toString(36)}`,
        verificationStatus: 'UPLOADED',
        version: nextVersion,
        uploadedBy: 'Partner Document Upload',
        uploadedAt: now,
        uploadedBySide: 'partner',
        lockedByInternal: false,
        visibleToPartner: true,
        isAgreementOrCooperation: payload.categoryGroup === 'agreement',
      };
      return {
        ...prev,
        documents: [newDoc, ...prev.documents],
        auditEvents: [
          makeHubAuditEvent(
            orgId,
            'Partner Uploader',
            'document_manager',
            'DOCUMENT_VERSION_UPLOADED',
            'document',
            newDoc.id,
            `Versi v${nextVersion} dokumen ${payload.documentType} (${payload.fileName}) diunggah.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleHubSignAgreement = (
    orgId: string,
    payload: {
      agreementId: string;
      signerName: string;
      signerAuthority: string;
      explicitConsent: boolean;
    }
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => {
      let signedSucceeded = false;
      const updatedAgreements = prev.agreements.map((agr) => {
        if (agr.id !== payload.agreementId || agr.organizationId !== orgId) return agr;
        const result = verifyAgreementSignatureAction(agr, {
          agreementId: agr.id,
          versionNumber: agr.versionNumber,
          versionHash: agr.versionHash,
          signerParty: 'partner',
          signerUserId: orgId,
          signerName: payload.signerName.trim(),
          signerAuthority: payload.signerAuthority.trim(),
          psreProvider: 'PSrE Terdaftar (Alur Persetujuan Terautentikasi)',
          explicitConsentConfirmed: payload.explicitConsent,
          stampImageOnly: false,
        });
        if (!result.valid || !result.nextStatus) return agr;
        signedSucceeded = true;
        return {
          ...agr,
          status: result.nextStatus,
          signatures: [
            ...agr.signatures,
            {
              id: `SIG-${Date.now().toString(36).toUpperCase()}`,
              agreementId: agr.id,
              versionNumber: agr.versionNumber,
              versionHash: agr.versionHash,
              signerParty: 'partner' as const,
              signerUserId: orgId,
              signerName: payload.signerName.trim(),
              signerAuthority: payload.signerAuthority.trim(),
              psreProvider: 'PSrE Terdaftar (Alur Persetujuan Terautentikasi)',
              explicitConsentConfirmed: true,
              stampImageOnly: false,
              signedAt: now,
            },
          ],
          updatedAt: now,
        };
      });
      return {
        ...prev,
        agreements: updatedAgreements,
        organizations: signedSucceeded
          ? prev.organizations.map((o) =>
              o.id === orgId ? { ...o, applicationStatus: 'ACTIVE', updatedAt: now } : o
            )
          : prev.organizations,
        auditEvents: [
          makeHubAuditEvent(
            orgId,
            payload.signerName,
            'organization_owner',
            signedSucceeded ? 'AGREEMENT_EXECUTED_BY_PARTNER' : 'AGREEMENT_SIGNATURE_BLOCKED',
            'agreement',
            payload.agreementId,
            signedSucceeded
              ? `Perjanjian ${payload.agreementId} ditandatangani dengan persetujuan eksplisit.`
              : `Penandatanganan ${payload.agreementId} ditolak aturan versi/otoritas.`,
            signedSucceeded ? 'allowed' : 'denied'
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleHubCreateCatalogueDraft = (product: HubCatalogueProduct) => {
    setHubState((prev) => ({
      ...prev,
      catalogueProducts: [product, ...prev.catalogueProducts],
      auditEvents: [
        makeHubAuditEvent(
          product.organizationId,
          'Partner Catalogue',
          'sales_commercial',
          'CATALOGUE_DRAFT_CREATED',
          'catalogue_product',
          product.id,
          `Draf katalog "${product.productMasterName}" (${product.submissionMode}) dibuat dalam status ${product.state}.`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubConfirmCatalogueProvenance = (
    productId: string,
    updatedProvenance: ExtractedFieldProvenance[],
    finalAttrs: Record<string, string>
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => {
      const target = prev.catalogueProducts.find((p) => p.id === productId);
      if (!target) return prev;
      return {
        ...prev,
        catalogueProducts: prev.catalogueProducts.map((p) =>
          p.id === productId
            ? {
                ...p,
                provenanceFields: updatedProvenance,
                attributes: finalAttrs,
                state: 'SUBMITTED',
                updatedAt: now,
              }
            : p
        ),
        auditEvents: [
          makeHubAuditEvent(
            target.organizationId,
            'Partner Reviewer',
            'sales_commercial',
            'AI_PROVENANCE_CONFIRMED_AND_SUBMITTED',
            'catalogue_product',
            productId,
            `Atribut draf AI pada "${target.productMasterName}" dikonfirmasi pemasok & diajukan untuk peninjauan internal.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleHubSubmitPrivateOffer = (offer: SupplierPriceOffer) => {
    setHubState((prev) => ({
      ...prev,
      priceOffers: [offer, ...prev.priceOffers],
      auditEvents: [
        makeHubAuditEvent(
          offer.organizationId,
          'Sales / Commercial',
          'sales_commercial',
          'PRIVATE_PRICE_SUBMITTED',
          'supplier_offer',
          offer.id,
          `Penawaran privat ${offer.currency} ${offer.finalOfferedPrice}/${offer.priceUnit} dikirim (Basic/Confidential).`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubSubmitRfqQuote = (
    orgId: string,
    payload: {
      rfqId: string;
      finalOfferedPrice: number;
      currency: 'IDR' | 'USD' | 'EUR' | 'SGD';
      priceUnit: string;
      availabilityNote: string;
    }
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => {
      const existingCount = prev.quotations.filter(
        (q) => q.rfqId === payload.rfqId && q.organizationId === orgId
      ).length;
      const nextVersion = existingCount + 1;
      const quoteId = `QUO-${Date.now().toString(36).toUpperCase()}`;
      return {
        ...prev,
        quotations: [
          {
            id: quoteId,
            rfqId: payload.rfqId,
            organizationId: orgId,
            version: nextVersion,
            finalOfferedPrice: payload.finalOfferedPrice,
            currency: payload.currency,
            priceUnit: payload.priceUnit,
            availabilityNote: payload.availabilityNote,
            clarifications: [],
            submittedAt: now,
          },
          ...prev.quotations,
        ],
        rfqs: prev.rfqs.map((r) =>
          r.id === payload.rfqId ? { ...r, lifecycle: 'QUOTE_SUBMITTED' } : r
        ),
        auditEvents: [
          makeHubAuditEvent(
            orgId,
            'Sales / Commercial',
            'sales_commercial',
            'RFQ_QUOTATION_SUBMITTED',
            'quotation',
            quoteId,
            `Revisi kuotasi v${nextVersion} dikirim untuk ${payload.rfqId}.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleHubUpdateOrderMilestone = (
    orderId: string,
    milestone: OrderMilestoneState,
    shipmentRef?: string
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                milestone,
                shipmentReference: shipmentRef?.trim() || o.shipmentReference,
                updatedAt: now,
              }
            : o
        ),
        auditEvents: [
          makeHubAuditEvent(
            target.organizationId,
            'Logistics Coordinator',
            'logistics',
            'ORDER_MILESTONE_UPDATED',
            'order',
            orderId,
            `Status pengiriman ${target.orderNumber} diperbarui ke ${milestone}.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleHubRespondCapa = (
    issueId: string,
    containment: string,
    rootCause: string,
    correctiveAction: string
  ) => {
    setHubState((prev) => {
      const target = prev.qualityIssues.find((q) => q.id === issueId);
      if (!target) return prev;
      return {
        ...prev,
        qualityIssues: prev.qualityIssues.map((q) =>
          q.id === issueId
            ? {
                ...q,
                containmentAction: containment,
                rootCause,
                correctiveAction,
                status: 'supplier_responded',
              }
            : q
        ),
        auditEvents: [
          makeHubAuditEvent(
            target.organizationId,
            'Quality Manager',
            'quality_manager',
            'CAPA_RESPONSE_SUBMITTED',
            'quality_issue',
            issueId,
            `Tanggapan CAPA dikirim untuk batch ${target.batchLot}.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleHubSendMessage = (
    conversationId: string,
    senderEmail: string,
    senderRole: string,
    body: string
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => {
      const target = prev.conversations.find((c) => c.id === conversationId);
      if (!target) return prev;
      return {
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: `M-${Date.now().toString(36)}`,
                    senderEmail,
                    senderRole,
                    body,
                    sentAt: now,
                  },
                ],
              }
            : c
        ),
      };
    });
  };

  const handleHubCreateTicket = (
    orgId: string,
    payload: {
      category: 'onboarding' | 'documents' | 'catalogue' | 'pricing_rfq' | 'orders_quality' | 'account_security';
      subject: string;
      description: string;
    }
  ) => {
    const now = new Date().toISOString();
    const ticketId = `TKT-${Date.now().toString(36).toUpperCase()}`;
    setHubState((prev) => ({
      ...prev,
      tickets: [
        {
          id: ticketId,
          organizationId: orgId,
          category: payload.category,
          priority: 'normal',
          subject: payload.subject,
          description: payload.description,
          assignedTeam: 'Partner Support Desk',
          status: 'OPEN',
          createdBy: 'Partner User',
          createdAt: now,
          updatedAt: now,
        },
        ...prev.tickets,
      ],
      auditEvents: [
        makeHubAuditEvent(
          orgId,
          'Partner User',
          'organization_owner',
          'SUPPORT_TICKET_CREATED',
          'ticket',
          ticketId,
          `Tiket dukungan "${payload.subject}" dibuka.`
        ),
        ...prev.auditEvents,
      ],
    }));
  };

  const handleHubSubmitIdea = (
    orgId: string,
    payload: {
      submissionType: 'criticism_feedback' | 'product_idea' | 'market_opportunity' | 'process_improvement' | 'innovation_tech' | 'partnership_proposal';
      titleOrTopic: string;
      summary: string;
      anonymous: boolean;
    }
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => ({
      ...prev,
      ideas: [
        {
          id: `IDEA-${Date.now().toString(36).toUpperCase()}`,
          organizationId: payload.anonymous ? undefined : orgId,
          anonymous: payload.anonymous,
          submissionType: payload.submissionType,
          titleOrTopic: payload.titleOrTopic,
          summary: payload.summary,
          createdAt: now,
        },
        ...prev.ideas,
      ],
    }));
  };

  const handleHubCreateSupportRequest = (
    orgId: string,
    payload: {
      needType: 'material_supply' | 'equipment' | 'quality_upgrade' | 'working_capital_evaluation';
      shortNeedDescription: string;
    }
  ) => {
    const now = new Date().toISOString();
    setHubState((prev) => ({
      ...prev,
      supportRequests: [
        {
          id: `SUPREQ-${Date.now().toString(36).toUpperCase()}`,
          organizationId: orgId,
          needType: payload.needType,
          shortNeedDescription: payload.shortNeedDescription,
          stage: 'submitted',
          nonGuaranteeAcknowledged: true,
          createdAt: now,
        },
        ...prev.supportRequests,
      ],
    }));
  };

  const handleInternalDecideSupplierStatus = (payload: {
    orgId: string;
    nextStatus: SupplierApplicationStatus;
    reasonCode: string;
    explanation: string;
    targetDoc?: string;
  }) => {
    const now = new Date().toISOString();
    const reviewerName = currentUser?.name || fbUser?.email || 'COMOVIA Compliance Reviewer';
    setHubState((prev) => {
      const targetOrg = prev.organizations.find((o) => o.id === payload.orgId);
      if (!targetOrg) return prev;
      return {
        ...prev,
        organizations: prev.organizations.map((o) =>
          o.id === payload.orgId
            ? { ...o, applicationStatus: payload.nextStatus, updatedAt: now }
            : o
        ),
        verificationDecisions: [
          {
            id: `VER-${Date.now().toString(36).toUpperCase()}`,
            organizationId: payload.orgId,
            fromStatus: targetOrg.applicationStatus,
            toStatus: payload.nextStatus,
            actorId: fbUser?.uid || 'INT-REVIEWER',
            actorName: reviewerName,
            actorRole: 'compliance_reviewer',
            reasonCode: payload.reasonCode,
            explanation: payload.explanation,
            revisions:
              payload.nextStatus === 'NEEDS_REVISION' && payload.targetDoc
                ? [
                    {
                      id: `REV-${Date.now().toString(36).toUpperCase()}`,
                      targetSection: 'documents',
                      targetFieldOrDoc: payload.targetDoc,
                      reasonCode: payload.reasonCode,
                      explanation: payload.explanation,
                      requestedBy: reviewerName,
                      requestedAt: now,
                    },
                  ]
                : undefined,
            timestamp: now,
          },
          ...prev.verificationDecisions,
        ],
        auditEvents: [
          makeHubAuditEvent(
            payload.orgId,
            reviewerName,
            'compliance_reviewer',
            `SUPPLIER_STATUS_${payload.nextStatus}`,
            'partner_application',
            payload.orgId,
            `${targetOrg.legalName} diputuskan menjadi ${payload.nextStatus} (${payload.explanation}).`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleInternalApproveCatalogueProduct = (productId: string, publishToPublic: boolean) => {
    const now = new Date().toISOString();
    const actorName = currentUser?.name || fbUser?.email || 'COMOVIA Catalogue Publisher';
    setHubState((prev) => {
      const target = prev.catalogueProducts.find((p) => p.id === productId);
      if (!target) return prev;
      const nextState = publishToPublic ? 'PUBLISHED' : 'APPROVED_INTERNAL';
      const transition = canTransitionCatalogueState(
        target.state,
        nextState,
        publishToPublic ? 'catalogue_publisher' : 'internal_reviewer',
        true
      );
      if (!transition.allowed) return prev;

      if (publishToPublic) {
        const org = prev.organizations.find((o) => o.id === target.organizationId);
        const mappedDiv: PublishedCatalogItem['division'] =
          target.categorySchema === 'food_beverage'
            ? 'fmcg'
            : target.categorySchema === 'services'
            ? 'tech'
            : 'commodities';
        setCatalogItems((catPrev) => {
          if (catPrev.some((c) => c.recordId === target.id)) {
            return catPrev.map((c) =>
              c.recordId === target.id ? { ...c, publishedToPublic: true, updatedAt: now } : c
            );
          }
          const syncedItem: PublishedCatalogItem = {
            recordId: target.id,
            orgId: ORG_ID,
            name: target.productMasterName,
            division: mappedDiv,
            isCoreFocus: true,
            categoryLabel: 'Partner Hub Verified',
            productCategory: target.categorySchema,
            supplierCompany: org?.tradingName || org?.legalName || target.organizationId,
            originOrVendor: target.originLocation,
            unit: target.unit,
            currency: 'IDR',
            supplierBasePrice: 0,
            feePercent: 12,
            publicPrice: 0,
            stockStatus: 'in_stock',
            moqLabel: target.moqLabel || 'By RFQ',
            summary: target.summary,
            specifications: Object.entries(target.attributes).map(([k, v]) => `${k}: ${v}`),
            publishedToPublic: true,
            assetKind: 'seeded',
            source: 'supplier_upload',
            createdAt: now,
            updatedAt: now,
          };
          return [syncedItem, ...catPrev];
        });
      }

      return {
        ...prev,
        catalogueProducts: prev.catalogueProducts.map((p) =>
          p.id === productId
            ? {
                ...p,
                state: nextState,
                approvedBy: !publishToPublic ? actorName : p.approvedBy || actorName,
                publishedBy: publishToPublic ? actorName : p.publishedBy,
                updatedAt: now,
              }
            : p
        ),
        auditEvents: [
          makeHubAuditEvent(
            target.organizationId,
            actorName,
            publishToPublic ? 'catalogue_publisher' : 'catalogue_editor',
            publishToPublic ? 'CATALOGUE_PUBLISHED_TO_BUYERS' : 'CATALOGUE_APPROVED_INTERNAL',
            'catalogue_product',
            productId,
            publishToPublic
              ? `"${target.productMasterName}" lolos gerbang publikasi pembeli.`
              : `"${target.productMasterName}" disetujui untuk penggunaan internal.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleInternalGenerateAgreementDraft = (orgId: string) => {
    const now = new Date().toISOString();
    const actorName = currentUser?.name || fbUser?.email || 'COMOVIA Legal Signatory';
    setHubState((prev) => {
      const targetOrg = prev.organizations.find((o) => o.id === orgId);
      if (!targetOrg) return prev;
      const agreementId = `AGR-${Date.now().toString(36).toUpperCase()}`;
      const versionHash = `sha256-${Date.now().toString(36)}`;
      const newAgreement: PartnerAgreementRecord = {
        id: agreementId,
        organizationId: orgId,
        templateCode: 'COMOVIA-PARTNER-STD-ID-V1',
        title: `Perjanjian Kemitraan COMOVIA — ${targetOrg.legalName}`,
        versionNumber: 1,
        versionHash,
        status: 'AWAITING_PARTNER_SIGNATURE',
        clausesSummary:
          'Kerahasiaan harga pemasok, pengendalian mutu pra-muat, ketepatan dokumen, dan tata kelola penyelesaian sengketa.',
        blockingMissingVariables: [],
        signatures: [
          {
            id: `SIG-INT-${Date.now().toString(36).toUpperCase()}`,
            agreementId,
            versionNumber: 1,
            versionHash,
            signerParty: 'internal',
            signerUserId: fbUser?.uid || 'INT-LEGAL',
            signerName: actorName,
            signerAuthority: 'Authorized COMOVIA Signatory',
            psreProvider: 'PSrE Terdaftar (Internal Authorized Signatory)',
            explicitConsentConfirmed: true,
            stampImageOnly: false,
            signedAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...prev,
        organizations: prev.organizations.map((o) =>
          o.id === orgId ? { ...o, applicationStatus: 'PARTNER_SIGNATURE', updatedAt: now } : o
        ),
        agreements: [newAgreement, ...prev.agreements],
        auditEvents: [
          makeHubAuditEvent(
            orgId,
            actorName,
            'legal_contract_reviewer',
            'AGREEMENT_GENERATED_AND_INTERNAL_SIGNED',
            'agreement',
            agreementId,
            `Draf perjanjian terkunci diterbitkan & ditandatangani internal; menunggu persetujuan mitra.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleInternalCreateDocument = (payload: {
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
  }) => {
    const now = new Date().toISOString();
    const actorName = currentUser?.name || fbUser?.email || 'Internal Admin';
    setHubState((prev) => {
      const id = `DOC-${Date.now().toString(36).toUpperCase()}`;
      const newDoc: PartnerDocumentRecord = {
        id,
        organizationId: payload.organizationId.trim() || 'ORG-TBG-INTERNAL',
        categoryGroup: payload.categoryGroup,
        documentType: payload.documentType.trim() || 'Administrasi Kerjasama',
        fileName: payload.fileName.trim(),
        mimeType: 'application/pdf',
        sizeBytes: 0,
        objectKey: `internal/${payload.organizationId || 'global'}/${id}`,
        checksumSha256: `sha256-int-${Date.now().toString(36)}`,
        documentNumber: payload.documentNumber?.trim() || undefined,
        documentUrl: payload.documentUrl?.trim() || undefined,
        notes: payload.notes?.trim() || undefined,
        verificationStatus: payload.isAgreementOrCooperation ? 'VERIFIED' : 'UPLOADED',
        version: 1,
        uploadedBy: actorName,
        uploadedAt: now,
        uploadedBySide: 'internal',
        lockedByInternal: payload.lockedByInternal,
        visibleToPartner: payload.visibleToPartner,
        isAgreementOrCooperation: payload.isAgreementOrCooperation,
      };
      return {
        ...prev,
        documents: [newDoc, ...prev.documents],
        auditEvents: [
          makeHubAuditEvent(
            newDoc.organizationId,
            actorName,
            'document_admin',
            'INTERNAL_DOCUMENT_CREATED',
            'document',
            id,
            `Dokumen "${newDoc.fileName}" dibuat (terkunci: ${newDoc.lockedByInternal ? 'ya' : 'tidak'}, terlihat mitra: ${newDoc.visibleToPartner ? 'ya' : 'tidak'}).`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleInternalUpdateDocument = (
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
  ) => {
    const actorName = currentUser?.name || fbUser?.email || 'Internal Admin';
    setHubState((prev) => {
      const target = prev.documents.find((d) => d.id === docId);
      if (!target) return prev;
      return {
        ...prev,
        documents: prev.documents.map((d) => (d.id === docId ? { ...d, ...patch } : d)),
        auditEvents: [
          makeHubAuditEvent(
            target.organizationId,
            actorName,
            'document_admin',
            'INTERNAL_DOCUMENT_UPDATED',
            'document',
            docId,
            `Memperbarui metadata/kontrol akses dokumen "${patch.fileName || target.fileName}".`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const handleInternalDeleteDocument = (docId: string) => {
    const actorName = currentUser?.name || fbUser?.email || 'Internal Admin';
    setHubState((prev) => {
      const target = prev.documents.find((d) => d.id === docId);
      if (!target) return prev;
      return {
        ...prev,
        documents: prev.documents.filter((d) => d.id !== docId),
        auditEvents: [
          makeHubAuditEvent(
            target.organizationId,
            actorName,
            'document_admin',
            'INTERNAL_DOCUMENT_DELETED',
            'document',
            docId,
            `Menghapus dokumen "${target.fileName}" dari pusat dokumen.`
          ),
          ...prev.auditEvents,
        ],
      };
    });
  };

  const renderProtectedWorkspace = (
    forcedTab?: WorkspaceTab,
    initialPartnerConsoleTab?: InternalHubTab
  ) => (
    <WorkspaceAccessGate
      authResolved={authResolved}
      fbUser={fbUser}
      onRefreshUser={(updated) => {
        setFbUser(updated);
        setAuthTick((n) => n + 1);
      }}
      onOpenInternalLogin={() => handleOpenLogin('internal')}
      onSignOut={handleSignOut}
      onBackToSite={() => navigate('/')}
    >
      <WorkspaceShell
        activeTab={forcedTab ?? workspaceTab}
        onChangeTab={(next) => {
          if (forcedTab && next !== 'partnerHub') {
            navigate('/workspace');
          }
          setWorkspaceTab(next);
        }}
        role={role}
        onChangeRole={setRole}
        commodities={SEED_COMMODITIES}
        rfqs={rfqs}
        suppliers={suppliers}
        approvals={approvals}
        jobs={jobs}
        auditLogs={auditLogs}
        agents={AI_AGENTS}
        activeAdapter={localAdapter.getStatus()}
        sheetsAdapter={sheetsAdapter.getStatus()}
        costingSeed={costingSeed}
        onBackToSite={() => navigate('/')}
        onTransitionRfqStatus={handleTransitionRfqStatus}
        onAddSupplier={handleAddSupplier}
        onOpenCostingFromRfq={(commodityId, quantityMt, rfqId) => {
          setCostingSeed({ commodityId, quantityMt, rfqId });
          setWorkspaceTab('costing');
        }}
        onSubmitCostingApproval={handleSubmitCostingApproval}
        onDecideApproval={handleDecideApproval}
        onRetryJob={handleRetryJob}
        contacts={contacts}
        orders={orders}
        catalogItems={catalogItems}
        connectedApps={connectedApps}
        currentUser={currentUser}
        gasConfig={gasConfig}
        serverGasConfigured={serverGasConfigured}
        directWorkbook={directWorkbook}
        onGasConfigChange={handleGasConfigChange}
        onDirectWorkbookChange={handleDirectWorkbookChange}
        onLogGasAudit={(action, entityId, details) =>
          appendAudit(action, entityId, 'AI_GOVERNANCE', details)
        }
        onSignOut={handleSignOut}
        onAddContact={handleAddContact}
        onLogContactActivity={handleLogContactActivity}
        onSaveRfqToContacts={handleSaveRfqToContacts}
        onPublishCatalogItem={handlePublishCatalogItem}
        onUpdateCatalogStock={handleUpdateCatalogStock}
        onUpdateCatalogItem={handleUpdateCatalogItem}
        onToggleCatalogPublish={handleToggleCatalogPublish}
        onDeleteCatalogItem={handleDeleteCatalogItem}
        onSaveConnectedApp={handleSaveConnectedApp}
        onAddConnectedApp={handleAddConnectedApp}
        hubState={hubState}
        initialPartnerConsoleTab={initialPartnerConsoleTab}
        onDecideHubSupplierStatus={handleInternalDecideSupplierStatus}
        onApproveHubCatalogueProduct={handleInternalApproveCatalogueProduct}
        onGenerateHubAgreementDraft={handleInternalGenerateAgreementDraft}
        onCreateHubDocument={handleInternalCreateDocument}
        onUpdateHubDocument={handleInternalUpdateDocument}
        onDeleteHubDocument={handleInternalDeleteDocument}
      />
    </WorkspaceAccessGate>
  );

  const isStandaloneShell =
    location.pathname === '/workspace' ||
    location.pathname === '/hub' ||
    location.pathname.startsWith('/hub/') ||
    location.pathname === '/internal' ||
    location.pathname.startsWith('/internal/') ||
    (location.pathname === '/portal' && Boolean(currentUser));

  const routeContent = (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4">
          <p className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--text-secondary)]">
            Loading…
          </p>
        </div>
      }
    >
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              commodities={SEED_COMMODITIES}
              catalogItems={catalogItems}
              onOpenLogin={handleOpenLogin}
              onOpenPortal={openPortalOrLogin}
              onOpenWorkspace={() => openWorkspace('overview')}
              onOpenOrderModal={(target) => setOrderTarget(target)}
              onOpenCostingForCommodity={(commodityId) => {
                setCostingSeed({ commodityId });
                openWorkspace('costing');
              }}
              onSubmitRfq={handleSubmitRfq}
            />
          }
        />
        <Route
          path="/commodities"
          element={
            <CommoditiesPage
              commodities={SEED_COMMODITIES}
              catalogItems={catalogItems}
              market={activeMarket}
              onMarketChange={setActiveMarket}
              customerContext={customerContext}
              onToggleDemoContractAccount={() => setDemoContractEnabled((prev) => !prev)}
              pricingRules={FLEXIBLE_PRICING_RULES}
              onAddToCart={handleAddToCart}
              onOpenOrderModal={(target) => setOrderTarget(target)}
              onOpenCostingForCommodity={(commodityId) => {
                setCostingSeed({ commodityId });
                openWorkspace('costing');
              }}
            />
          }
        />
        <Route
          path="/commodities/:slug"
          element={
            <CommoditiesPage
              commodities={SEED_COMMODITIES}
              catalogItems={catalogItems}
              market={activeMarket}
              onMarketChange={setActiveMarket}
              customerContext={customerContext}
              onToggleDemoContractAccount={() => setDemoContractEnabled((prev) => !prev)}
              pricingRules={FLEXIBLE_PRICING_RULES}
              onAddToCart={handleAddToCart}
              onOpenOrderModal={(target) => setOrderTarget(target)}
              onOpenCostingForCommodity={(commodityId) => {
                setCostingSeed({ commodityId });
                openWorkspace('costing');
              }}
            />
          }
        />
        <Route path="/quality" element={<QualityPage commodities={SEED_COMMODITIES} />} />
        <Route
          path="/about"
          element={<AboutPage onOpenWorkspace={() => openWorkspace('overview')} />}
        />
        <Route
          path="/contact"
          element={
            <ContactRfqPage
              commodities={SEED_COMMODITIES}
              currentUser={currentUser}
              rfqCartLines={dualPathCart.rfqLines}
              market={activeMarket}
              existingCustomerRfqs={customerRfqs}
              onSaveCustomerRfq={handleSaveCustomerRfq}
              onClearSubmittedCartRfqLines={handleClearSubmittedCartRfqLines}
              onOpenLogin={handleOpenLogin}
              onOpenPortal={openPortalOrLogin}
              onOpenWorkspace={() => openWorkspace('rfqs')}
              onSubmitRfq={handleSubmitRfq}
            />
          }
        />
        <Route path="/business-model" element={<BusinessModelPage />} />
        <Route path="/suppliers" element={<SuppliersPage onOpenLogin={handleOpenLogin} />} />
        <Route path="/buyers" element={<BuyersPage onOpenLogin={handleOpenLogin} />} />
        <Route
          path="/portal"
          element={
            currentUser ? (
              <PortalDashboard
                user={currentUser}
                orders={orders}
                rfqs={rfqs}
                supplierItems={catalogItems}
                customerRfqs={customerRfqs}
                customerQuotations={customerQuotations}
                directOrders={directOrders}
                cartCount={totalCartItems}
                onBackToSite={() => navigate('/')}
                onSignOut={handleSignOut}
                onOpenInternalWorkspace={() => handleOpenLogin('internal')}
                onQuotationAction={handleQuotationAction}
                onRequestFreshQuotation={handleRequestFreshQuotation}
                onOpenCartDrawer={() => setCartDrawerOpen(true)}
              />
            ) : (
              <section className="mx-auto flex min-h-[72vh] max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
                <div className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-left space-y-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)]">
                      Customer & Partner Portal
                    </p>
                    <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--text-primary)]">
                      Masuk ke Portal Pelanggan COMOVIA®
                    </h1>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      Pantau RFQ multi-baris, tinjau revisi quotation resmi, akses harga kontrak
                      khusus akun, serta kelola pesanan langsung dengan isolasi kepemilikan akun.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => handleOpenLogin('customer')}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41]"
                    >
                      Masuk / Daftar Akun
                    </button>
                    <button
                      type="button"
                      data-testid="portal-demo-contract-signin"
                      onClick={handleSignInDemoContractAccount}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                    >
                      Masuk sebagai Akun Kontrak Demo
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Catatan: sesi demo lokal hanya menggunakan fixture DEMO berisolasi dan tidak
                    memberikan akses ke workspace internal maupun data akun pelanggan lain.
                  </p>
                </div>
              </section>
            )
          }
        />
        <Route path="/partners" element={<PartnerLandingPage onOpenLogin={handleOpenLogin} />} />
        <Route
          path="/partners/join"
          element={<PartnerOnboardingWizardPage onCompleteSubmission={handleCompletePartnerOnboarding} />}
        />
        <Route
          path="/partners/sign-in"
          element={<PartnerLandingPage onOpenLogin={handleOpenLogin} />}
        />
        <Route path="/partners/help" element={<PartnerHelpAndLegalPage mode="help" />} />
        <Route path="/partners/legal/privacy" element={<PartnerHelpAndLegalPage mode="privacy" />} />
        <Route path="/partners/legal/terms" element={<PartnerHelpAndLegalPage mode="terms" />} />
        <Route
          path="/hub"
          element={
            <PartnerHubShell
              hubState={hubState}
              onSelectActiveOrg={(orgId) =>
                setHubState((prev) => ({ ...prev, activeSupplierOrgId: orgId }))
              }
              onUpdateOrg={handleHubUpdateOrg}
              onAddLocation={handleHubAddLocation}
              onInviteMember={handleHubInviteMember}
              onRevokeMember={handleHubRevokeMember}
              onTransferOwnership={handleHubTransferOwnership}
              onResubmitApplication={handleHubResubmitApplication}
              onUploadDocumentVersion={handleHubUploadDocumentVersion}
              onSignAgreement={handleHubSignAgreement}
              onCreateCatalogueDraft={handleHubCreateCatalogueDraft}
              onConfirmCatalogueProvenance={handleHubConfirmCatalogueProvenance}
              onSubmitPrivateOffer={handleHubSubmitPrivateOffer}
              onSubmitRfqQuote={handleHubSubmitRfqQuote}
              onUpdateOrderMilestone={handleHubUpdateOrderMilestone}
              onRespondCapa={handleHubRespondCapa}
              onSendMessage={handleHubSendMessage}
              onCreateTicket={handleHubCreateTicket}
              onSubmitIdea={handleHubSubmitIdea}
              onCreateSupportRequest={handleHubCreateSupportRequest}
            />
          }
        />
        <Route
          path="/hub/:section"
          element={
            <PartnerHubShell
              hubState={hubState}
              onSelectActiveOrg={(orgId) =>
                setHubState((prev) => ({ ...prev, activeSupplierOrgId: orgId }))
              }
              onUpdateOrg={handleHubUpdateOrg}
              onAddLocation={handleHubAddLocation}
              onInviteMember={handleHubInviteMember}
              onRevokeMember={handleHubRevokeMember}
              onTransferOwnership={handleHubTransferOwnership}
              onResubmitApplication={handleHubResubmitApplication}
              onUploadDocumentVersion={handleHubUploadDocumentVersion}
              onSignAgreement={handleHubSignAgreement}
              onCreateCatalogueDraft={handleHubCreateCatalogueDraft}
              onConfirmCatalogueProvenance={handleHubConfirmCatalogueProvenance}
              onSubmitPrivateOffer={handleHubSubmitPrivateOffer}
              onSubmitRfqQuote={handleHubSubmitRfqQuote}
              onUpdateOrderMilestone={handleHubUpdateOrderMilestone}
              onRespondCapa={handleHubRespondCapa}
              onSendMessage={handleHubSendMessage}
              onCreateTicket={handleHubCreateTicket}
              onSubmitIdea={handleHubSubmitIdea}
              onCreateSupportRequest={handleHubCreateSupportRequest}
            />
          }
        />
        <Route
          path="/internal"
          element={renderProtectedWorkspace('partnerHub', 'suppliers')}
        />
        <Route
          path="/internal/:section"
          element={
            <InternalConsoleRouteElement
              renderWorkspace={(consoleTab) => renderProtectedWorkspace('partnerHub', consoleTab)}
            />
          }
        />
        <Route path="/workspace" element={renderProtectedWorkspace()} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );

  return (
    <>
      <ScrollToTopOnRouteChange />
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-700/50 text-amber-900 dark:text-amber-200 px-4 py-2.5 text-xs md:text-sm text-center">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 dark:text-amber-100 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {!isStandaloneShell && (
        <SiteHeader
          currentUser={currentUser}
          cartItemCount={totalCartItems}
          onOpenCart={() => setCartDrawerOpen(true)}
          onOpenLogin={() => handleOpenLogin('customer')}
          onOpenPortal={openPortalOrLogin}
          onOpenWorkspace={() => openWorkspace('overview')}
        />
      )}

      {isStandaloneShell ? routeContent : <main>{routeContent}</main>}

      {!isStandaloneShell && (
        <SiteFooter
          onOpenPortal={openPortalOrLogin}
          onOpenWorkspace={() => openWorkspace('overview')}
        />
      )}

      {loginOpen && (
        <Suspense fallback={null}>
          <PortalLoginModal
            open={loginOpen}
            initialAudience={loginAudience}
            onClose={() => setLoginOpen(false)}
            onSignIn={handleSignIn}
          />
        </Suspense>
      )}

      {(orderTarget || (checkoutDirectLines && checkoutDirectLines.length > 0)) && (
        <Suspense fallback={null}>
          <OrderModal
            target={orderTarget}
            directLines={checkoutDirectLines}
            market={activeMarket}
            customerAccountId={currentUser?.id || 'guest-direct'}
            defaultBuyer={
              currentUser
                ? {
                    name: currentUser.name,
                    companyName: currentUser.companyName,
                    email: currentUser.email,
                    phone: currentUser.phone,
                  }
                : undefined
            }
            onClose={() => {
              setOrderTarget(null);
              setCheckoutDirectLines(null);
            }}
            onSubmitOrder={handleSubmitOrder}
            onSaveDirectOrder={handleSaveDirectOrder}
            onClearDirectCartLines={handleClearDirectCartLines}
          />
        </Suspense>
      )}

      {cartDrawerOpen && (
        <Suspense fallback={null}>
          <DualPathCartDrawer
            open={cartDrawerOpen}
            onClose={() => setCartDrawerOpen(false)}
            cart={dualPathCart}
            products={publicFlexibleProducts}
            market={activeMarket}
            onUpdateQuantity={handleUpdateCartQty}
            onRemoveLine={handleRemoveCartLine}
            onMoveToRfqException={handleMoveToRfqException}
            onConfirmPriceChanges={handleConfirmPriceChanges}
            onProceedToDirectCheckout={handleProceedToDirectCheckout}
            onProceedToMultiLineRfq={handleProceedToMultiLineRfq}
          />
        </Suspense>
      )}

      <OfflineBanner pendingOutboxCount={pendingOutboxCount} onSyncNow={syncOfflineOutbox} />

      {widgetUser && (
        <FloatingAccountWidget
          user={widgetUser}
          onSignOut={handleSignOut}
          onSwitchAccount={() => handleOpenLogin(widgetUser.audience)}
          onOpenDashboard={() => {
            if (!currentUser) {
              setCurrentUser(widgetUser);
            }
            navigate(widgetUser.audience === 'internal' ? '/workspace' : '/portal');
          }}
        />
      )}

      <ExperienceCenterModal />
    </>
  );
}

const ThemeAwareMotion: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { reducedMotion } = useTheme();
  return <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>{children}</MotionConfig>;
};

export default function App() {
  return (
    <ThemeProvider>
      <ThemeAwareMotion>
        <LanguageProvider>
          <SiteConfigProvider>
            <BrowserRouter>
              <ComoviaAppRouter />
            </BrowserRouter>
          </SiteConfigProvider>
        </LanguageProvider>
      </ThemeAwareMotion>
    </ThemeProvider>
  );
}
