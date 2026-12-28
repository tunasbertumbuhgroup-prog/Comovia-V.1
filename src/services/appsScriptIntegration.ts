import type {
  ApprovalRequest,
  AuditLogEntry,
  RfqRecord,
  SupplierRecord,
} from '../types/domain';
import { createSpreadsheet } from './googleSheetsApi';
import { DriveApiError } from './googleDriveApi';
import { normalizeAppsScriptUrl } from '../utils/appsScriptUrl';
import { getFirebaseAuthHeaders } from './authHeaders';

export interface SavedAppsScriptConfig {
  gatewayUrl: string;
  connectedAt: string;
  lastTestedAt?: string;
  lastLatencyMs?: number;
}

export interface DirectWorkbookConfig {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl?: string;
  lastSyncedAt: string;
}

export interface AppsScriptProjectSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface GasTestResult {
  ok: boolean;
  source?: 'env' | 'client';
  latencyMs?: number;
  status?: number;
  data?: unknown;
  error?: string;
  code?: string;
}

export interface GasSyncPayload {
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLogEntry[];
}

const GAS_CONFIG_KEY = 'comovia_gas_config_v1';
const DIRECT_WB_KEY = 'comovia_direct_workbook_v1';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';

export function loadSavedAppsScriptConfig(): SavedAppsScriptConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(GAS_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedAppsScriptConfig>;
    const cleanUrl = normalizeAppsScriptUrl(parsed.gatewayUrl || '');
    if (!cleanUrl) return null;
    return {
      gatewayUrl: cleanUrl,
      connectedAt: parsed.connectedAt || new Date().toISOString(),
      lastTestedAt: parsed.lastTestedAt,
      lastLatencyMs: parsed.lastLatencyMs,
    };
  } catch {
    return null;
  }
}

export function saveAppsScriptConfig(config: SavedAppsScriptConfig): void {
  if (typeof window === 'undefined') return;
  const cleanUrl = normalizeAppsScriptUrl(config.gatewayUrl);
  if (!cleanUrl) return;
  window.localStorage.setItem(
    GAS_CONFIG_KEY,
    JSON.stringify({ ...config, gatewayUrl: cleanUrl })
  );
}

export function clearAppsScriptConfig(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(GAS_CONFIG_KEY);
}

export function loadDirectWorkbookConfig(): DirectWorkbookConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DIRECT_WB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DirectWorkbookConfig>;
    if (!parsed.spreadsheetId || !parsed.title) return null;
    return {
      spreadsheetId: parsed.spreadsheetId,
      title: parsed.title,
      spreadsheetUrl: parsed.spreadsheetUrl,
      lastSyncedAt: parsed.lastSyncedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveDirectWorkbookConfig(config: DirectWorkbookConfig): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DIRECT_WB_KEY, JSON.stringify(config));
}

export function clearDirectWorkbookConfig(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(DIRECT_WB_KEY);
}

export async function fetchGasStatus(): Promise<{ configured: boolean; source: 'env' | 'none' }> {
  try {
    const authHeaders = await getFirebaseAuthHeaders();
    if (!authHeaders.Authorization) return { configured: false, source: 'none' };
    const res = await fetch('/api/gas/status', { headers: authHeaders });
    if (!res.ok) return { configured: false, source: 'none' };
    const data = (await res.json()) as { configured?: boolean; source?: 'env' | 'none' };
    return {
      configured: Boolean(data.configured),
      source: data.source === 'env' ? 'env' : 'none',
    };
  } catch {
    return { configured: false, source: 'none' };
  }
}

export async function testAppsScriptGateway(gatewayUrl?: string): Promise<GasTestResult> {
  const authHeaders = await getFirebaseAuthHeaders();
  const res = await fetch('/api/gas/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders },
    body: JSON.stringify({ gatewayUrl: gatewayUrl?.trim() || undefined }),
  });
  const body = (await res.json().catch(() => ({}))) as GasTestResult;
  if (!res.ok || !body.ok) {
    return {
      ok: false,
      status: res.status,
      code: body.code,
      error: body.error || `Gagal menguji gateway Apps Script (HTTP ${res.status}).`,
    };
  }
  return body;
}

