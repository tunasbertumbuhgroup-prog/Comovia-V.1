import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  Loader2,
  MessageSquare,
  Plus,
  Presentation,
  Send,
  Square,
  Trash2,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { DriveApiError } from '../../services/googleDriveApi';
import {
  createGoogleContact,
  createGoogleForm,
  createGoogleTask,
  createMeetSpace,
  createPresentation,
  getFormResponseCount,
  listChatMessages,
  listChatSpaces,
  listClassroomCourses,
  listGoogleContacts,
  listTaskLists,
  listTasksInList,
  listUserForms,
  listUserSlides,
  toggleGoogleTaskStatus,
  type ChatMessageItem,
  type ChatSpaceItem,
  type ClassroomCourse,
  type FormSummary,
  type GoogleContactItem,
  type GoogleTaskItem,
  type GoogleTaskList,
  type MeetSpaceInfo,
  type SlideSummary,
} from '../../services/googleExtendedSuiteApi';

export type ExtendedSuiteTab =
  | 'slides'
  | 'tasks'
  | 'contacts'
  | 'forms'
  | 'meet'
  | 'chat'
  | 'classroom';

export type ExtendedConfirmAction =
  | { type: 'deleteTask'; tasklistId: string; taskId: string; title: string }
  | { type: 'deleteContact'; resourceName: string; displayName: string }
  | { type: 'sendChatMessage'; spaceName: string; spaceLabel: string; text: string };

interface Props {
  tab: ExtendedSuiteTab;
  token: string;
  isId: boolean;
  refreshSignal: number;
  onExpired: () => void;
  onError: (msg: string | null) => void;
  onSuccess: (msg: string | null) => void;
  onRequestConfirm: (action: ExtendedConfirmAction) => void;
}

const CHAT_CONSOLE_URL =
  'https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=gen-lang-client-0337822844';

