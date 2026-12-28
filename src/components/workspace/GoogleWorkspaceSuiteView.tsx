import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CheckSquare,
  ClipboardList,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  Presentation,
  RefreshCw,
  Send,
  Trash2,
  Users,
  Video,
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
  appendTextToDoc,
  createCalendarEvent,
  createGmailDraft,
  createGoogleDoc,
  deleteCalendarEvent,
  getDocDetail,
  listGmailMessages,
  listUpcomingCalendarEvents,
  listUserDocs,
  sendGmailMessage,
  type CalendarEventItem,
  type DocDetail,
  type DocSummary,
  type GmailMessageSummary,
} from '../../services/googleWorkspaceSuiteApi';
import {
  deleteGoogleContact,
  deleteGoogleTask,
  sendChatMessage,
} from '../../services/googleExtendedSuiteApi';
import {
  GoogleExtendedTabs,
  type ExtendedConfirmAction,
  type ExtendedSuiteTab,
} from './GoogleExtendedTabs';
import { useLanguage } from '../../i18n/LanguageContext';

export type SuiteSubTab = 'docs' | 'gmail' | 'calendar' | ExtendedSuiteTab;

interface Props {
  initialSubTab?: SuiteSubTab;
}

type ConfirmAction =
  | { type: 'appendDoc'; docId: string; title: string; text: string }
  | { type: 'sendEmail'; to: string; subject: string; body: string }
  | { type: 'deleteEvent'; eventId: string; summary: string }
  | ExtendedConfirmAction;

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

