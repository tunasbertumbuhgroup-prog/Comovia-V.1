import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Plug,
  RefreshCw,
  Trash2,
  Unplug,
} from 'lucide-react';
import type {
  ApprovalRequest,
  AuditLogEntry,
  RfqRecord,
  SupplierRecord,
} from '../../types/domain';
import {
  clearAppsScriptConfig,
  clearDirectWorkbookConfig,
  COMOVIA_APPS_SCRIPT_CODE_GS,
  createAndSyncDirectWorkbook,
  listUserAppsScriptProjects,
  saveAppsScriptConfig,
  syncExistingDirectWorkbook,
  testAppsScriptGateway,
  type AppsScriptProjectSummary,
  type DirectWorkbookConfig,
  type SavedAppsScriptConfig,
} from '../../services/appsScriptIntegration';
import { getDriveAccessToken, googleDriveSignIn } from '../../services/googleDriveAuth';
import { isValidAppsScriptUrl, normalizeAppsScriptUrl } from '../../utils/appsScriptUrl';

interface Props {
  gasConfig: SavedAppsScriptConfig | null;
  serverGasConfigured: boolean;
  directWorkbook: DirectWorkbookConfig | null;
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLogEntry[];
  onGasConfigChange: (config: SavedAppsScriptConfig | null) => void;
  onDirectWorkbookChange: (config: DirectWorkbookConfig | null) => void;
  onLogAudit: (action: string, entityId: string, details: string) => void;
}

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

