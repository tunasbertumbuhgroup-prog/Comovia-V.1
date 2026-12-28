import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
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
import { OfflineBanner } from './components/OfflineBanner';
import { FloatingAccountWidget } from './components/FloatingAccountWidget';
import { ComoviaFullLogo } from './components/BrandMark';
import { WorkspaceAccessGate } from './components/workspace/WorkspaceAccessGate';
import {
  fetchGasStatus,
  loadDirectWorkbookConfig,
  loadSavedAppsScriptConfig,
  saveDirectWorkbookConfig,
  syncToAppsScriptGateway,
  type DirectWorkbookConfig,
  type SavedAppsScriptConfig,
} from './services/appsScriptIntegration';

interface EcosystemSnapshot {
  catalogItems: PublishedCatalogItem[];
  contacts: ContactRecord[];
  orders: OrderRecord[];
  connectedApps: ConnectedApp[];
}

const ECOSYSTEM_KV_KEY = 'ecosystem_v1';
const PORTAL_USER_KV_KEY = 'portal_user_v1';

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
    ]).then(([snap, outbox, eco, savedUser]) => {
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
      : primaryProvider.includes('github')
      ? 'GitHub'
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

  const handleDeleteCatalogItem = (recordId: string) => {
    setCatalogItems((prev) => prev.filter((item) => item.recordId !== recordId));
    appendAudit('CATALOG_ITEM_DELETED', recordId, 'OPERATIONAL', 'Removed uploaded catalog item.');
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

  const openPortalOrLogin = () => {
    if (currentUser?.audience === 'internal') {
      navigate('/workspace');
    } else if (currentUser) {
      navigate('/portal');
    } else {
      handleOpenLogin('customer');
    }
  };

  const openWorkspace = (tab: WorkspaceTab = 'overview') => {
    setWorkspaceTab(tab);
    navigate('/workspace');
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-[#1C1C1E] px-4">
        <div className="flex flex-col items-center text-center">
          <ComoviaFullLogo className="h-28 sm:h-36 w-auto" />
          <p className="mt-4 text-xs font-medium tracking-[0.12em] uppercase text-[#5A5A60]">
            Preparing COMOVIA®…
          </p>
        </div>
      </div>
    );
  }

  const isStandaloneShell = location.pathname === '/workspace' || (location.pathname === '/portal' && Boolean(currentUser));

  const routeContent = (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#FAF9F6] px-4">
          <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#5A5A60]">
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
                onBackToSite={() => navigate('/')}
                onSignOut={handleSignOut}
                onOpenInternalWorkspace={() => handleOpenLogin('internal')}
              />
            ) : (
              <Navigate to="/contact" replace />
            )
          }
        />
        <Route
          path="/workspace"
          element={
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
                activeTab={workspaceTab}
                onChangeTab={setWorkspaceTab}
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
                onToggleCatalogPublish={handleToggleCatalogPublish}
                onDeleteCatalogItem={handleDeleteCatalogItem}
                onSaveConnectedApp={handleSaveConnectedApp}
                onAddConnectedApp={handleAddConnectedApp}
              />
            </WorkspaceAccessGate>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );

  return (
    <>
      <ScrollToTopOnRouteChange />
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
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

      {orderTarget && (
        <Suspense fallback={null}>
          <OrderModal
            target={orderTarget}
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
            onClose={() => setOrderTarget(null)}
            onSubmitOrder={handleSubmitOrder}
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
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <BrowserRouter>
          <ComoviaAppRouter />
        </BrowserRouter>
      </LanguageProvider>
    </MotionConfig>
  );
}