export async function syncToAppsScriptGateway(params: {
  gatewayUrl?: string;
  action:
    | 'workspace.sync'
    | 'rfq.create'
    | 'supplier.upsert'
    | 'approval.decide'
    | 'audit.append'
    | 'quotation.drafted';
  idempotencyKey?: string;
  payload: unknown;
}): Promise<{ ok: boolean; data?: unknown; error?: string; code?: string }> {
  const authHeaders = await getFirebaseAuthHeaders();
  const res = await fetch('/api/gas/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders },
    body: JSON.stringify(params),
  });
  const body = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    data?: unknown;
    error?: string;
    code?: string;
  };
  if (!res.ok || !body.ok) {
    return {
      ok: false,
      code: body.code,
      error: body.error || `Sinkronisasi Apps Script gagal (HTTP ${res.status}).`,
    };
  }
  return { ok: true, data: body.data };
}

export async function listUserAppsScriptProjects(
  token: string
): Promise<AppsScriptProjectSummary[]> {
  const params = new URLSearchParams({
    q: "mimeType = 'application/vnd.google-apps.script' and trashed = false",
    pageSize: '20',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,modifiedTime,webViewLink)',
  });
  const res = await fetch(`${DRIVE_API_BASE}/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    let message = `Gagal membaca daftar proyek Apps Script (${res.status}).`;
    try {
      const body = await res.json();
      if (body?.error?.message) message = String(body.error.message);
    } catch {
      // keep fallback
    }
    throw new DriveApiError(message, res.status);
  }
  const data = (await res.json()) as { files?: AppsScriptProjectSummary[] };
  return Array.isArray(data.files) ? data.files : [];
}

function buildWorkbookRanges(data: GasSyncPayload) {
  const rfqRows: Array<Array<string | number>> = [
    [
      'recordId',
      'orgId',
      'status',
      'companyName',
      'contactName',
      'email',
      'phone',
      'country',
      'commodityName',
      'quantityMt',
      'incoterm',
      'destinationPort',
      'estimatedValueUsd',
      'updatedAt',
    ],
    ...data.rfqs.map((r) => [
      r.recordId,
      r.orgId,
      r.status,
      r.companyName,
      r.contactName,
      r.email,
      r.phone,
      r.country,
      r.commodityName,
      r.quantityMt,
      r.incoterm,
      r.destinationPort,
      r.estimatedValueUsd ?? 0,
      r.updatedAt,
    ]),
  ];

  const supplierRows: Array<Array<string | number>> = [
    [
      'recordId',
      'orgId',
      'companyName',
      'originRegion',
      'verificationTier',
      'monthlyCapacityMt',
      'leadTimeDays',
      'qcStatus',
      'contactPerson',
      'lastAuditDate',
    ],
    ...data.suppliers.map((s) => [
      s.recordId,
      s.orgId,
      s.companyName,
      s.originRegion,
      s.verificationTier,
      s.monthlyCapacityMt,
      s.leadTimeDays,
      s.qcStatus,
      s.contactPerson,
      s.lastAuditDate,
    ]),
  ];

  const approvalRows: Array<Array<string | number>> = [
    [
      'recordId',
      'orgId',
      'category',
      'title',
      'relatedRecordId',
      'amountUsd',
      'status',
      'decidedBy',
      'updatedAt',
    ],
    ...data.approvals.map((a) => [
      a.recordId,
      a.orgId,
      a.category,
      a.title,
      a.relatedRecordId,
      a.amountUsd ?? 0,
      a.status,
      a.decidedBy ?? '',
      a.updatedAt,
    ]),
  ];

  const auditRows: Array<Array<string | number>> = [
    ['recordId', 'orgId', 'timestamp', 'actor', 'actorRole', 'action', 'entityId', 'dataTier', 'details'],
    ...data.auditLogs.slice(0, 150).map((l) => [
      l.recordId,
      l.orgId,
      l.timestamp,
      l.actor,
      l.actorRole,
      l.action,
      l.entityId,
      l.dataTier,
      l.details,
    ]),
  ];

  return [
    { range: "'WB_OPERATIONAL'!A1", values: rfqRows },
    { range: "'WB_SUPPLIERS'!A1", values: supplierRows },
    { range: "'WB_APPROVALS'!A1", values: approvalRows },
    { range: "'WB_AI_GOVERNANCE'!A1", values: auditRows },
  ];
}

async function writeBatchValues(
  token: string,
  spreadsheetId: string,
  data: GasSyncPayload
): Promise<void> {
  const ranges = buildWorkbookRanges(data);
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: ranges,
      }),
    }
  );
  if (!res.ok) {
    let message = `Gagal menulis data ke Google Sheets (${res.status}).`;
    try {
      const body = await res.json();
      if (body?.error?.message) message = String(body.error.message);
    } catch {
      // keep fallback
    }
    throw new DriveApiError(message, res.status);
  }
}

export async function createAndSyncDirectWorkbook(
  token: string,
  data: GasSyncPayload
): Promise<DirectWorkbookConfig> {
  const stamp = new Date().toISOString().slice(0, 10);
  const created = await createSpreadsheet(token, `COMOVIA Zero-SQL Workspace (${stamp})`, [
    'WB_OPERATIONAL',
    'WB_SUPPLIERS',
    'WB_APPROVALS',
    'WB_AI_GOVERNANCE',
  ]);
  await writeBatchValues(token, created.spreadsheetId, data);
  return {
    spreadsheetId: created.spreadsheetId,
    title: created.title,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    lastSyncedAt: new Date().toISOString(),
  };
}

export async function syncExistingDirectWorkbook(
  token: string,
  config: DirectWorkbookConfig,
  data: GasSyncPayload
): Promise<DirectWorkbookConfig> {
  await writeBatchValues(token, config.spreadsheetId, data);
  return {
    ...config,
    lastSyncedAt: new Date().toISOString(),
  };
}

export const COMOVIA_APPS_SCRIPT_CODE_GS = `/**
 * COMOVIA® — Zero-SQL Google Apps Script Web App Gateway
 * PT. Tunas Bertumbuh Group (ORG-TBG-COMOVIA)
 *
 * Cara deploy:
 * 1. Buka https://script.google.com/home → New Project
 * 2. Tempel seluruh kode ini ke file Code.gs lalu Save
 * 3. Klik Deploy → New deployment → pilih Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Salin Web App URL (/exec) lalu tempel di COMOVIA → Cloud Notes & Data Adapters
 */

var SHEET_NAMES = ['WB_OPERATIONAL', 'WB_SUPPLIERS', 'WB_APPROVALS', 'WB_AI_GOVERNANCE'];

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateWorkbook_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('COMOVIA_WORKBOOK_ID');
  var ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('COMOVIA Zero-SQL Gateway Workbook');
    props.setProperty('COMOVIA_WORKBOOK_ID', ss.getId());
    SHEET_NAMES.forEach(function (name, idx) {
      var sh = idx === 0 ? ss.getSheets()[0].setName(name) : ss.insertSheet(name);
      sh.appendRow(['recordId', 'orgId', 'action', 'timestamp', 'jsonPayload']);
    });
  }
  return ss;
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'health';
  if (action === 'health') {
    var ss = getOrCreateWorkbook_();
    return jsonResponse({
      ok: true,
      service: 'comovia-apps-script-gateway',
      orgId: 'ORG-TBG-COMOVIA',
      workbookUrl: ss.getUrl(),
      timestamp: new Date().toISOString()
    });
  }
  return jsonResponse({ ok: false, error: 'Unsupported GET action: ' + action });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var expectedSecret = PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_SHARED_SECRET');
    if (expectedSecret && body.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: 'Invalid shared secret' });
    }

    var cache = CacheService.getScriptCache();
    var idemKey = body.idempotencyKey || '';
    if (idemKey && cache.get('IDEM_' + idemKey)) {
      return jsonResponse({ ok: true, deduplicated: true, idempotencyKey: idemKey });
    }

    var ss = getOrCreateWorkbook_();
    var action = body.action || 'audit.append';
    var targetSheetName =
      action.indexOf('supplier') === 0 ? 'WB_SUPPLIERS' :
      action.indexOf('approval') === 0 ? 'WB_APPROVALS' :
      action.indexOf('rfq') === 0 || action.indexOf('workspace') === 0 ? 'WB_OPERATIONAL' :
      'WB_AI_GOVERNANCE';

    var sheet = ss.getSheetByName(targetSheetName) || ss.insertSheet(targetSheetName);
    var recId = (body.payload && body.payload.recordId) || ('GAS-' + new Date().getTime());
    sheet.appendRow([
      recId,
      body.orgId || 'ORG-TBG-COMOVIA',
      action,
      new Date().toISOString(),
      JSON.stringify(body.payload || {})
    ]);

    if (idemKey) {
      cache.put('IDEM_' + idemKey, '1', 3600);
    }

    return jsonResponse({
      ok: true,
      action: action,
      sheet: targetSheetName,
      recordId: recId,
      workbookUrl: ss.getUrl(),
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
`;
