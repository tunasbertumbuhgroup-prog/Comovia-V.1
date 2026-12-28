import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  clearDriveToken,
  driveLogout,
  googleDriveSignIn,
  initDriveAuth,
} from '../../services/googleDriveAuth';
import {
  createDriveFolder,
  deleteDriveFilePermanently,
  downloadDriveFile,
  DriveApiError,
  FOLDER_MIME,
  getDriveAbout,
  listDriveFiles,
  renameDriveFile,
  trashDriveFile,
  uploadDriveFile,
  type DriveAboutInfo,
  type DriveFileItem,
  type DriveTypeFilter,
} from '../../services/googleDriveApi';
import { useLanguage } from '../../i18n/LanguageContext';

interface BreadcrumbItem {
  id: string;
  name: string;
}

type PendingAction =
  | { type: 'trash'; file: DriveFileItem }
  | { type: 'delete'; file: DriveFileItem }
  | { type: 'rename'; file: DriveFileItem; nextName: string };

function formatBytes(raw?: string): string {
  const bytes = Number(raw);
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx += 1;
  }
  return `${value.toFixed(value >= 10 || unitIdx === 0 ? 0 : 1)} ${units[unitIdx]}`;
}

function formatDate(raw?: string, locale = 'id-ID'): string {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getFileIcon(mimeType: string) {
  if (mimeType === FOLDER_MIME) return <Folder className="h-5 w-5 text-[#C5A25D]" />;
  if (mimeType.startsWith('image/')) return <ImageIcon className="h-5 w-5 text-[#7A1F33]" />;
  if (
    mimeType === 'application/vnd.google-apps.spreadsheet' ||
    mimeType === 'text/csv' ||
    mimeType.includes('sheet') ||
    mimeType.includes('excel')
  ) {
    return <FileSpreadsheet className="h-5 w-5 text-emerald-700" />;
  }
  return <FileText className="h-5 w-5 text-[#334155]" />;
}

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

export const GoogleDriveView: React.FC = () => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [about, setAbout] = useState<DriveAboutInfo | null>(null);
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: 'root', name: 'My Drive' },
  ]);
  const currentFolder = breadcrumbs[breadcrumbs.length - 1];

  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<DriveTypeFilter>('all');

  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);

  const [renameDraft, setRenameDraft] = useState<{ file: DriveFileItem; value: string } | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [executingAction, setExecutingAction] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAuthExpired = useCallback(() => {
    clearDriveToken();
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setAuthNotice(
      isId
        ? 'Sesi Google Drive Anda telah berakhir. Silakan masuk kembali dengan Google.'
        : 'Your Google Drive session expired. Please sign in with Google again.'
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

  const loadFolderContents = useCallback(
    async (opts?: { append?: boolean; pageTok?: string; accessTok?: string }) => {
      const tok = opts?.accessTok ?? token;
      if (!tok) return;
      if (opts?.append) {
        setLoadingMore(true);
      } else {
        setLoadingFiles(true);
      }
      setApiError(null);
      try {
        const res = await listDriveFiles({
          token: tok,
          folderId: currentFolder.id,
          search: activeSearch,
          typeFilter,
          pageSize: 30,
          pageToken: opts?.pageTok,
        });
        setFiles((prev) => (opts?.append ? [...prev, ...res.files] : res.files));
        setNextPageToken(res.nextPageToken);
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          handleAuthExpired();
          return;
        }
        setApiError(
          err instanceof Error
            ? err.message
            : isId
            ? 'Gagal memuat daftar file dari Google Drive.'
            : 'Failed to load files from Google Drive.'
        );
      } finally {
        setLoadingFiles(false);
        setLoadingMore(false);
      }
    },
    [token, currentFolder.id, activeSearch, typeFilter, handleAuthExpired, isId]
  );

  useEffect(() => {
    if (!token || needsAuth) return;
    void loadFolderContents();
  }, [token, needsAuth, loadFolderContents]);

  useEffect(() => {
    if (!token || needsAuth) return;
    let active = true;
    getDriveAbout(token)
      .then((info) => {
        if (active) setAbout(info);
      })
      .catch((err) => {
        if (err instanceof DriveApiError && err.status === 401) {
          handleAuthExpired();
        }
      });
    return () => {
      active = false;
    };
  }, [token, needsAuth, handleAuthExpired]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setApiError(null);
    try {
      const res = await googleDriveSignIn();
      setUser(res.user);
      setToken(res.accessToken);
      setNeedsAuth(false);
      setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
    } catch (err) {
      console.error('Google Drive sign-in error:', err);
      setAuthNotice(
        isId
          ? 'Login Google dibatalkan atau pop-up diblokir browser. Mohon izinkan pop-up dan coba lagi.'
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
    setAbout(null);
    setFiles([]);
    setNextPageToken(undefined);
    setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
    setNeedsAuth(true);
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newFolderName.trim()) return;
    setCreatingFolder(true);
    setApiError(null);
    try {
      const created = await createDriveFolder(token, newFolderName.trim(), currentFolder.id);
      setShowNewFolderModal(false);
      setNewFolderName('');
      setActionSuccess(
        isId
          ? `Folder "${created.name}" berhasil dibuat.`
          : `Folder "${created.name}" created.`
      );
      await loadFolderContents();
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to create folder.');
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleUploadSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!token || !selectedFiles || selectedFiles.length === 0) return;
    setUploading(true);
    setApiError(null);
    setActionSuccess(null);
    let uploadedCount = 0;
    try {
      for (const file of Array.from(selectedFiles)) {
        await uploadDriveFile(token, file, currentFolder.id);
        uploadedCount += 1;
      }
      setActionSuccess(
        isId
          ? `${uploadedCount} file berhasil diunggah ke "${currentFolder.name}".`
          : `Uploaded ${uploadedCount} file(s) to "${currentFolder.name}".`
      );
      await loadFolderContents();
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to upload file(s).');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmPendingAction = async () => {
    if (!token || !pendingAction) return;
    setExecutingAction(true);
    setApiError(null);
    setActionSuccess(null);
    try {
      if (pendingAction.type === 'trash') {
        await trashDriveFile(token, pendingAction.file.id);
        setActionSuccess(
          isId
            ? `"${pendingAction.file.name}" dipindahkan ke Sampah Google Drive.`
            : `Moved "${pendingAction.file.name}" to Google Drive Trash.`
        );
      } else if (pendingAction.type === 'delete') {
        await deleteDriveFilePermanently(token, pendingAction.file.id);
        setActionSuccess(
          isId
            ? `"${pendingAction.file.name}" dihapus permanen.`
            : `Permanently deleted "${pendingAction.file.name}".`
        );
      } else if (pendingAction.type === 'rename') {
        await renameDriveFile(token, pendingAction.file.id, pendingAction.nextName);
        setActionSuccess(
          isId
            ? `Nama diubah menjadi "${pendingAction.nextName}".`
            : `Renamed to "${pendingAction.nextName}".`
        );
      }
      setPendingAction(null);
      await loadFolderContents();
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Drive action failed.');
    } finally {
      setExecutingAction(false);
    }
  };

  const handleDownload = async (file: DriveFileItem) => {
    if (!token) return;
    setApiError(null);
    try {
      await downloadDriveFile(token, file);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-sm border border-[#0E1525]/12 bg-white p-10 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#7A1F33]" />
        <p className="mt-3 text-xs font-medium text-[#475569]">
          {isId ? 'Memeriksa sesi Google Drive…' : 'Checking Google Drive session…'}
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
            Google Drive
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            {isId
              ? 'Hubungkan akun Google Anda untuk mengakses, mengunggah, mencari, dan mengelola dokumen perdagangan, katalog PDF, serta arsip COMOVIA® langsung dari Google Drive.'
              : 'Connect your Google account to browse, upload, search, and manage trade documents, PDF catalogs, and COMOVIA® archives directly from Google Drive.'}
          </p>
        </div>

        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-8 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C5A25D]/40 bg-[#FAF8F4]">
            <HardDrive className="h-8 w-8 text-[#7A1F33]" />
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
              {isId ? 'Masuk untuk Mengakses Google Drive' : 'Connect Your Google Drive'}
            </h2>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#475569]">
              {isId
                ? 'Hanya data asli dari Google Drive Anda yang ditampilkan setelah masuk. Setiap aksi ubah nama, hapus, atau pindahkan ke sampah selalu meminta konfirmasi eksplisit Anda.'
                : 'Only live files from your Google Drive are shown after signing in. Every rename, trash, or delete action requires your explicit confirmation.'}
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

          <div className="grid grid-cols-1 gap-3 border-t border-[#0E1525]/10 pt-6 text-left text-[11px] text-[#475569] sm:grid-cols-3">
            <div className="rounded-sm bg-[#F8F8F6] p-3">
              <p className="font-semibold text-[#0B1220]">
                {isId ? 'Jelajah & Cari Real-Time' : 'Live Browse & Search'}
              </p>
              <p className="mt-1">
                {isId
                  ? 'Telusuri folder, filter PDF, spreadsheet, dan gambar asli.'
                  : 'Navigate folders and filter PDFs, sheets, and images live.'}
              </p>
            </div>
            <div className="rounded-sm bg-[#F8F8F6] p-3">
              <p className="font-semibold text-[#0B1220]">
                {isId ? 'Unggah & Folder Baru' : 'Upload & Organize'}
              </p>
              <p className="mt-1">
                {isId
                  ? 'Unggah katalog PDF atau kontrak langsung ke folder pilihan.'
                  : 'Upload PDF catalogs or contracts straight into any folder.'}
              </p>
            </div>
            <div className="rounded-sm bg-[#F8F8F6] p-3">
              <p className="font-semibold text-[#0B1220]">
                {isId ? 'Token Sementara di Memori' : 'In-Memory Token Only'}
              </p>
              <p className="mt-1">
                {isId
                  ? 'Token akses tidak pernah disimpan di localStorage.'
                  : 'Access tokens are never stored in browser storage.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const quotaLimit = Number(about?.storageQuota?.limit);
  const quotaUsage = Number(about?.storageQuota?.usage);
  const quotaPct =
    Number.isFinite(quotaLimit) && quotaLimit > 0 && Number.isFinite(quotaUsage)
      ? Math.min(100, Math.round((quotaUsage / quotaLimit) * 100))
      : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">
            {isId ? 'Google Drive Terhubung' : 'Connected Google Drive'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            Google Drive
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#475569]">
            {user?.photoURL && (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Google user'}
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-full border border-[#0E1525]/15 object-cover"
              />
            )}
            <span className="font-medium text-[#0B1220]">
              {about?.user?.displayName || user?.displayName || user?.email}
            </span>
            <span className="text-[#64748B]">{about?.user?.emailAddress || user?.email}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadFolderContents()}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/15 bg-white px-3 py-2 text-xs font-medium text-[#0B1220] hover:bg-[#F5F6F8]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`} />
            <span>{isId ? 'Muat Ulang' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewFolderModal(true)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/15 bg-white px-3 py-2 text-xs font-medium text-[#0B1220] hover:bg-[#F5F6F8]"
          >
            <FolderPlus className="h-3.5 w-3.5 text-[#7A1F33]" />
            <span>{isId ? 'Folder Baru' : 'New Folder'}</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#7A1F33] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#932A41] disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{uploading ? (isId ? 'Mengunggah…' : 'Uploading…') : isId ? 'Unggah File' : 'Upload File'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleUploadSelected}
          />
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

      {/* Quota bar */}
      {about?.storageQuota && (
        <div className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium text-[#0B1220]">
              {isId ? 'Penyimpanan Google Drive' : 'Google Drive Storage'}
            </span>
            <span className="font-mono text-[11px] text-[#475569] tabular-nums">
              {formatBytes(about.storageQuota.usage)}
              {about.storageQuota.limit ? ` / ${formatBytes(about.storageQuota.limit)}` : ''}
            </span>
          </div>
          {quotaPct !== null && (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0E1525]/10">
              <div
                className="h-full bg-[#7A1F33] transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Alerts */}
      {apiError && (
        <div className="flex items-start justify-between gap-3 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadFolderContents()}
            className="shrink-0 font-semibold underline"
          >
            {isId ? 'Coba Lagi' : 'Retry'}
          </button>
        </div>
      )}
      {actionSuccess && (
        <div className="flex items-center justify-between gap-3 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          <span>{actionSuccess}</span>
          <button type="button" onClick={() => setActionSuccess(null)} aria-label="Dismiss">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Toolbar: Breadcrumbs + Search + Filter */}
      <div className="flex flex-col gap-3 rounded-sm border border-[#0E1525]/12 bg-white p-4">
        <nav aria-label="Drive folder breadcrumbs" className="flex flex-wrap items-center gap-1 text-xs">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.id}>
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />}
              <button
                type="button"
                onClick={() => {
                  setActiveSearch('');
                  setSearchInput('');
                  setBreadcrumbs((prev) => prev.slice(0, idx + 1));
                }}
                className={`rounded-sm px-2 py-1 font-medium transition-colors ${
                  idx === breadcrumbs.length - 1 && !activeSearch
                    ? 'bg-[#0B1220] text-white'
                    : 'text-[#475569] hover:bg-[#F5F6F8] hover:text-[#0B1220]'
                }`}
              >
                {crumb.name}
              </button>
            </React.Fragment>
          ))}
          {activeSearch && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#7A1F33]/10 px-2 py-1 font-medium text-[#7A1F33]">
                {isId ? `Cari: "${activeSearch}"` : `Search: "${activeSearch}"`}
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setActiveSearch('');
                  }}
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            </>
          )}
        </nav>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setActiveSearch(searchInput.trim());
            }}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={isId ? 'Cari nama file di seluruh Drive…' : 'Search files across Drive…'}
                className="w-full rounded-sm border border-[#0E1525]/15 bg-[#F8F8F6] py-2 pl-9 pr-3 text-xs text-[#0B1220] focus:border-[#B89348] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-sm bg-[#0B1220] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
            >
              {isId ? 'Cari' : 'Search'}
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {(
              [
                ['all', isId ? 'Semua' : 'All'],
                ['folders', isId ? 'Folder' : 'Folders'],
                ['docs', isId ? 'PDF / Docs' : 'PDF / Docs'],
                ['sheets', 'Sheets'],
                ['images', isId ? 'Gambar' : 'Images'],
              ] as Array<[DriveTypeFilter, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setTypeFilter(val)}
                className={`rounded-sm px-2.5 py-1.5 font-medium transition-colors ${
                  typeFilter === val
                    ? 'bg-[#7A1F33] text-white'
                    : 'border border-[#0E1525]/15 bg-white text-[#475569] hover:text-[#0B1220]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* File Table */}
      <div className="overflow-hidden rounded-sm border border-[#0E1525]/12 bg-white">
        {loadingFiles ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-11 animate-pulse rounded-sm bg-[#F1F2F4]" />
            ))}
          </div>
        ) : files.length === 0 ? (
          <div className="px-6 py-14 text-center text-xs text-[#64748B]">
            <Folder className="mx-auto h-9 w-9 text-[#CBD5E1]" />
            <p className="mt-3 font-medium text-[#0B1220]">
              {activeSearch
                ? isId
                  ? 'Tidak ada file yang cocok dengan pencarian Anda.'
                  : 'No files matched your search.'
                : isId
                ? 'Folder ini belum berisi file.'
                : 'This folder is empty.'}
            </p>
            <p className="mt-1">
              {isId
                ? 'Klik "Unggah File" atau "Folder Baru" untuk menambahkan dokumen.'
                : 'Click "Upload File" or "New Folder" to add documents.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#0E1525]/10 bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">{isId ? 'Nama' : 'Name'}</th>
                  <th className="px-4 py-3 hidden sm:table-cell">{isId ? 'Diubah' : 'Modified'}</th>
                  <th className="px-4 py-3 hidden md:table-cell">{isId ? 'Ukuran' : 'Size'}</th>
                  <th className="px-4 py-3 text-right">{isId ? 'Aksi' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0E1525]/10">
                {files.map((file) => {
                  const isFolder = file.mimeType === FOLDER_MIME;
                  return (
                    <tr key={file.id} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {file.thumbnailLink && file.mimeType.startsWith('image/') ? (
                            <img
                              src={file.thumbnailLink}
                              alt=""
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-8 w-8 shrink-0 rounded-sm border border-[#0E1525]/10 object-cover"
                            />
                          ) : (
                            <span className="shrink-0">{getFileIcon(file.mimeType)}</span>
                          )}
                          {isFolder ? (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSearch('');
                                setSearchInput('');
                                setBreadcrumbs((prev) => [...prev, { id: file.id, name: file.name }]);
                              }}
                              className="truncate text-left font-medium text-[#0B1220] hover:text-[#7A1F33] hover:underline"
                            >
                              {file.name}
                            </button>
                          ) : (
                            <span className="truncate font-medium text-[#0B1220]">{file.name}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                        {formatDate(file.modifiedTime, isId ? 'id-ID' : 'en-US')}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell font-mono text-[11px] text-[#64748B] whitespace-nowrap tabular-nums">
                        {isFolder ? '—' : formatBytes(file.size)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={isId ? 'Buka di Google Drive' : 'Open in Google Drive'}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#0E1525]/12 text-[#475569] hover:bg-white hover:text-[#0B1220]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {!isFolder && (
                            <button
                              type="button"
                              onClick={() => void handleDownload(file)}
                              title={isId ? 'Unduh' : 'Download'}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#0E1525]/12 text-[#475569] hover:bg-white hover:text-[#0B1220]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setRenameDraft({ file, value: file.name })}
                            title={isId ? 'Ubah Nama' : 'Rename'}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#0E1525]/12 text-[#475569] hover:bg-white hover:text-[#0B1220]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingAction({ type: 'trash', file })}
                            title={isId ? 'Pindahkan ke Sampah' : 'Move to Trash'}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-red-200 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {nextPageToken && !loadingFiles && (
          <div className="border-t border-[#0E1525]/10 bg-[#FAF9F6] px-4 py-3 text-center">
            <button
              type="button"
              disabled={loadingMore}
              onClick={() => void loadFolderContents({ append: true, pageTok: nextPageToken })}
              className="inline-flex items-center gap-2 rounded-sm border border-[#0E1525]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-[#F5F6F8] disabled:opacity-60"
            >
              {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isId ? 'Muat Lebih Banyak' : 'Load More'}</span>
            </button>
          </div>
        )}
      </div>

      {/* New Folder Modal */}
      {showNewFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateFolder}
            className="w-full max-w-sm rounded-sm border border-[#0E1525]/15 bg-white p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#0B1220]">
                {isId ? 'Buat Folder Baru' : 'New Folder'}
              </h2>
              <button
                type="button"
                onClick={() => setShowNewFolderModal(false)}
                className="text-[#64748B] hover:text-[#0B1220]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0E1525]">
                {isId ? 'Nama Folder' : 'Folder Name'}
              </label>
              <input
                required
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder={isId ? 'Mis. Katalog Supplier 2027' : 'e.g. Supplier Catalogs 2027'}
                className="mt-1.5 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewFolderModal(false)}
                className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs font-medium"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={creatingFolder}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#932A41] disabled:opacity-60"
              >
                {creatingFolder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isId ? 'Buat' : 'Create'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Input Modal (flows into Explicit Confirmation) */}
      {renameDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const nextName = renameDraft.value.trim();
              if (!nextName || nextName === renameDraft.file.name) {
                setRenameDraft(null);
                return;
              }
              setPendingAction({ type: 'rename', file: renameDraft.file, nextName });
              setRenameDraft(null);
            }}
            className="w-full max-w-sm rounded-sm border border-[#0E1525]/15 bg-white p-6 space-y-4 shadow-xl"
          >
            <h2 className="font-display text-xl font-semibold text-[#0B1220]">
              {isId ? 'Ubah Nama Item' : 'Rename Item'}
            </h2>
            <input
              required
              autoFocus
              value={renameDraft.value}
              onChange={(e) => setRenameDraft({ ...renameDraft, value: e.target.value })}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs focus:border-[#7A1F33] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameDraft(null)}
                className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs font-medium"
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

      {/* Explicit Confirmation Modal for Destructive / Mutating Drive Actions */}
      {pendingAction && (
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
                  {pendingAction.type === 'trash'
                    ? isId
                      ? 'Pindahkan ke Sampah Google Drive?'
                      : 'Move to Google Drive Trash?'
                    : pendingAction.type === 'delete'
                    ? isId
                      ? 'Hapus Permanen dari Google Drive?'
                      : 'Permanently Delete from Google Drive?'
                    : isId
                    ? 'Konfirmasi Ubah Nama?'
                    : 'Confirm Rename?'}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                  {pendingAction.type === 'trash'
                    ? isId
                      ? `Item "${pendingAction.file.name}" akan dipindahkan ke Sampah di Google Drive Anda.`
                      : `"${pendingAction.file.name}" will be moved to Trash in your Google Drive.`
                    : pendingAction.type === 'delete'
                    ? isId
                      ? `Item "${pendingAction.file.name}" akan dihapus permanen dan tidak dapat dipulihkan.`
                      : `"${pendingAction.file.name}" will be permanently deleted and cannot be undone.`
                    : isId
                    ? `Ubah nama "${pendingAction.file.name}" menjadi "${pendingAction.nextName}" di Google Drive Anda?`
                    : `Rename "${pendingAction.file.name}" to "${pendingAction.nextName}" in your Google Drive?`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0E1525]/10 pt-4">
              {pendingAction.type === 'trash' ? (
                <button
                  type="button"
                  onClick={() => setPendingAction({ type: 'delete', file: pendingAction.file })}
                  className="text-[11px] font-medium text-red-700 underline underline-offset-2"
                >
                  {isId ? 'Hapus permanen saja' : 'Delete permanently instead'}
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={executingAction}
                  onClick={() => setPendingAction(null)}
                  className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs font-medium text-[#0B1220] hover:bg-[#F5F6F8]"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={executingAction}
                  onClick={() => void handleConfirmPendingAction()}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 ${
                    pendingAction.type === 'rename'
                      ? 'bg-[#0B1220] hover:bg-[#1E293B]'
                      : 'bg-red-700 hover:bg-red-800'
                  }`}
                >
                  {executingAction && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {pendingAction.type === 'rename'
                      ? isId
                        ? 'Konfirmasi Ubah'
                        : 'Confirm Rename'
                      : pendingAction.type === 'delete'
                      ? isId
                        ? 'Hapus Permanen'
                        : 'Delete Permanently'
                      : isId
                      ? 'Pindahkan ke Sampah'
                      : 'Move to Trash'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