export const GoogleExtendedTabs: React.FC<Props> = ({
  tab,
  token,
  isId,
  refreshSignal,
  onExpired,
  onError,
  onSuccess,
  onRequestConfirm,
}) => {
  const [loading, setLoading] = useState(false);

  // Slides
  const [slides, setSlides] = useState<SlideSummary[]>([]);
  const [newSlideTitle, setNewSlideTitle] = useState('');

  // Tasks
  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([]);
  const [activeTaskListId, setActiveTaskListId] = useState('');
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');

  // Contacts
  const [contacts, setContacts] = useState<GoogleContactItem[]>([]);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactOrg, setContactOrg] = useState('');

  // Forms
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [formCounts, setFormCounts] = useState<Record<string, number>>({});
  const [checkingFormId, setCheckingFormId] = useState<string | null>(null);
  const [newFormTitle, setNewFormTitle] = useState('');

  // Meet
  const [createdMeet, setCreatedMeet] = useState<MeetSpaceInfo | null>(null);
  const [creatingMeet, setCreatingMeet] = useState(false);

  // Chat
  const [chatSpaces, setChatSpaces] = useState<ChatSpaceItem[]>([]);
  const [activeSpace, setActiveSpace] = useState<ChatSpaceItem | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>([]);
  const [chatDraft, setChatDraft] = useState('');
  const [chatSetupNeeded, setChatSetupNeeded] = useState(false);

  // Classroom
  const [courses, setCourses] = useState<ClassroomCourse[]>([]);

  const handleErr = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof DriveApiError && err.status === 401) {
        onExpired();
        return;
      }
      if (tab === 'chat' && err instanceof DriveApiError && (err.status === 404 || err.status === 403)) {
        setChatSetupNeeded(true);
      }
      onError(err instanceof Error ? err.message : fallback);
    },
    [onExpired, onError, tab]
  );

  const loadTasksForList = useCallback(
    async (listId: string) => {
      if (!listId) return;
      setLoading(true);
      try {
        const items = await listTasksInList(token, listId);
        setTasks(items);
      } catch (err) {
        handleErr(err, isId ? 'Gagal memuat tugas.' : 'Failed to load tasks.');
      } finally {
        setLoading(false);
      }
    },
    [token, handleErr, isId]
  );

  const loadActive = useCallback(async () => {
    setLoading(true);
    onError(null);
    setChatSetupNeeded(false);
    try {
      if (tab === 'slides') {
        setSlides(await listUserSlides(token));
      } else if (tab === 'tasks') {
        const lists = await listTaskLists(token);
        setTaskLists(lists);
        const chosen = activeTaskListId && lists.some((l) => l.id === activeTaskListId)
          ? activeTaskListId
          : lists[0]?.id ?? '';
        setActiveTaskListId(chosen);
        if (chosen) {
          setTasks(await listTasksInList(token, chosen));
        } else {
          setTasks([]);
        }
      } else if (tab === 'contacts') {
        setContacts(await listGoogleContacts(token));
      } else if (tab === 'forms') {
        setForms(await listUserForms(token));
      } else if (tab === 'chat') {
        const spaces = await listChatSpaces(token);
        setChatSpaces(spaces);
        if (spaces.length > 0 && !activeSpace) {
          setActiveSpace(spaces[0]);
          setChatMessages(await listChatMessages(token, spaces[0].name));
        } else if (activeSpace) {
          setChatMessages(await listChatMessages(token, activeSpace.name));
        }
      } else if (tab === 'classroom') {
        setCourses(await listClassroomCourses(token));
      }
    } catch (err) {
      handleErr(err, isId ? 'Gagal memuat data Google Workspace.' : 'Failed to load Google Workspace data.');
    } finally {
      setLoading(false);
    }
  }, [tab, token, refreshSignal, activeTaskListId, activeSpace, onError, handleErr, isId]);

  useEffect(() => {
    if (tab !== 'meet') {
      void loadActive();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, token, refreshSignal]);

  // --- Slides handlers ---
  const handleCreateSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlideTitle.trim()) return;
    setLoading(true);
    onError(null);
    try {
      const created = await createPresentation(token, newSlideTitle.trim());
      setNewSlideTitle('');
      onSuccess(
        isId
          ? `Presentasi "${created.title}" berhasil dibuat di Google Slides.`
          : `Presentation "${created.title}" created in Google Slides.`
      );
      setSlides(await listUserSlides(token));
    } catch (err) {
      handleErr(err, 'Failed to create presentation.');
    } finally {
      setLoading(false);
    }
  };

  // --- Tasks handlers ---
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTaskListId || !newTaskTitle.trim()) return;
    setLoading(true);
    onError(null);
    try {
      await createGoogleTask(token, activeTaskListId, newTaskTitle.trim(), newTaskNotes);
      setNewTaskTitle('');
      setNewTaskNotes('');
      onSuccess(isId ? 'Tugas baru ditambahkan ke Google Tasks.' : 'Task added to Google Tasks.');
      await loadTasksForList(activeTaskListId);
    } catch (err) {
      handleErr(err, 'Failed to create task.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (task: GoogleTaskItem) => {
    if (!activeTaskListId) return;
    setLoading(true);
    try {
      await toggleGoogleTaskStatus(token, activeTaskListId, task);
      await loadTasksForList(activeTaskListId);
    } catch (err) {
      handleErr(err, 'Failed to update task.');
    } finally {
      setLoading(false);
    }
  };

  // --- Contacts handlers ---
  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim()) return;
    setLoading(true);
    onError(null);
    try {
      await createGoogleContact(token, {
        name: contactName.trim(),
        email: contactEmail.trim(),
        phone: contactPhone.trim(),
        organization: contactOrg.trim(),
      });
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactOrg('');
      onSuccess(isId ? 'Kontak disimpan ke Google Contacts.' : 'Contact saved to Google Contacts.');
      setContacts(await listGoogleContacts(token));
    } catch (err) {
      handleErr(err, 'Failed to create contact.');
    } finally {
      setLoading(false);
    }
  };

  // --- Forms handlers ---
  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormTitle.trim()) return;
    setLoading(true);
    onError(null);
    try {
      const form = await createGoogleForm(token, newFormTitle.trim());
      setNewFormTitle('');
      onSuccess(
        isId
          ? `Formulir "${form.title}" berhasil dibuat di Google Forms.`
          : `Form "${form.title}" created in Google Forms.`
      );
      setForms(await listUserForms(token));
    } catch (err) {
      handleErr(err, 'Failed to create form.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckFormResponses = async (formId: string) => {
    setCheckingFormId(formId);
    onError(null);
    try {
      const count = await getFormResponseCount(token, formId);
      setFormCounts((prev) => ({ ...prev, [formId]: count }));
    } catch (err) {
      handleErr(err, 'Failed to fetch form responses.');
    } finally {
      setCheckingFormId(null);
    }
  };

  // --- Meet handler ---
  const handleCreateMeet = async () => {
    setCreatingMeet(true);
    onError(null);
    try {
      const space = await createMeetSpace(token);
      setCreatedMeet(space);
      onSuccess(isId ? 'Ruang Google Meet siap digunakan.' : 'Google Meet room created.');
    } catch (err) {
      handleErr(err, 'Failed to create Google Meet room.');
    } finally {
      setCreatingMeet(false);
    }
  };

  // --- Chat space select ---
  const handleSelectSpace = async (space: ChatSpaceItem) => {
    setActiveSpace(space);
    setLoading(true);
    onError(null);
    try {
      setChatMessages(await listChatMessages(token, space.name));
    } catch (err) {
      handleErr(err, 'Failed to read Chat messages.');
    } finally {
      setLoading(false);
    }
  };

  // =========================================================================
  // RENDER TABS
  // =========================================================================

  if (tab === 'slides') {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2 text-[#0B1220]">
            <Presentation className="h-4 w-4 text-amber-600" />
            <h2 className="font-display text-lg font-semibold">
              {isId ? 'Buat Presentasi Baru' : 'New Presentation'}
            </h2>
          </div>
          <form onSubmit={handleCreateSlide} className="space-y-3">
            <input
              required
              value={newSlideTitle}
              onChange={(e) => setNewSlideTitle(e.target.value)}
              placeholder={isId ? 'Mis. Pitch Deck Kopi Muria 2026' : 'e.g. Q2 Buyer Pitch Deck'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !newSlideTitle.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Buat di Google Slides' : 'Create Slide Deck'}</span>
            </button>
          </form>
        </aside>

        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-8">
          <h2 className="mb-3 font-display text-xl font-semibold text-[#0B1220]">
            {isId ? 'Daftar Presentasi Google Slides' : 'Your Google Slides Decks'}
          </h2>
          {loading && slides.length === 0 ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-sm bg-[#F1F2F4]" />
              ))}
            </div>
          ) : slides.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#64748B]">
              {isId ? 'Belum ada file Google Slides di akun Anda.' : 'No Google Slides decks found.'}
            </p>
          ) : (
            <ul className="divide-y divide-[#0E1525]/10">
              {slides.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0B1220]">{s.name}</p>
                    {s.modifiedTime && (
                      <p className="font-mono text-[10px] text-[#64748B]">
                        {new Date(s.modifiedTime).toLocaleDateString(isId ? 'id-ID' : 'en-US')}
                      </p>
                    )}
                  </div>
                  <a
                    href={s.webViewLink || `https://docs.google.com/presentation/d/${s.id}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5 text-[11px] font-medium hover:bg-[#F5F6F8]"
                  >
                    <span>{isId ? 'Buka' : 'Open'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  if (tab === 'tasks') {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-4 space-y-4">
          <div>
            <label className="block text-[11px] font-medium text-[#475569]">
              {isId ? 'Daftar Tugas' : 'Task List'}
            </label>
            <select
              value={activeTaskListId}
              onChange={(e) => {
                const id = e.target.value;
                setActiveTaskListId(id);
                void loadTasksForList(id);
              }}
              className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs"
            >
              {taskLists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>
          <form onSubmit={handleCreateTask} className="space-y-2 border-t border-[#0E1525]/10 pt-4">
            <h2 className="text-xs font-semibold text-[#0B1220]">
              {isId ? 'Tambah Tugas Tindak Lanjut' : 'Add Follow-up Task'}
            </h2>
            <input
              required
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={isId ? 'Mis. Kirim COA ke buyer Jepang' : 'e.g. Send COA to buyer'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={newTaskNotes}
              onChange={(e) => setNewTaskNotes(e.target.value)}
              placeholder={isId ? 'Catatan tambahan (opsional)' : 'Optional notes'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !activeTaskListId || !newTaskTitle.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Simpan Tugas' : 'Add Task'}</span>
            </button>
          </form>
        </aside>

        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-8">
          <h2 className="mb-3 font-display text-xl font-semibold text-[#0B1220]">Google Tasks</h2>
          {loading && tasks.length === 0 ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-sm bg-[#F1F2F4]" />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#64748B]">
              {isId ? 'Daftar ini belum memiliki tugas.' : 'No tasks in this list yet.'}
            </p>
          ) : (
            <ul className="divide-y divide-[#0E1525]/10">
              {tasks.map((task) => {
                const done = task.status === 'completed';
                return (
                  <li key={task.id} className="flex items-start justify-between gap-3 py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => void handleToggleTask(task)}
                      className="flex flex-1 items-start gap-2.5 text-left"
                    >
                      {done ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                      )}
                      <div>
                        <p className={`font-medium ${done ? 'line-through text-[#64748B]' : 'text-[#0B1220]'}`}>
                          {task.title}
                        </p>
                        {task.notes && <p className="mt-0.5 text-[11px] text-[#475569]">{task.notes}</p>}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestConfirm({
                          type: 'deleteTask',
                          tasklistId: activeTaskListId,
                          taskId: task.id,
                          title: task.title,
                        })
                      }
                      className="rounded-sm border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                      title={isId ? 'Hapus tugas' : 'Delete task'}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    );
  }

  if (tab === 'contacts') {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2 text-[#0B1220]">
            <UserPlus className="h-4 w-4 text-sky-700" />
            <h2 className="font-display text-lg font-semibold">
              {isId ? 'Simpan Kontak Google' : 'Save Google Contact'}
            </h2>
          </div>
          <form onSubmit={handleCreateContact} className="space-y-2.5">
            <input
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={isId ? 'Nama lengkap *' : 'Full name *'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <input
              value={contactOrg}
              onChange={(e) => setContactOrg(e.target.value)}
              placeholder={isId ? 'Perusahaan / Supplier' : 'Company / Organization'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="email@company.com"
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <input
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+62 812..."
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !contactName.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-sky-700 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Tambah ke Google Contacts' : 'Add Contact'}</span>
            </button>
          </form>
        </aside>

        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-8">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-sky-700" />
            <h2 className="font-display text-xl font-semibold text-[#0B1220]">Google Contacts</h2>
          </div>
          {loading && contacts.length === 0 ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-sm bg-[#F1F2F4]" />
              ))}
            </div>
          ) : contacts.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#64748B]">
              {isId ? 'Belum ada kontak tersimpan di Google Contacts Anda.' : 'No Google Contacts found.'}
            </p>
          ) : (
            <ul className="divide-y divide-[#0E1525]/10">
              {contacts.map((c) => (
                <li key={c.resourceName} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#0B1220]">
                      {c.displayName}
                      {c.organization && (
                        <span className="ml-2 font-normal text-[#64748B]">· {c.organization}</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#475569]">
                      {[c.email, c.phone].filter(Boolean).join(' · ') || '—'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestConfirm({
                        type: 'deleteContact',
                        resourceName: c.resourceName,
                        displayName: c.displayName,
                      })
                    }
                    className="rounded-sm border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                    title={isId ? 'Hapus kontak' : 'Delete contact'}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  if (tab === 'forms') {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2 text-[#0B1220]">
            <ClipboardList className="h-4 w-4 text-purple-700" />
            <h2 className="font-display text-lg font-semibold">
              {isId ? 'Buat Formulir Baru' : 'New Google Form'}
            </h2>
          </div>
          <form onSubmit={handleCreateForm} className="space-y-3">
            <input
              required
              value={newFormTitle}
              onChange={(e) => setNewFormTitle(e.target.value)}
              placeholder={isId ? 'Mis. Survei Buyer Komoditas 2026' : 'e.g. Supplier Intake Form'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !newFormTitle.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-purple-700 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-800 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Buat Google Form' : 'Create Form'}</span>
            </button>
          </form>
        </aside>

        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-8">
          <h2 className="mb-3 font-display text-xl font-semibold text-[#0B1220]">Google Forms</h2>
          {loading && forms.length === 0 ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-sm bg-[#F1F2F4]" />
              ))}
            </div>
          ) : forms.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#64748B]">
              {isId ? 'Belum ada Google Forms di akun Anda.' : 'No Google Forms found.'}
            </p>
          ) : (
            <ul className="divide-y divide-[#0E1525]/10">
              {forms.map((f) => (
                <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0B1220]">{f.name}</p>
                    {formCounts[f.id] !== undefined && (
                      <p className="mt-0.5 font-mono text-[11px] text-purple-800">
                        {formCounts[f.id]} {isId ? 'respons masuk' : 'responses'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={checkingFormId === f.id}
                      onClick={() => void handleCheckFormResponses(f.id)}
                      className="rounded-sm border border-purple-200 bg-purple-50 px-2.5 py-1.5 text-[11px] font-medium text-purple-900 hover:bg-purple-100 disabled:opacity-50"
                    >
                      {checkingFormId === f.id ? '…' : isId ? 'Cek Respons' : 'Responses'}
                    </button>
                    <a
                      href={f.webViewLink || `https://docs.google.com/forms/d/${encodeURIComponent(f.id)}/edit`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5 text-[11px] font-medium hover:bg-[#F5F6F8]"
                    >
                      <span>{isId ? 'Buka' : 'Open'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  if (tab === 'meet') {
    return (
      <section className="mx-auto max-w-2xl rounded-sm border border-[#0E1525]/12 bg-white p-8 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm bg-emerald-50 text-emerald-700">
          <Video className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1220]">Google Meet</h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#475569]">
            {isId
              ? 'Buat ruang video meeting instan untuk negosiasi harga, inspeksi QC virtual, atau koordinasi tim dengan buyer & supplier.'
              : 'Create an instant video meeting room for buyer negotiations, remote QC checks, or supplier calls.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCreateMeet()}
          disabled={creatingMeet}
          className="inline-flex items-center gap-2 rounded-sm bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {creatingMeet ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
          <span>{isId ? 'Buat Ruang Meet Baru' : 'Create Meet Room'}</span>
        </button>

        {createdMeet && (
          <div className="mx-auto max-w-md rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-left text-xs space-y-2">
            <p className="font-semibold text-emerald-950">
              {isId ? 'Ruang Meet Siap!' : 'Meet Room Ready!'}
            </p>
            {createdMeet.meetingCode && (
              <p className="font-mono text-[11px] text-emerald-900">
                Code: <span className="font-semibold">{createdMeet.meetingCode}</span>
              </p>
            )}
            {createdMeet.meetingUri && (
              <a
                href={createdMeet.meetingUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <span>{isId ? 'Gabung Google Meet' : 'Join Google Meet'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </section>
    );
  }

  if (tab === 'chat') {
    return (
      <div className="space-y-4">
        <div
          className={`rounded-sm border px-4 py-3 text-xs leading-relaxed ${
            chatSetupNeeded
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-[#0E1525]/12 bg-[#FAF9F6] text-[#475569]'
          }`}
        >
          <p>
            {isId
              ? 'Catatan Google Chat: Fitur ini membutuhkan akun Google Workspace (Bisnis/Enterprise) dan satu kali konfigurasi aplikasi Chat di Google Cloud Console.'
              : 'Google Chat requirement: Requires a Business/Enterprise Google Workspace account and one-time Chat app setup in Google Cloud Console.'}{' '}
            <a
              href={CHAT_CONSOLE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline"
            >
              <span>{isId ? 'Buka Pengaturan Chat' : 'Open Chat Setup'}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-4 lg:col-span-4 space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#0B1220]">
              {isId ? 'Ruang Chat' : 'Chat Spaces'}
            </h2>
            {loading && chatSpaces.length === 0 ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-10 animate-pulse rounded-sm bg-[#F1F2F4]" />
                ))}
              </div>
            ) : chatSpaces.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#64748B]">
                {isId ? 'Belum ada ruang Chat yang tersedia.' : 'No Chat spaces available.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#0E1525]/10">
                {chatSpaces.map((sp) => (
                  <li key={sp.name}>
                    <button
                      type="button"
                      onClick={() => void handleSelectSpace(sp)}
                      className={`w-full px-2 py-2.5 text-left text-xs hover:bg-[#FAF9F6] ${
                        activeSpace?.name === sp.name ? 'bg-emerald-50 font-semibold text-emerald-950' : ''
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <MessageSquare className="h-3.5 w-3.5 text-emerald-700" />
                        <span>{sp.displayName || sp.name}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 lg:col-span-8 space-y-4">
            {!activeSpace ? (
              <p className="py-12 text-center text-xs text-[#64748B]">
                {isId ? 'Pilih ruang Chat untuk membaca & mengirim pesan.' : 'Select a Chat space to view messages.'}
              </p>
            ) : (
              <>
                <h3 className="border-b border-[#0E1525]/10 pb-2 font-display text-xl font-semibold text-[#0B1220]">
                  {activeSpace.displayName || activeSpace.name}
                </h3>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {chatMessages.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">
                      {isId ? 'Belum ada pesan di ruang ini.' : 'No messages in this space.'}
                    </p>
                  ) : (
                    chatMessages.map((msg) => (
                      <div key={msg.name} className="rounded-sm bg-[#F8F8F6] px-3 py-2 text-xs">
                        <p className="text-[#0B1220]">{msg.text || '(No text)'}</p>
                        {msg.createTime && (
                          <p className="mt-1 font-mono text-[10px] text-[#64748B]">
                            {new Date(msg.createTime).toLocaleString(isId ? 'id-ID' : 'en-US')}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
                <div className="flex gap-2 border-t border-[#0E1525]/10 pt-3">
                  <input
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder={isId ? 'Tulis pesan untuk ruang ini…' : 'Write a message…'}
                    className="flex-1 rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={!chatDraft.trim()}
                    onClick={() => {
                      onRequestConfirm({
                        type: 'sendChatMessage',
                        spaceName: activeSpace.name,
                        spaceLabel: activeSpace.displayName || activeSpace.name,
                        text: chatDraft.trim(),
                      });
                      setChatDraft('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isId ? 'Kirim' : 'Send'}</span>
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    );
  }

  // CLASSROOM
  return (
    <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
      <div className="mb-3 flex items-center gap-2">
        <GraduationCap className="h-5 w-5 text-emerald-700" />
        <h2 className="font-display text-xl font-semibold text-[#0B1220]">Google Classroom</h2>
      </div>
      {loading && courses.length === 0 ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-sm bg-[#F1F2F4]" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <p className="py-12 text-center text-xs text-[#64748B]">
          {isId ? 'Belum ada kelas Google Classroom di akun Anda.' : 'No Google Classroom courses found.'}
        </p>
      ) : (
        <ul className="divide-y divide-[#0E1525]/10">
          {courses.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 py-3 text-xs">
              <div>
                <p className="font-semibold text-[#0B1220]">{c.name}</p>
                {c.section && <p className="text-[11px] text-[#64748B]">{c.section}</p>}
              </div>
              {c.alternateLink && (
                <a
                  href={c.alternateLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5 text-[11px] font-medium hover:bg-[#F5F6F8]"
                >
                  <span>{isId ? 'Buka Kelas' : 'Open Course'}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
