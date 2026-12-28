import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ExternalLink,
  FilePlus2,
  FileSpreadsheet,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  clearDriveToken,
  driveLogout,
  googleDriveSignIn,
  initDriveAuth,
} from '../../services/googleDriveAuth';
import { DriveApiError } from '../../services/googleDriveApi';
import {
  appendSheetRows,
  createSpreadsheet,
  getSpreadsheetMetadata,
  indexToColumnLetter,
  listUserSpreadsheets,
  readSheetValues,
  updateSheetCell,
  type SpreadsheetMetadata,
  type SpreadsheetSummary,
} from '../../services/googleSheetsApi';
import type { ContactRecord, PublishedCatalogItem, RfqRecord } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';

interface Props {
  rfqs: RfqRecord[];
  contacts: ContactRecord[];
  catalogItems: PublishedCatalogItem[];
}

type PendingSheetMutation =
  | {
      type: 'updateCell';
      rowIdx: number;
      colIdx: number;
      oldValue: string;
      newValue: string;
      tabTitle: string;
    }
  | {
      type: 'appendRow';
      tabTitle: string;
      values: string[];
    }
  | {
      type: 'syncSnapshot';
      tabTitle: string;
      dataset: 'rfqs' | 'contacts' | 'catalog';
      rows: Array<Array<string | number>>;
    };