export const GoogleWorkspaceSuiteView: React.FC<Props> = ({ initialSubTab = 'docs' }) => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [subTab, setSubTab] = useState<SuiteSubTab>(initialSubTab);
  const [refreshSignal, setRefreshSignal] = useState(0);
  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [apiError, setApiError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Docs state
  const [docs, setDocs] = useState<DocSummary[]>([]);
  const [activeDoc, setActiveDoc] = useState<DocDetail | null>(null);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocBody, setNewDocBody] = useState('');
  const [showNewDoc, setShowNewDoc] = useState(false);
  const [appendText, setAppendText] = useState('');

  // Gmail state
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [gmailQuery, setGmailQuery] = useState('');
  const [mailTo, setMailTo] = useState('');
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [savingDraft, setSavingDraft] = useState(false);

  // Calendar state
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [evSummary, setEvSummary] = useState('');
  const [evLocation, setEvLocation] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evStart, setEvStart] = useState('');
  const [evEnd, setEvEnd] = useState('');

  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [executingConfirm, setExecutingConfirm] = useState(false);

  const handleExpired = useCallback(() => {
    clearDriveToken();
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setAuthNotice(
      isId
        ? 'Sesi Google Workspace berakhir. Silakan masuk kembali.'
        : 'Your Google Workspace session expired. Please sign in again.'
    );
  }, [isId]);

  useEffect(() => {
    return initDriveAuth(
      (u, tok) => {
        setUser(u);
        setToken(tok);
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
  }, []);

  const refreshActiveTab = useCallback(async () => {
    if (!token || needsAuth) return;
    if (subTab !== 'docs' && subTab !== 'gmail' && subTab !== 'calendar') {
      return;
    }
    setLoading(true);
    setApiError(null);
    try {
      if (subTab === 'docs') {
        const list = await listUserDocs(token);
        setDocs(list);
      } else if (subTab === 'gmail') {
        const msgs = await listGmailMessages(token, gmailQuery);
        setMessages(msgs);
      } else if (subTab === 'calendar') {
        const evs = await listUpcomingCalendarEvents(token);
        setEvents(evs);
      }
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to load Workspace data.');
    } finally {
      setLoading(false);
    }
  }, [token, needsAuth, subTab, gmailQuery, handleExpired]);

  useEffect(() => {
    void refreshActiveTab();
  }, [refreshActiveTab]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      const res = await googleDriveSignIn();
      setUser(res.user);
      setToken(res.accessToken);
      setNeedsAuth(false);
    } catch {
      setAuthNotice(
        isId
          ? 'Login Google dibatalkan atau pop-up diblokir. Izinkan pop-up dan coba lagi.'
          : 'Sign-in cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await driveLogout();
    setToken(null);
    setUser(null);
    setDocs([]);
    setActiveDoc(null);
    setMessages([]);
    setEvents([]);
    setNeedsAuth(true);
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newDocTitle.trim()) return;
    setLoading(true);
    setApiError(null);
    try {
      const doc = await createGoogleDoc(token, newDocTitle.trim(), newDocBody);
      setShowNewDoc(false);
      setNewDocTitle('');
      setNewDocBody('');
      setActiveDoc(doc);
      setSuccessMsg(
        isId ? `Dokumen "${doc.title}" berhasil dibuat.` : `Document "${doc.title}" created.`
      );
      await refreshActiveTab();
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to create document.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!token || !mailTo.trim() || !mailSubject.trim()) return;
    setSavingDraft(true);
    setApiError(null);
    try {
      await createGmailDraft(token, mailTo, mailSubject, mailBody);
      setSuccessMsg(isId ? 'Draft berhasil disimpan di Gmail.' : 'Draft saved to Gmail.');
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !evSummary.trim() || !evStart || !evEnd) return;
    setLoading(true);
    setApiError(null);
    try {
      await createCalendarEvent(token, {
        summary: evSummary,
        location: evLocation,
        description: evDesc,
        startIso: new Date(evStart).toISOString(),
        endIso: new Date(evEnd).toISOString(),
      });
      setShowNewEvent(false);
      setEvSummary('');
      setEvLocation('');
      setEvDesc('');
      setEvStart('');
      setEvEnd('');
      setSuccessMsg(isId ? 'Acara ditambahkan ke Google Calendar.' : 'Event added to Google Calendar.');
      await refreshActiveTab();
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Failed to create event.');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteConfirm = async () => {
    if (!token || !confirmAction) return;
    setExecutingConfirm(true);
    setApiError(null);
    try {
      if (confirmAction.type === 'appendDoc') {
        await appendTextToDoc(token, confirmAction.docId, confirmAction.text);
        const refreshed = await getDocDetail(token, confirmAction.docId);
        setActiveDoc(refreshed);
        setAppendText('');
        setSuccessMsg(isId ? 'Teks berhasil ditambahkan ke dokumen.' : 'Text appended to document.');
      } else if (confirmAction.type === 'sendEmail') {
        await sendGmailMessage(token, confirmAction.to, confirmAction.subject, confirmAction.body);
        setMailTo('');
        setMailSubject('');
        setMailBody('');
        setSuccessMsg(isId ? 'Email berhasil dikirim melalui Gmail.' : 'Email sent via Gmail.');
        await refreshActiveTab();
      } else if (confirmAction.type === 'deleteEvent') {
        await deleteCalendarEvent(token, confirmAction.eventId);
        setSuccessMsg(isId ? 'Acara dihapus dari Google Calendar.' : 'Event deleted from Calendar.');
        await refreshActiveTab();
      } else if (confirmAction.type === 'deleteTask') {
        await deleteGoogleTask(token, confirmAction.tasklistId, confirmAction.taskId);
        setSuccessMsg(isId ? 'Tugas dihapus dari Google Tasks.' : 'Task deleted from Google Tasks.');
        setRefreshSignal((s) => s + 1);
      } else if (confirmAction.type === 'deleteContact') {
        await deleteGoogleContact(token, confirmAction.resourceName);
        setSuccessMsg(isId ? 'Kontak dihapus dari Google Contacts.' : 'Contact deleted from Google Contacts.');
        setRefreshSignal((s) => s + 1);
      } else if (confirmAction.type === 'sendChatMessage') {
        await sendChatMessage(token, confirmAction.spaceName, confirmAction.text);
        setSuccessMsg(isId ? 'Pesan terkirim ke Google Chat.' : 'Message sent to Google Chat.');
        setRefreshSignal((s) => s + 1);
      }
      setConfirmAction(null);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleExpired();
        return;
      }
      setApiError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setExecutingConfirm(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-sm border border-[#0E1525]/12 bg-white p-10 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#7A1F33]" />
        <p className="mt-3 text-xs text-[#475569]">
          {isId ? 'Memeriksa sesi Google Workspace…' : 'Checking Google Workspace session…'}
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
            Google Workspace Suite (10)
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            {isId
              ? 'Masuk dengan akun Google Anda untuk mengakses Docs, Gmail, Calendar, Slides, Tasks, Contacts, Forms, Meet, Chat, dan Classroom secara live. Drive & Sheets tersedia di menu samping.'
              : 'Sign in with Google to access Docs, Gmail, Calendar, Slides, Tasks, Contacts, Forms, Meet, Chat, and Classroom live. Drive & Sheets have dedicated sidebar tabs.'}
          </p>
        </div>

        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-8 text-center space-y-6">
          <div className="mx-auto flex flex-wrap items-center justify-center gap-4">
            <FileText className="h-6 w-6 text-blue-700" />
            <Mail className="h-6 w-6 text-[#7A1F33]" />
            <CalendarIcon className="h-6 w-6 text-emerald-700" />
            <Presentation className="h-6 w-6 text-amber-600" />
            <CheckSquare className="h-6 w-6 text-blue-600" />
            <Users className="h-6 w-6 text-sky-700" />
            <ClipboardList className="h-6 w-6 text-purple-700" />
            <Video className="h-6 w-6 text-emerald-600" />
            <MessageSquare className="h-6 w-6 text-teal-700" />
            <GraduationCap className="h-6 w-6 text-emerald-800" />
          </div>
          <div className="mx-auto grid max-w-lg grid-cols-2 gap-2 text-[11px] font-medium text-[#475569] sm:grid-cols-5">
            {['Docs', 'Gmail', 'Calendar', 'Slides', 'Tasks', 'Contacts', 'Forms', 'Meet', 'Chat', 'Classroom'].map(
              (name) => (
                <span key={name} className="rounded-sm border border-[#0E1525]/12 bg-[#FAF9F6] px-2.5 py-1.5 text-center">
                  {name}
                </span>
              )
            )}
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
              {isId ? 'Hubungkan Google Workspace Anda' : 'Connect Google Workspace'}
            </h2>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#475569]">
              {isId
                ? 'Hanya data asli dari akun Anda yang ditampilkan. Mengirim email/chat, mengubah dokumen, atau menghapus data selalu meminta konfirmasi eksplisit Anda.'
                : 'Only live data from your account is displayed. Sending emails/messages, editing docs, or deleting items always asks for explicit confirmation.'}
            </p>
          </div>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSignIn}
              disabled={isSigningIn}
              className="inline-flex items-center gap-3 rounded-full border border-[#747775] bg-white px-6 py-2.5 text-sm font-medium text-[#1F1F1F] shadow-sm transition hover:bg-[#F7F8F8] disabled:opacity-60"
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

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">
            {isId ? 'Google Workspace Terhubung' : 'Connected Google Workspace'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            Google Workspace Suite (10)
          </h1>
          <p className="mt-1 text-xs text-[#475569]">{user?.displayName || user?.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (subTab === 'docs' || subTab === 'gmail' || subTab === 'calendar') {
                void refreshActiveTab();
              } else {
                setRefreshSignal((s) => s + 1);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/15 bg-white px-3 py-2 text-xs font-medium hover:bg-[#F5F6F8]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isId ? 'Muat Ulang' : 'Refresh'}</span>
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

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['docs', 'Docs', FileText],
            ['gmail', 'Gmail', Mail],
            ['calendar', 'Calendar', CalendarIcon],
            ['slides', 'Slides', Presentation],
            ['tasks', 'Tasks', CheckSquare],
            ['contacts', 'Contacts', Users],
            ['forms', 'Forms', ClipboardList],
            ['meet', 'Meet', Video],
            ['chat', 'Chat', MessageSquare],
            ['classroom', 'Classroom', GraduationCap],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setApiError(null);
              setSubTab(id);
            }}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-2 text-xs font-semibold transition-colors ${
              subTab === id
                ? 'bg-[#0B1220] text-white'
                : 'border border-[#0E1525]/15 bg-white text-[#475569] hover:text-[#0B1220]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {apiError && (
        <div className="flex items-start justify-between gap-3 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
          <span>{apiError}</span>
          <button
            type="button"
            onClick={() => {
              if (subTab === 'docs' || subTab === 'gmail' || subTab === 'calendar') {
                void refreshActiveTab();
              } else {
                setApiError(null);
                setRefreshSignal((s) => s + 1);
              }
            }}
            className="font-semibold underline"
          >
            {isId ? 'Coba Lagi' : 'Retry'}
          </button>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center justify-between gap-3 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* DOCS TAB */}
      {subTab === 'docs' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <aside className="space-y-3 rounded-sm border border-[#0E1525]/12 bg-white p-4 lg:col-span-4">
            <button
              type="button"
              onClick={() => setShowNewDoc(true)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Buat Dokumen Baru' : 'New Google Doc'}</span>
            </button>
            {loading && docs.length === 0 ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-11 animate-pulse rounded-sm bg-[#F1F2F4]" />
                ))}
              </div>
            ) : docs.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#64748B]">
                {isId ? 'Belum ada Google Docs ditemukan.' : 'No Google Docs found.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#0E1525]/10 max-h-[460px] overflow-y-auto">
                {docs.map((doc) => (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!token) return;
                        setLoading(true);
                        try {
                          const detail = await getDocDetail(token, doc.id);
                          setActiveDoc(detail);
                        } catch (err) {
                          if (err instanceof DriveApiError && err.status === 401) handleExpired();
                          else setApiError(err instanceof Error ? err.message : 'Failed to open doc.');
                        } finally {
                          setLoading(false);
                        }
                      }}
                      className={`w-full px-2 py-2.5 text-left text-xs hover:bg-[#FAF9F6] ${
                        activeDoc?.documentId === doc.id ? 'bg-blue-50 font-semibold text-blue-900' : ''
                      }`}
                    >
                      <p className="truncate">{doc.name}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-8 space-y-4">
            {!activeDoc ? (
              <p className="py-16 text-center text-xs text-[#64748B]">
                {isId ? 'Pilih dokumen di kiri atau buat dokumen baru.' : 'Select a document or create a new one.'}
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E1525]/10 pb-3">
                  <h2 className="font-display text-2xl font-semibold text-[#0B1220]">{activeDoc.title}</h2>
                  <a
                    href={`https://docs.google.com/document/d/${activeDoc.documentId}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5 text-[11px] font-medium"
                  >
                    <span>{isId ? 'Buka di Docs' : 'Open in Docs'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-sm bg-[#F8F8F6] p-4 font-sans text-xs leading-relaxed text-[#0E1525]">
                  {activeDoc.plainText || (isId ? '(Dokumen masih kosong)' : '(Document is empty)')}
                </pre>
                <div className="space-y-2 border-t border-[#0E1525]/10 pt-3">
                  <textarea
                    rows={3}
                    value={appendText}
                    onChange={(e) => setAppendText(e.target.value)}
                    placeholder={isId ? 'Tambahkan paragraf baru ke akhir dokumen…' : 'Append a new paragraph to this document…'}
                    className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={!appendText.trim()}
                    onClick={() =>
                      setConfirmAction({
                        type: 'appendDoc',
                        docId: activeDoc.documentId,
                        title: activeDoc.title,
                        text: appendText.trim(),
                      })
                    }
                    className="rounded-sm bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    {isId ? 'Tambahkan Teks (Konfirmasi)' : 'Append Text (Confirm)'}
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* GMAIL TAB */}
      {subTab === 'gmail' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-7 space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void refreshActiveTab();
              }}
              className="flex gap-2"
            >
              <input
                value={gmailQuery}
                onChange={(e) => setGmailQuery(e.target.value)}
                placeholder={isId ? 'Cari email (mis. RFQ, invoice, nama buyer)…' : 'Search Gmail (e.g. RFQ, invoice, buyer)…'}
                className="flex-1 rounded-sm border border-[#0E1525]/15 bg-[#F8F8F6] px-3 py-2 text-xs"
              />
              <button type="submit" className="rounded-sm bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white">
                {isId ? 'Cari' : 'Search'}
              </button>
            </form>

            {loading && messages.length === 0 ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-sm bg-[#F1F2F4]" />
                ))}
              </div>
            ) : messages.length === 0 ? (
              <p className="py-12 text-center text-xs text-[#64748B]">
                {isId ? 'Tidak ada pesan Gmail yang cocok.' : 'No matching Gmail messages.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#0E1525]/10">
                {messages.map((m) => (
                  <li key={m.id} className="py-3 space-y-1 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#0B1220]">{m.subject}</p>
                      <span className="shrink-0 text-[10px] text-[#64748B]">{m.date.slice(0, 16)}</span>
                    </div>
                    <p className="text-[11px] text-[#7A1F33]">{m.from}</p>
                    <p className="line-clamp-2 text-[11px] text-[#475569]">{m.snippet}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#0B1220]">
              {isId ? 'Tulis Email Komersial' : 'Compose Email'}
            </h2>
            <input
              type="email"
              value={mailTo}
              onChange={(e) => setMailTo(e.target.value)}
              placeholder="buyer@company.com"
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <input
              value={mailSubject}
              onChange={(e) => setMailSubject(e.target.value)}
              placeholder={isId ? 'Subjek email (mis. Penawaran FOB Muria Coffee)' : 'Email subject'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <textarea
              rows={6}
              value={mailBody}
              onChange={(e) => setMailBody(e.target.value)}
              placeholder={isId ? 'Isi pesan penawaran atau follow-up…' : 'Message body…'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={savingDraft || !mailTo.trim() || !mailSubject.trim()}
                onClick={() => void handleSaveDraft()}
                className="flex-1 rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs font-semibold hover:bg-[#F5F6F8] disabled:opacity-40"
              >
                {savingDraft ? '…' : isId ? 'Simpan Draft' : 'Save Draft'}
              </button>
              <button
                type="button"
                disabled={!mailTo.trim() || !mailSubject.trim() || !mailBody.trim()}
                onClick={() =>
                  setConfirmAction({
                    type: 'sendEmail',
                    to: mailTo.trim(),
                    subject: mailSubject.trim(),
                    body: mailBody,
                  })
                }
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#7A1F33] px-3 py-2 text-xs font-semibold text-white hover:bg-[#932A41] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isId ? 'Kirim Email' : 'Send Email'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* CALENDAR TAB */}
      {subTab === 'calendar' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowNewEvent(true)}
              className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Jadwalkan Acara Baru' : 'New Calendar Event'}</span>
            </button>
          </div>
          <div className="rounded-sm border border-[#0E1525]/12 bg-white">
            {loading && events.length === 0 ? (
              <div className="space-y-2 p-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 animate-pulse rounded-sm bg-[#F1F2F4]" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <p className="py-12 text-center text-xs text-[#64748B]">
                {isId ? 'Belum ada jadwal mendatang di Google Calendar Anda.' : 'No upcoming events in your Google Calendar.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#0E1525]/10">
                {events.map((ev) => (
                  <li key={ev.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                    <div>
                      <p className="font-semibold text-[#0B1220]">{ev.summary || '(Untitled)'}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#64748B]">
                        {ev.start?.dateTime
                          ? new Date(ev.start.dateTime).toLocaleString(isId ? 'id-ID' : 'en-US')
                          : ev.start?.date}
                        {ev.location ? ` · ${ev.location}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {ev.htmlLink && (
                        <a
                          href={ev.htmlLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-sm border border-[#0E1525]/15 p-1.5 hover:bg-[#F5F6F8]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            type: 'deleteEvent',
                            eventId: ev.id,
                            summary: ev.summary || '(Untitled)',
                          })
                        }
                        className="rounded-sm border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* EXTENDED SUITE TABS (Slides, Tasks, Contacts, Forms, Meet, Chat, Classroom) */}
      {token &&
        subTab !== 'docs' &&
        subTab !== 'gmail' &&
        subTab !== 'calendar' && (
          <GoogleExtendedTabs
            tab={subTab}
            token={token}
            isId={isId}
            refreshSignal={refreshSignal}
            onExpired={handleExpired}
            onError={setApiError}
            onSuccess={setSuccessMsg}
            onRequestConfirm={(action) => setConfirmAction(action)}
          />
        )}

      {/* New Doc Modal */}
      {showNewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleCreateDoc} className="w-full max-w-md rounded-sm bg-white p-6 space-y-3 shadow-xl">
            <h2 className="font-display text-xl font-semibold">
              {isId ? 'Buat Google Docs Baru' : 'Create Google Doc'}
            </h2>
            <input
              required
              value={newDocTitle}
              onChange={(e) => setNewDocTitle(e.target.value)}
              placeholder={isId ? 'Judul dokumen (mis. Penawaran COMOVIA)' : 'Document title'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <textarea
              rows={4}
              value={newDocBody}
              onChange={(e) => setNewDocBody(e.target.value)}
              placeholder={isId ? 'Isi awal dokumen (opsional)…' : 'Initial text (optional)…'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowNewDoc(false)} className="rounded-sm border px-3 py-2 text-xs">
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button type="submit" className="rounded-sm bg-blue-700 px-4 py-2 text-xs font-semibold text-white">
                {isId ? 'Buat' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Calendar Event Modal */}
      {showNewEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleCreateEvent} className="w-full max-w-md rounded-sm bg-white p-6 space-y-3 shadow-xl">
            <h2 className="font-display text-xl font-semibold">
              {isId ? 'Jadwal Baru (Google Calendar)' : 'New Calendar Event'}
            </h2>
            <input
              required
              value={evSummary}
              onChange={(e) => setEvSummary(e.target.value)}
              placeholder={isId ? 'Judul (mis. Follow-up Buyer Rotterdam)' : 'Event title'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <input
              value={evLocation}
              onChange={(e) => setEvLocation(e.target.value)}
              placeholder={isId ? 'Lokasi / Link meeting (opsional)' : 'Location (optional)'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label>
                <span className="text-[11px] text-[#475569]">{isId ? 'Mulai' : 'Start'}</span>
                <input
                  required
                  type="datetime-local"
                  value={evStart}
                  onChange={(e) => setEvStart(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-2 py-1.5 text-xs"
                />
              </label>
              <label>
                <span className="text-[11px] text-[#475569]">{isId ? 'Selesai' : 'End'}</span>
                <input
                  required
                  type="datetime-local"
                  value={evEnd}
                  onChange={(e) => setEvEnd(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-2 py-1.5 text-xs"
                />
              </label>
            </div>
            <textarea
              rows={2}
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              placeholder={isId ? 'Catatan (opsional)' : 'Notes (optional)'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowNewEvent(false)} className="rounded-sm border px-3 py-2 text-xs">
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button type="submit" className="rounded-sm bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">
                {isId ? 'Simpan Jadwal' : 'Create Event'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mandatory Confirmation Modal */}
      {confirmAction && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-sm bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1F33]" />
              <div>
                <h2 className="font-display text-xl font-semibold text-[#0B1220]">
                  {confirmAction.type === 'sendEmail'
                    ? isId
                      ? 'Konfirmasi Kirim Email?'
                      : 'Confirm Send Email?'
                    : confirmAction.type === 'sendChatMessage'
                    ? isId
                      ? 'Konfirmasi Kirim Pesan Chat?'
                      : 'Confirm Send Chat Message?'
                    : confirmAction.type === 'deleteEvent'
                    ? isId
                      ? 'Hapus Acara dari Calendar?'
                      : 'Delete Calendar Event?'
                    : confirmAction.type === 'deleteTask'
                    ? isId
                      ? 'Hapus Tugas dari Google Tasks?'
                      : 'Delete Google Task?'
                    : confirmAction.type === 'deleteContact'
                    ? isId
                      ? 'Hapus Kontak dari Google Contacts?'
                      : 'Delete Google Contact?'
                    : isId
                    ? 'Konfirmasi Ubah Dokumen?'
                    : 'Confirm Document Update?'}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                  {confirmAction.type === 'sendEmail'
                    ? isId
                      ? `Kirim email berjudul "${confirmAction.subject}" ke ${confirmAction.to} menggunakan akun Gmail Anda?`
                      : `Send email "${confirmAction.subject}" to ${confirmAction.to} from your Gmail account?`
                    : confirmAction.type === 'sendChatMessage'
                    ? isId
                      ? `Kirim pesan ke ruang Chat "${confirmAction.spaceLabel}"?`
                      : `Send message to Chat space "${confirmAction.spaceLabel}"?`
                    : confirmAction.type === 'deleteEvent'
                    ? isId
                      ? `Hapus acara "${confirmAction.summary}" dari Google Calendar Anda?`
                      : `Delete "${confirmAction.summary}" from your Google Calendar?`
                    : confirmAction.type === 'deleteTask'
                    ? isId
                      ? `Hapus tugas "${confirmAction.title}" dari Google Tasks?`
                      : `Delete task "${confirmAction.title}" from Google Tasks?`
                    : confirmAction.type === 'deleteContact'
                    ? isId
                      ? `Hapus kontak "${confirmAction.displayName}" dari Google Contacts?`
                      : `Delete contact "${confirmAction.displayName}" from Google Contacts?`
                    : isId
                    ? `Tambahkan teks ke akhir dokumen "${confirmAction.title}"?`
                    : `Append text to the end of "${confirmAction.title}"?`}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#0E1525]/10 pt-4">
              <button
                type="button"
                disabled={executingConfirm}
                onClick={() => setConfirmAction(null)}
                className="rounded-sm border border-[#0E1525]/15 px-3.5 py-2 text-xs"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={executingConfirm}
                onClick={() => void handleExecuteConfirm()}
                className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold text-white ${
                  confirmAction.type === 'deleteEvent' ||
                  confirmAction.type === 'deleteTask' ||
                  confirmAction.type === 'deleteContact'
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-[#7A1F33] hover:bg-[#932A41]'
                }`}
              >
                {executingConfirm && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isId ? 'Ya, Lanjutkan' : 'Confirm'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