export const AppsScriptConnectorCard: React.FC<Props> = ({
  gasConfig,
  serverGasConfigured,
  directWorkbook,
  rfqs,
  suppliers,
  approvals,
  auditLogs,
  onGasConfigChange,
  onDirectWorkbookChange,
  onLogAudit,
}) => {
  const [urlInput, setUrlInput] = useState(gasConfig?.gatewayUrl || '');
  const [testing, setTesting] = useState(false);
  const [gasFeedback, setGasFeedback] = useState<{
    kind: 'ok' | 'error';
    message: string;
  } | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  // Direct Drive / Sheets states
  const [googleBusy, setGoogleBusy] = useState(false);
  const [projects, setProjects] = useState<AppsScriptProjectSummary[] | null>(null);
  const [projectsError, setProjectsError] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{
    kind: 'ok' | 'error';
    message: string;
  } | null>(null);
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  const isGasConnected = Boolean(gasConfig?.gatewayUrl || serverGasConfigured);

  const ensureGoogleToken = async (): Promise<string> => {
    const existing = getDriveAccessToken();
    if (existing) return existing;
    const { accessToken } = await googleDriveSignIn();
    return accessToken;
  };

  const handleTestAndConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setGasFeedback(null);
    const trimmed = urlInput.trim();
    if (!trimmed && !serverGasConfigured) {
      setGasFeedback({
        kind: 'error',
        message:
          'Tempel Web App URL Google Apps Script terlebih dahulu (format: https://script.google.com/macros/s/.../exec).',
      });
      return;
    }
    if (trimmed && !isValidAppsScriptUrl(trimmed)) {
      setGasFeedback({
        kind: 'error',
        message:
          'URL tidak valid. Hanya menerima URL produksi HTTPS https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec.',
      });
      return;
    }

    setTesting(true);
    try {
      const res = await testAppsScriptGateway(trimmed || undefined);
      if (!res.ok) {
        setGasFeedback({
          kind: 'error',
          message: res.error || 'Gagal terhubung ke Google Apps Script.',
        });
        return;
      }
      const cleanUrl = trimmed ? normalizeAppsScriptUrl(trimmed) : '';
      if (cleanUrl) {
        const saved: SavedAppsScriptConfig = {
          gatewayUrl: cleanUrl,
          connectedAt: gasConfig?.connectedAt || new Date().toISOString(),
          lastTestedAt: new Date().toISOString(),
          lastLatencyMs: res.latencyMs,
        };
        saveAppsScriptConfig(saved);
        onGasConfigChange(saved);
        onLogAudit(
          'GAS_GATEWAY_CONNECTED',
          'APP-GAS',
          `Connected Google Apps Script Web App (${res.latencyMs ?? 0}ms ping).`
        );
      }
      setGasFeedback({
        kind: 'ok',
        message: `Terhubung ke Google Apps Script Web App${
          typeof res.latencyMs === 'number' ? ` (${res.latencyMs} ms)` : ''
        }. Job sinkronisasi siap dijalankan.`,
      });
    } catch (err) {
      setGasFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Gagal menguji koneksi.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnectGas = () => {
    clearAppsScriptConfig();
    onGasConfigChange(null);
    setUrlInput('');
    setGasFeedback({
      kind: 'ok',
      message: 'Koneksi Web App URL Apps Script telah diputus dari browser ini.',
    });
    onLogAudit('GAS_GATEWAY_DISCONNECTED', 'APP-GAS', 'Disconnected Apps Script gateway URL.');
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(COMOVIA_APPS_SCRIPT_CODE_GS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setGasFeedback({
        kind: 'error',
        message: 'Browser menolak akses clipboard. Silakan blok & salin kode secara manual.',
      });
    }
  };

  const handleLoadAppsScriptProjects = async () => {
    setGoogleBusy(true);
    setProjectsError('');
    try {
      const token = await ensureGoogleToken();
      const list = await listUserAppsScriptProjects(token);
      setProjects(list);
    } catch (err) {
      setProjectsError(
        err instanceof Error ? err.message : 'Gagal memuat daftar proyek Apps Script.'
      );
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleCreateDirectWorkbook = async () => {
    setSyncBusy(true);
    setSyncFeedback(null);
    try {
      const token = await ensureGoogleToken();
      const wb = await createAndSyncDirectWorkbook(token, {
        rfqs,
        suppliers,
        approvals,
        auditLogs,
      });
      onDirectWorkbookChange(wb);
      onLogAudit(
        'SHEETS_DIRECT_SYNC_CREATED',
        wb.spreadsheetId,
        `Created and synced "${wb.title}" directly to Google Sheets.`
      );
      setSyncFeedback({
        kind: 'ok',
        message: `Workbook "${wb.title}" berhasil dibuat & disinkronkan (${rfqs.length} RFQ, ${suppliers.length} supplier, ${approvals.length} approval).`,
      });
    } catch (err) {
      setSyncFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Gagal membuat workbook Google Sheets.',
      });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleResyncDirectWorkbook = async () => {
    if (!directWorkbook) return;
    setConfirmOverwrite(false);
    setSyncBusy(true);
    setSyncFeedback(null);
    try {
      const token = await ensureGoogleToken();
      const updated = await syncExistingDirectWorkbook(token, directWorkbook, {
        rfqs,
        suppliers,
        approvals,
        auditLogs,
      });
      onDirectWorkbookChange(updated);
      onLogAudit(
        'SHEETS_DIRECT_SYNC_UPDATED',
        updated.spreadsheetId,
        `Updated 4 tabs in "${updated.title}".`
      );
      setSyncFeedback({
        kind: 'ok',
        message: `Sinkronisasi ulang berhasil ke "${updated.title}".`,
      });
    } catch (err) {
      setSyncFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Gagal menyinkronkan ulang Google Sheets.',
      });
    } finally {
      setSyncBusy(false);
    }
  };

  return (
    <section className="rounded-sm border border-[#0E1525]/15 bg-white p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#0E1525]/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-start gap-2">
            <Plug className="mt-1.5 h-4 w-4 shrink-0 text-[#7A1F33]" aria-hidden="true" />
            <h2 className="font-display text-2xl leading-tight font-semibold text-[#0B1220]">
              Koneksi Google Apps Script &amp; Sync Sheets
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Hubungkan melalui Web App URL Google Apps Script (<span className="font-mono">/exec</span>) atau langsung sinkron ke Google Sheets memakai akun Google Anda tanpa deploy skrip.
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 self-start items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px] font-semibold ${
            isGasConnected
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : directWorkbook
              ? 'border-blue-200 bg-blue-50 text-blue-800'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {isGasConnected ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              APPS SCRIPT LIVE
            </>
          ) : directWorkbook ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              SHEETS SYNC LIVE
            </>
          ) : (
            'PERLU DIHUBUNGKAN'
          )}
        </span>
      </div>

      {/* 1. Web App Apps Script Gateway Form */}
      <div className="space-y-3 rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#0B1220]">
            1. Sambungkan Web App Google Apps Script (Gateway Server-Side)
          </p>
          <a
            href="https://script.google.com/home"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A1F33] hover:underline"
          >
            Buka script.google.com
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <form onSubmit={(e) => void handleTestAndConnect(e)} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/AKfycb.../exec"
            aria-label="Google Apps Script Web App URL"
            className="min-h-[40px] flex-1 rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 font-mono text-xs text-[#0E1525] focus:border-[#7A1F33] focus:outline-none"
          />
          <button
            type="submit"
            disabled={testing}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#932A41] disabled:opacity-60 whitespace-nowrap"
          >
            {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plug className="h-3.5 w-3.5" />}
            <span>{isGasConnected ? 'Uji & Simpan Ulang' : 'Uji & Hubungkan'}</span>
          </button>
          {gasConfig && (
            <button
              type="button"
              onClick={handleDisconnectGas}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:text-red-700 whitespace-nowrap"
            >
              <Unplug className="h-3.5 w-3.5" />
              <span>Putuskan</span>
            </button>
          )}
        </form>

        {serverGasConfigured && !gasConfig && (
          <p className="text-[11px] text-emerald-800">
            Server mendeteksi <span className="font-mono">APPS_SCRIPT_GATEWAY_URL</span> aktif di environment. Klik <strong>Uji & Simpan Ulang</strong> tanpa mengisi kolom untuk menguji koneksi server.
          </p>
        )}

        {gasFeedback && (
          <div
            className={`break-all sm:break-words rounded-sm border px-3 py-2 text-xs leading-relaxed ${
              gasFeedback.kind === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {gasFeedback.message}
          </div>
        )}

        {/* Expandable Code.gs template */}
        <div className="border-t border-[#0E1525]/10 pt-3">
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] hover:text-[#7A1F33]"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>
              {showCode
                ? 'Sembunyikan Kode Code.gs & Panduan Deploy'
                : 'Lihat & Salin Kode Code.gs Siap Deploy (3 Langkah)'}
            </span>
            {showCode ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {showCode && (
            <div className="mt-3 space-y-3">
              <ol className="list-decimal space-y-1 pl-5 text-xs text-[#334155]">
                <li>
                  Buka <a href="https://script.google.com/home" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#7A1F33] underline">script.google.com</a> lalu buat <strong>New Project</strong>.
                </li>
                <li>Tempel kode <span className="font-mono">Code.gs</span> di bawah ini, lalu simpan.</li>
                <li>
                  Klik <strong>Deploy → New deployment → Web app</strong>, pilih <em>Execute as: Me</em> &amp; <em>Who has access: Anyone</em>, lalu tempel URL <span className="font-mono">/exec</span> di atas.
                </li>
              </ol>

              <div className="relative rounded-sm border border-[#0E1525]/20 bg-[#0B1220] p-3 text-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? 'Disalin!' : 'Salin Code.gs'}</span>
                </button>
                <pre className="max-h-64 overflow-auto pr-24 font-mono text-[11px] leading-relaxed">
                  {COMOVIA_APPS_SCRIPT_CODE_GS}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Direct Zero-Deploy Sync & Drive Apps Script Projects */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Direct Google Sheets Workbook Sync */}
        <div className="rounded-sm border border-[#0E1525]/12 bg-white p-4 space-y-3">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[#15803D]" />
            <p className="text-xs font-semibold text-[#0B1220]">
              2. Sync Langsung ke Google Sheets (Tanpa Deploy)
            </p>
          </div>
          <p className="text-[11px] leading-relaxed text-[#475569]">
            Buat workbook Google Sheets 4 tab (<span className="font-mono">WB_OPERATIONAL</span>, <span className="font-mono">WB_SUPPLIERS</span>, <span className="font-mono">WB_APPROVALS</span>, <span className="font-mono">WB_AI_GOVERNANCE</span>) langsung di Google Drive Anda.
          </p>

          {directWorkbook && (
            <div className="rounded-sm border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px] text-emerald-950 space-y-1">
              <p className="font-semibold">{directWorkbook.title}</p>
              <p className="text-emerald-800">
                Terakhir sync: {new Date(directWorkbook.lastSyncedAt).toLocaleString('id-ID')}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {directWorkbook.spreadsheetUrl && (
                  <a
                    href={directWorkbook.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-900 underline"
                  >
                    Buka Spreadsheet
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    clearDirectWorkbookConfig();
                    onDirectWorkbookChange(null);
                  }}
                  className="inline-flex items-center gap-1 text-red-700 hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  Lepas tautan
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={syncBusy}
              onClick={() => void handleCreateDirectWorkbook()}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-[#747775]/50 bg-white px-3 py-2 text-xs font-semibold text-[#1F1F1F] hover:bg-[#F7F8F8] disabled:opacity-60"
            >
              {syncBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <GoogleMark />}
              <span>{directWorkbook ? 'Buat Workbook Baru' : 'Buat & Sync Google Sheets'}</span>
            </button>

            {directWorkbook && (
              <button
                type="button"
                disabled={syncBusy}
                onClick={() => setConfirmOverwrite(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm bg-[#0B1220] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Sync Ulang</span>
              </button>
            )}
          </div>

          {syncFeedback && (
            <div
              className={`break-words rounded-sm border px-3 py-2 text-[11px] leading-relaxed ${
                syncFeedback.kind === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {syncFeedback.message}
            </div>
          )}
        </div>

        {/* User's Google Drive Apps Script Projects */}
        <div className="rounded-sm border border-[#0E1525]/12 bg-white p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-[#0B1220]" />
            <p className="text-xs font-semibold text-[#0B1220]">
              3. Proyek Apps Script di Google Drive Anda
            </p>
          </div>
          <p className="text-[11px] leading-relaxed text-[#475569]">
            Menampilkan proyek Google Apps Script asli di akun Google Anda (menggunakan izin <span className="font-mono">drive.scripts</span>).
          </p>

          <button
            type="button"
            disabled={googleBusy}
            onClick={() => void handleLoadAppsScriptProjects()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-[#747775]/50 bg-white px-3 py-2 text-xs font-semibold text-[#1F1F1F] hover:bg-[#F7F8F8] disabled:opacity-60"
          >
            {googleBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <GoogleMark />}
            <span>{projects === null ? 'Muat Proyek dari Google' : 'Muat Ulang Daftar'}</span>
          </button>

          {projectsError && (
            <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-900">
              {projectsError}
            </p>
          )}

          {projects !== null && projects.length === 0 && (
            <p className="text-[11px] text-[#64748B]">
              Belum ada proyek Apps Script di Google Drive akun ini. Klik <strong>script.google.com</strong> di atas untuk membuat proyek baru.
            </p>
          )}

          {projects !== null && projects.length > 0 && (
            <ul className="divide-y divide-[#0E1525]/10 rounded-sm border border-[#0E1525]/10">
              {projects.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0B1220]">{p.name}</p>
                    {p.modifiedTime && (
                      <p className="text-[10px] text-[#64748B]">
                        Diubah {new Date(p.modifiedTime).toLocaleDateString('id-ID')}
                      </p>
                    )}
                  </div>
                  <a
                    href={p.webViewLink || `https://script.google.com/d/${p.id}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#7A1F33] hover:underline"
                  >
                    Buka
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Explicit inline confirmation dialog before overwriting existing Sheets workbook */}
      {confirmOverwrite && directWorkbook && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#070C16]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-sync-title"
          onClick={() => setConfirmOverwrite(false)}
        >
          <div
            className="w-full max-w-md rounded-sm border border-[#0E1525]/15 bg-white p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="confirm-sync-title" className="font-display text-xl font-semibold text-[#0B1220]">
              Konfirmasi Perbarui Spreadsheet?
            </h3>
            <p className="text-xs leading-relaxed text-[#475569]">
              Tindakan ini akan memperbarui 4 tab (<span className="font-mono">WB_OPERATIONAL</span>, <span className="font-mono">WB_SUPPLIERS</span>, <span className="font-mono">WB_APPROVALS</span>, <span className="font-mono">WB_AI_GOVERNANCE</span>) pada workbook <strong>{directWorkbook.title}</strong> dengan data terbaru ({rfqs.length} RFQ, {suppliers.length} supplier, {approvals.length} approval).
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOverwrite(false)}
                className="min-h-[38px] rounded-sm border border-[#0E1525]/20 bg-white px-4 py-2 text-xs font-semibold text-[#475569] hover:text-[#0B1220]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleResyncDirectWorkbook()}
                className="min-h-[38px] rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#932A41]"
              >
                Ya, Perbarui Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