const GoogleIcon = () => (
  <svg
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="h-5 w-5 shrink-0"
    aria-hidden="true"
  >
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
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

export const GoogleSheetsView: React.FC<Props> = ({ rfqs, contacts, catalogItems }) => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [spreadsheets, setSpreadsheets] = useState<SpreadsheetSummary[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<SpreadsheetMetadata | null>(null);
  const [activeTabTitle, setActiveTabTitle] = useState<string>('');
  const [rows, setRows] = useState<string[][]>([]);
  const [loadingSheet, setLoadingSheet] = useState(false);

  const [apiError, setApiError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSheetTitle, setNewSheetTitle] = useState('');
  const [useComoviaTemplate, setUseComoviaTemplate] = useState(true);
  const [creatingSheet, setCreatingSheet] = useState(false);

  const [showAddRowModal, setShowAddRowModal] = useState(false);
  const [newRowDraft, setNewRowDraft] = useState('');

  const [editingCell, setEditingCell] = useState<{
    rowIdx: number;
    colIdx: number;
    value: string;
    oldValue: string;
  } | null>(null);

  const [pendingMutation, setPendingMutation] = useState<PendingSheetMutation | null>(null);
  const [executingMutation, setExecutingMutation] = useState(false);

  const handleAuthExpired = useCallback(() => {
    clearDriveToken();
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setAuthNotice(
      isId
        ? 'Sesi Google Sheets berakhir. Silakan masuk kembali dengan Google.'
        : 'Your Google Sheets session expired. Please sign in with Google again.'
    );
  }, [isId]);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const fetchList = useCallback(
    async (accessTok?: string) => {
      const tok = accessTok ?? token;
      if (!tok) return;
      setLoadingList(true);
      setApiError(null);
      try {
        const list = await listUserSpreadsheets(tok, activeSearch);
        setSpreadsheets(list);
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          handleAuthExpired();
          return;
        }
        setApiError(
          err instanceof Error ? err.message : 'Failed to list Google Spreadsheets.'
        );
      } finally {
        setLoadingList(false);
      }
    },
    [token, activeSearch, handleAuthExpired]
  );

  useEffect(() => {
    if (!token || needsAuth) return;
    void fetchList();
  }, [token, needsAuth, fetchList]);

  const loadSpreadsheet = useCallback(
    async (spreadsheetId: string, preferredTab?: string) => {
      if (!token) return;
      setLoadingSheet(true);
      setApiError(null);
      setActionSuccess(null);
      try {
        const meta = await getSpreadsheetMetadata(token, spreadsheetId);
        setMetadata(meta);
        setSelectedId(spreadsheetId);
        const tabToRead =
          (preferredTab && meta.sheets.some((s) => s.title === preferredTab)
            ? preferredTab
            : meta.sheets[0]?.title) ?? '';
        setActiveTabTitle(tabToRead);
        if (tabToRead) {
          const vals = await readSheetValues(token, spreadsheetId, tabToRead);
          setRows(vals);
        } else {
          setRows([]);
        }
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          handleAuthExpired();
          return;
        }
        setApiError(err instanceof Error ? err.message : 'Failed to load spreadsheet.');
      } finally {
        setLoadingSheet(false);
      }
    },
    [token, handleAuthExpired]
  );

  const loadTabValues = useCallback(
    async (tabTitle: string) => {
      if (!token || !selectedId) return;
      setActiveTabTitle(tabTitle);
      setLoadingSheet(true);
      setApiError(null);
      try {
        const vals = await readSheetValues(token, selectedId, tabTitle);
        setRows(vals);
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          handleAuthExpired();
          return;
        }
        setApiError(err instanceof Error ? err.message : 'Failed to load sheet tab.');
      } finally {
        setLoadingSheet(false);
      }
    },
    [token, selectedId, handleAuthExpired]
  );

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setApiError(null);
    try {
      const res = await googleDriveSignIn();
      setUser(res.user);
      setToken(res.accessToken);
      setNeedsAuth(false);
    } catch (err) {
      console.error('Google Sheets sign-in error:', err);
      setAuthNotice(
        isId
          ? 'Login Google dibatalkan atau pop-up diblokir browser. Izinkan pop-up dan coba lagi.'
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await driveLogout();
    setToken(null);
    setUser(null);
    setSpreadsheets([]);
    setSelectedId(null);
    setMetadata(null);
    setRows([]);
    setNeedsAuth(true);
  };

  const handleCreateSpreadsheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newSheetTitle.trim()) return;
    setCreatingSheet(true);
    setApiError(null);
    try {
      const tabs = useComoviaTemplate ? ['RFQs', 'Contacts', 'Catalog', 'Suppliers'] : undefined;
      const created = await createSpreadsheet(token, newSheetTitle.trim(), tabs);
      setShowCreateModal(false);
      setNewSheetTitle('');
      setActionSuccess(
        isId
          ? `Spreadsheet "${created.title}" berhasil dibuat.`
          : `Spreadsheet "${created.title}" created.`
      );
      await fetchList();
      await loadSpreadsheet(created.spreadsheetId);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to create spreadsheet.');
    } finally {
      setCreatingSheet(false);
    }
  };

  const prepareSyncSnapshot = (dataset: 'rfqs' | 'contacts' | 'catalog') => {
    if (!activeTabTitle) return;
    let payload: Array<Array<string | number>> = [];
    if (dataset === 'rfqs') {
      payload = [
        ['Record ID', 'Created At', 'Company', 'Contact', 'Email', 'Commodity', 'Qty (MT)', 'Incoterm', 'Destination', 'Status'],
        ...rfqs.map((r) => [
          r.recordId,
          r.createdAt,
          r.companyName,
          r.contactName,
          r.email,
          r.commodityName,
          r.quantityMt,
          r.incoterm,
          `${r.country} (${r.destinationPort})`,
          r.status,
        ]),
      ];
    } else if (dataset === 'contacts') {
      payload = [
        ['Contact ID', 'Type', 'Name', 'Company', 'Email', 'Phone', 'Region', 'Focus'],
        ...contacts.map((c) => [
          c.recordId,
          c.type,
          c.name,
          c.companyName,
          c.email,
          c.phone,
          c.countryOrCity,
          c.commodityFocus,
        ]),
      ];
    } else {
      payload = [
        ['SKU ID', 'Division', 'Supplier / Brand', 'Category', 'Product Name', 'Currency', 'Public Price', 'Unit', 'MOQ', 'Stock Status'],
        ...catalogItems.map((p) => [
          p.recordId,
          p.division,
          p.supplierCompany ?? '',
          p.productCategory ?? p.categoryLabel,
          p.name,
          p.currency,
          p.publicPrice,
          p.unit,
          p.moqLabel,
          p.stockStatus,
        ]),
      ];
    }
    setPendingMutation({
      type: 'syncSnapshot',
      tabTitle: activeTabTitle,
      dataset,
      rows: payload,
    });
  };

  const handleConfirmMutation = async () => {
    if (!token || !selectedId || !pendingMutation) return;
    setExecutingMutation(true);
    setApiError(null);
    setActionSuccess(null);
    try {
      if (pendingMutation.type === 'updateCell') {
        await updateSheetCell(
          token,
          selectedId,
          pendingMutation.tabTitle,
          pendingMutation.rowIdx,
          pendingMutation.colIdx,
          pendingMutation.newValue
        );
        setActionSuccess(
          isId ? 'Sel berhasil diperbarui.' : 'Cell updated successfully.'
        );
      } else if (pendingMutation.type === 'appendRow') {
        await appendSheetRows(token, selectedId, pendingMutation.tabTitle, [pendingMutation.values]);
        setActionSuccess(isId ? 'Baris baru berhasil ditambahkan.' : 'Row appended successfully.');
      } else if (pendingMutation.type === 'syncSnapshot') {
        await appendSheetRows(token, selectedId, pendingMutation.tabTitle, pendingMutation.rows);
        setActionSuccess(
          isId
            ? `${pendingMutation.rows.length} baris data ${pendingMutation.dataset.toUpperCase()} ditambahkan ke tab "${pendingMutation.tabTitle}".`
            : `Appended ${pendingMutation.rows.length} ${pendingMutation.dataset.toUpperCase()} rows to "${pendingMutation.tabTitle}".`
        );
      }
      setPendingMutation(null);
      await loadTabValues(pendingMutation.tabTitle);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Sheet update failed.');
    } finally {
      setExecutingMutation(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-sm border border-[#0E1525]/12 bg-white p-10 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#7A1F33]" />
        <p className="mt-3 text-xs font-medium text-[#475569]">
          {isId ? 'Memeriksa sesi Google Sheets…' : 'Checking Google Sheets session…'}
        </p>
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="border-b border-[#0E1525]/10 pb-5">
          <p className="text-xs font-medium text-[#7A1F33]">
            {isId ? 'Integrasi Resmi Google Workspace' : 'Official Google Workspace Integration'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            Google Sheets
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            {isId
              ? 'Hubungkan akun Google Anda untuk membaca, membuat workbook Zero-SQL COMOVIA®, mengedit sel, serta menyinkronkan data RFQ, Kontak CRM, dan Katalog ke Google Sheets asli.'
              : 'Connect your Google account to browse, create COMOVIA® Zero-SQL workbooks, edit cells, and sync live RFQs, CRM Contacts, and Catalog data to real Google Sheets.'}
          </p>
        </div>

        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-8 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-700/30 bg-emerald-50">
            <FileSpreadsheet className="h-8 w-8 text-emerald-700" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
              {isId ? 'Masuk untuk Mengakses Google Sheets' : 'Connect Your Google Sheets'}
            </h2>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#475569]">
              {isId
                ? 'Hanya spreadsheet asli milik Anda yang ditampilkan. Semua perubahan sel atau pengiriman baris baru selalu meminta konfirmasi eksplisit Anda.'
                : 'Only your real spreadsheets are displayed. Every cell update or row sync asks for your explicit confirmation first.'}
            </p>
          </div>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSignIn}
              disabled={isSigningIn}
              className="inline-flex items-center gap-3 rounded-full border border-[#747775] bg-white px-6 py-2.5 text-sm font-medium text-[#1F1F1F] shadow-sm transition hover:bg-[#F7F8F8] hover:shadow disabled:opacity-60"
            >
              {isSigningIn ? <Loader2 className="h-5 w-5 animate-spin text-[#4285F4]" /> : <GoogleIcon />}
              <span>{isId ? 'Masuk dengan Google' : 'Sign in with Google'}</span>
            </button>
          </div>
          {authNotice && (
            <div className="mx-auto max-w-md rounded-sm border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {authNotice}
            </div>
          )}
        </section>
      </div>
    );
  }

  const maxCols = rows.reduce((max, r) => Math.max(max, r.length), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            {isId ? 'Google Sheets Terhubung' : 'Connected Google Sheets'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            Google Sheets
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            {user?.displayName || user?.email} · {user?.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchList()}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/15 bg-white px-3 py-2 text-xs font-medium text-[#0B1220] hover:bg-[#F5F6F8]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            <span>{isId ? 'Muat Ulang' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>{isId ? 'Spreadsheet Baru' : 'New Workbook'}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#7A1F33]/30 bg-white px-3 py-2 text-xs font-medium text-[#7A1F33] hover:bg-[#7A1F33]/5"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{isId ? 'Putuskan' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {apiError && (
        <div className="flex items-start justify-between gap-3 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button type="button" onClick={() => void fetchList()} className="font-semibold underline">
            {isId ? 'Coba Lagi' : 'Retry'}
          </button>
        </div>
      )}
      {actionSuccess && (
        <div className="flex items-center justify-between gap-3 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          <span>{actionSuccess}</span>
          <button type="button" onClick={() => setActionSuccess(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Spreadsheet Picker */}
        <aside className="space-y-3 rounded-sm border border-[#0E1525]/12 bg-white p-4 lg:col-span-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setActiveSearch(searchInput.trim());
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={isId ? 'Cari spreadsheet…' : 'Search spreadsheets…'}
                className="w-full rounded-sm border border-[#0E1525]/15 bg-[#F8F8F6] py-1.5 pl-8 pr-2 text-xs"
              />
            </div>
            <button type="submit" className="rounded-sm bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-white">
              {isId ? 'Cari' : 'Go'}
            </button>
          </form>

          {loadingList ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-sm bg-[#F1F2F4]" />
              ))}
            </div>
          ) : spreadsheets.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#64748B]">
              <FileSpreadsheet className="mx-auto h-8 w-8 text-[#CBD5E1]" />
              <p className="mt-2 font-medium text-[#0B1220]">
                {isId ? 'Belum ada Google Sheets ditemukan.' : 'No spreadsheets found.'}
              </p>
              <p className="mt-1">
                {isId ? 'Klik "Spreadsheet Baru" untuk membuat.' : 'Click "New Workbook" to create one.'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#0E1525]/10 max-h-[520px] overflow-y-auto">
              {spreadsheets.map((sheet) => {
                const active = sheet.id === selectedId;
                return (
                  <li key={sheet.id}>
                    <button
                      type="button"
                      onClick={() => void loadSpreadsheet(sheet.id)}
                      className={`flex w-full items-start gap-2.5 px-2.5 py-3 text-left text-xs transition-colors ${
                        active ? 'bg-emerald-50 text-emerald-950' : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{sheet.name}</p>
                        {sheet.modifiedTime && (
                          <p className="mt-0.5 font-mono text-[10px] text-[#64748B]">
                            {new Date(sheet.modifiedTime).toLocaleDateString(
                              isId ? 'id-ID' : 'en-US',
                              { day: '2-digit', month: 'short', year: 'numeric' }
                            )}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Right: Active Spreadsheet Viewer & Editor */}
        <section className="rounded-sm border border-[#0E1525]/12 bg-white lg:col-span-8 flex flex-col min-h-[460px]">
          {!metadata ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center text-xs text-[#64748B]">
              <FileSpreadsheet className="h-10 w-10 text-[#CBD5E1]" />
              <p className="mt-3 font-medium text-[#0B1220]">
                {isId
                  ? 'Pilih spreadsheet di sebelah kiri atau buat workbook baru.'
                  : 'Select a spreadsheet on the left or create a new workbook.'}
              </p>
            </div>
          ) : (
            <>
              <div className="border-b border-[#0E1525]/10 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
                      {metadata.title}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      {isId
                        ? 'Klik sel mana pun untuk mengedit (konfirmasi wajib sebelum menyimpan).'
                        : 'Click any cell to edit (confirmation required before saving).'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {metadata.spreadsheetUrl && (
                      <a
                        href={metadata.spreadsheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5 text-[11px] font-medium hover:bg-[#F5F6F8]"
                      >
                        <span>{isId ? 'Buka Asli' : 'Open'}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowAddRowModal(true)}
                      className="inline-flex items-center gap-1 rounded-sm bg-[#0B1220] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1E293B]"
                    >
                      <Plus className="h-3 w-3" />
                      <span>{isId ? 'Tambah Baris' : 'Add Row'}</span>
                    </button>
                  </div>
                </div>

                {/* Dynamic Sheet Tabs */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {metadata.sheets.map((tab) => (
                    <button
                      key={tab.sheetId}
                      type="button"
                      onClick={() => void loadTabValues(tab.title)}
                      className={`rounded-sm px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        activeTabTitle === tab.title
                          ? 'bg-emerald-700 text-white'
                          : 'border border-[#0E1525]/15 bg-[#F8F8F6] text-[#475569] hover:text-[#0B1220]'
                      }`}
                    >
                      {tab.title}
                    </button>
                  ))}
                </div>

                {/* Quick COMOVIA Data Export/Sync Bar */}
                <div className="flex flex-wrap items-center gap-2 rounded-sm border border-[#C5A25D]/35 bg-[#FAF8F4] px-3 py-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0B1220]">
                    <UploadCloud className="h-3.5 w-3.5 text-[#7A1F33]" />
                    {isId ? 'Kirim Data COMOVIA ke Tab Ini:' : 'Append COMOVIA Data:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => prepareSyncSnapshot('rfqs')}
                    className="rounded-sm border border-[#0E1525]/15 bg-white px-2.5 py-1 font-medium hover:border-[#7A1F33]"
                  >
                    RFQs ({rfqs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => prepareSyncSnapshot('contacts')}
                    className="rounded-sm border border-[#0E1525]/15 bg-white px-2.5 py-1 font-medium hover:border-[#7A1F33]"
                  >
                    Contacts ({contacts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => prepareSyncSnapshot('catalog')}
                    className="rounded-sm border border-[#0E1525]/15 bg-white px-2.5 py-1 font-medium hover:border-[#7A1F33]"
                  >
                    Catalog ({catalogItems.length})
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto">
                {loadingSheet ? (
                  <div className="space-y-2 p-6">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-9 animate-pulse rounded-sm bg-[#F1F2F4]" />
                    ))}
                  </div>
                ) : rows.length === 0 ? (
                  <div className="px-6 py-14 text-center text-xs text-[#64748B]">
                    <p className="font-medium text-[#0B1220]">
                      {isId
                        ? `Tab "${activeTabTitle}" masih kosong.`
                        : `Tab "${activeTabTitle}" is currently empty.`}
                    </p>
                    <p className="mt-1">
                      {isId
                        ? 'Tambahkan baris manual atau kirim data RFQ/Contacts/Catalog COMOVIA di atas.'
                        : 'Add a row manually or append COMOVIA RFQs/Contacts/Catalog above.'}
                    </p>
                  </div>
                ) : (
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 bg-[#FAF9F6]">
                      <tr>
                        <th className="border-b border-r border-[#0E1525]/10 px-2 py-2 text-center font-mono text-[10px] text-[#94A3B8]">
                          #
                        </th>
                        {Array.from({ length: maxCols }).map((_, cIdx) => (
                          <th
                            key={cIdx}
                            className="border-b border-r border-[#0E1525]/10 px-3 py-2 font-mono text-[10px] font-semibold text-[#64748B]"
                          >
                            {indexToColumnLetter(cIdx)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, rIdx) => (
                        <tr key={rIdx} className={rIdx === 0 ? 'bg-[#F8F8F6] font-semibold' : ''}>
                          <td className="border-b border-r border-[#0E1525]/10 bg-[#FAF9F6] px-2 py-1.5 text-center font-mono text-[10px] text-[#94A3B8]">
                            {rIdx + 1}
                          </td>
                          {Array.from({ length: maxCols }).map((_, cIdx) => {
                            const val = row[cIdx] ?? '';
                            return (
                              <td
                                key={cIdx}
                                className="max-w-[220px] truncate border-b border-r border-[#0E1525]/10 px-3 py-1.5 cursor-pointer hover:bg-emerald-50/60"
                                title={val}
                                onClick={() =>
                                  setEditingCell({
                                    rowIdx: rIdx,
                                    colIdx: cIdx,
                                    value: val,
                                    oldValue: val,
                                  })
                                }
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Create Spreadsheet Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateSpreadsheet}
            className="w-full max-w-md rounded-sm border border-[#0E1525]/15 bg-white p-6 space-y-4 shadow-xl"
          >
            <h2 className="font-display text-xl font-semibold text-[#0B1220]">
              {isId ? 'Buat Google Sheets Baru' : 'Create New Spreadsheet'}
            </h2>
            <div>
              <label className="block text-xs font-medium text-[#0E1525]">
                {isId ? 'Judul Workbook' : 'Workbook Title'}
              </label>
              <input
                required
                autoFocus
                value={newSheetTitle}
                onChange={(e) => setNewSheetTitle(e.target.value)}
                placeholder="COMOVIA Zero-SQL Operational Workbook"
                className="mt-1.5 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#475569]">
              <input
                type="checkbox"
                checked={useComoviaTemplate}
                onChange={(e) => setUseComoviaTemplate(e.target.checked)}
              />
              <span>
                {isId
                  ? 'Gunakan template tab COMOVIA (RFQs, Contacts, Catalog, Suppliers)'
                  : 'Use COMOVIA tab template (RFQs, Contacts, Catalog, Suppliers)'}
              </span>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={creatingSheet}
                className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
              >
                {creatingSheet && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isId ? 'Buat Workbook' : 'Create Workbook'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Row Modal */}
      {showAddRowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const vals = newRowDraft.split(',').map((s) => s.trim());
              if (!vals.some(Boolean) || !activeTabTitle) return;
              setPendingMutation({
                type: 'appendRow',
                tabTitle: activeTabTitle,
                values: vals,
              });
              setNewRowDraft('');
              setShowAddRowModal(false);
            }}
            className="w-full max-w-md rounded-sm border border-[#0E1525]/15 bg-white p-6 space-y-4 shadow-xl"
          >
            <h2 className="font-display text-xl font-semibold text-[#0B1220]">
              {isId ? `Tambah Baris ke "${activeTabTitle}"` : `Append Row to "${activeTabTitle}"`}
            </h2>
            <p className="text-[11px] text-[#64748B]">
              {isId
                ? 'Pisahkan tiap kolom dengan tanda koma (,).'
                : 'Separate column values with commas (,).'}
            </p>
            <input
              required
              autoFocus
              value={newRowDraft}
              onChange={(e) => setNewRowDraft(e.target.value)}
              placeholder="Kolom A, Kolom B, Kolom C"
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddRowModal(false)}
                className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-sm bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white"
              >
                {isId ? 'Lanjut Konfirmasi' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Cell Modal */}
      {editingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!activeTabTitle || editingCell.value === editingCell.oldValue) {
                setEditingCell(null);
                return;
              }
              setPendingMutation({
                type: 'updateCell',
                rowIdx: editingCell.rowIdx,
                colIdx: editingCell.colIdx,
                oldValue: editingCell.oldValue,
                newValue: editingCell.value,
                tabTitle: activeTabTitle,
              });
              setEditingCell(null);
            }}
            className="w-full max-w-sm rounded-sm border border-[#0E1525]/15 bg-white p-6 space-y-4 shadow-xl"
          >
            <h2 className="font-display text-xl font-semibold text-[#0B1220]">
              {isId
                ? `Edit Sel ${indexToColumnLetter(editingCell.colIdx)}${editingCell.rowIdx + 1}`
                : `Edit Cell ${indexToColumnLetter(editingCell.colIdx)}${editingCell.rowIdx + 1}`}
            </h2>
            <input
              autoFocus
              value={editingCell.value}
              onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-sm bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white"
              >
                {isId ? 'Lanjut Konfirmasi' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Explicit Confirmation Modal for All Sheet Mutations */}
      {pendingMutation && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-sm border border-[#0E1525]/15 bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1F33]" />
              <div>
                <h2 className="font-display text-xl font-semibold text-[#0B1220]">
                  {isId ? 'Konfirmasi Perubahan Google Sheets' : 'Confirm Google Sheets Update'}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                  {pendingMutation.type === 'updateCell'
                    ? isId
                      ? `Ubah sel ${indexToColumnLetter(pendingMutation.colIdx)}${pendingMutation.rowIdx + 1} pada tab "${pendingMutation.tabTitle}" dari "${pendingMutation.oldValue}" menjadi "${pendingMutation.newValue}"?`
                      : `Update cell ${indexToColumnLetter(pendingMutation.colIdx)}${pendingMutation.rowIdx + 1} in "${pendingMutation.tabTitle}" from "${pendingMutation.oldValue}" to "${pendingMutation.newValue}"?`
                    : pendingMutation.type === 'appendRow'
                    ? isId
                      ? `Tambahkan 1 baris baru (${pendingMutation.values.join(', ')}) ke tab "${pendingMutation.tabTitle}"?`
                      : `Append 1 new row (${pendingMutation.values.join(', ')}) to "${pendingMutation.tabTitle}"?`
                    : isId
                    ? `Kirim ${pendingMutation.rows.length} baris data ${pendingMutation.dataset.toUpperCase()} COMOVIA (termasuk baris header) ke tab "${pendingMutation.tabTitle}"?`
                    : `Append ${pendingMutation.rows.length} COMOVIA ${pendingMutation.dataset.toUpperCase()} rows (including header) to "${pendingMutation.tabTitle}"?`}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#0E1525]/10 pt-4">
              <button
                type="button"
                disabled={executingMutation}
                onClick={() => setPendingMutation(null)}
                className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs font-medium"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={executingMutation}
                onClick={() => void handleConfirmMutation()}
                className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {executingMutation && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isId ? 'Konfirmasi & Simpan' : 'Confirm & Save'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
