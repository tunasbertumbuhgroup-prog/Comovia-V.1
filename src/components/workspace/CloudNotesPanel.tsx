import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Check, Cloud, Loader2, LogOut, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import {
  auth,
  db,
  FIREBASE_CONSTRAINTS,
  handleFirestoreError,
  OperationType,
  type NoteCategory,
} from '../../lib/firebase';
import { driveLogout, googleDriveSignIn } from '../../services/googleDriveAuth';
import { useLanguage } from '../../i18n/LanguageContext';

interface CloudNote {
  id: string;
  ownerId: string;
  title: string;
  content: string;
  category: NoteCategory;
  updatedMillis?: number;
}

export const CloudNotesPanel: React.FC = () => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [notes, setNotes] = useState<CloudNote[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NoteCategory>('general');

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  const loadNotes = useCallback(
    async (uid: string) => {
      setLoading(true);
      setErrorMsg(null);
      const path = `users/${uid}/notes`;
      try {
        let snap;
        try {
          const qWithOrder = query(
            collection(db, path),
            where('ownerId', '==', uid),
            orderBy('updatedAt', 'desc'),
            limit(30)
          );
          snap = await getDocs(qWithOrder);
        } catch (orderErr) {
          const msg = orderErr instanceof Error ? orderErr.message : String(orderErr);
          if (msg.includes('requires an index') || msg.includes('FAILED_PRECONDITION')) {
            const qFallback = query(
              collection(db, path),
              where('ownerId', '==', uid),
              limit(50)
            );
            snap = await getDocs(qFallback);
          } else {
            throw orderErr;
          }
        }

        const mapped: CloudNote[] = snap.docs.map((d) => {
          const data = d.data();
          const updatedMillis =
            typeof data.updatedAt?.toMillis === 'function'
              ? data.updatedAt.toMillis()
              : typeof data.createdAt?.toMillis === 'function'
              ? data.createdAt.toMillis()
              : 0;
          return {
            id: d.id,
            ownerId: String(data.ownerId ?? uid),
            title: String(data.title ?? ''),
            content: String(data.content ?? ''),
            category: (FIREBASE_CONSTRAINTS.noteCategories.includes(data.category)
              ? data.category
              : 'general') as NoteCategory,
            updatedMillis,
          };
        });

        mapped.sort((a, b) => (b.updatedMillis || 0) - (a.updatedMillis || 0));
        setNotes(mapped);
      } catch (err) {
        setErrorMsg(
          isId
            ? 'Gagal memuat catatan cloud. Pastikan email terverifikasi dan coba lagi.'
            : 'Failed to load cloud notes. Verify your email and retry.'
        );
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch {
          // logged structurally by handleFirestoreError
        }
      } finally {
        setLoading(false);
      }
    },
    [isId]
  );

  useEffect(() => {
    if (!authReady || !user) {
      setNotes([]);
      setEditingNoteId(null);
      return;
    }
    void loadNotes(user.uid);
  }, [authReady, user, loadNotes]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setErrorMsg(null);
    try {
      const { user: signedInUser } = await googleDriveSignIn();
      if (signedInUser.email) {
        const profilePath = `users/${signedInUser.uid}/private/profile`;
        try {
          await setDoc(
            doc(db, profilePath),
            {
              uid: signedInUser.uid,
              email: signedInUser.email.slice(0, FIREBASE_CONSTRAINTS.emailMaxLength),
              displayName: (signedInUser.displayName || signedInUser.email).slice(
                0,
                FIREBASE_CONSTRAINTS.displayNameMaxLength
              ),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (profileErr) {
          try {
            handleFirestoreError(profileErr, OperationType.WRITE, profilePath);
          } catch {
            // logged structurally
          }
        }
      }
    } catch {
      setErrorMsg(
        isId ? 'Login Google dibatalkan atau pop-up diblokir.' : 'Google sign-in cancelled or blocked.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const startEdit = (note: CloudNote) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setErrorMsg(null);
  };

  const cancelEdit = () => {
    setEditingNoteId(null);
    setTitle('');
    setContent('');
    setCategory('general');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleanTitle = title.trim().slice(0, FIREBASE_CONSTRAINTS.noteTitleMaxLength);
    const cleanContent = content.trim().slice(0, FIREBASE_CONSTRAINTS.noteContentMaxLength);
    if (!cleanTitle || !cleanContent) return;

    setSaving(true);
    setErrorMsg(null);

    if (editingNoteId) {
      const path = `users/${user.uid}/notes/${editingNoteId}`;
      try {
        await updateDoc(doc(db, path), {
          title: cleanTitle,
          content: cleanContent,
          category,
          updatedAt: serverTimestamp(),
        });
        cancelEdit();
        await loadNotes(user.uid);
      } catch (err) {
        setErrorMsg(isId ? 'Gagal memperbarui catatan di cloud.' : 'Failed to update cloud note.');
        try {
          handleFirestoreError(err, OperationType.UPDATE, path);
        } catch {
          // logged structurally
        }
      } finally {
        setSaving(false);
      }
    } else {
      const path = `users/${user.uid}/notes`;
      try {
        await addDoc(collection(db, path), {
          ownerId: user.uid,
          title: cleanTitle,
          content: cleanContent,
          category,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setTitle('');
        setContent('');
        await loadNotes(user.uid);
      } catch (err) {
        setErrorMsg(isId ? 'Gagal menyimpan catatan ke cloud.' : 'Failed to save cloud note.');
        try {
          handleFirestoreError(err, OperationType.CREATE, path);
        } catch {
          // logged structurally
        }
      } finally {
        setSaving(false);
      }
    }
  };

  const handleDelete = async (noteId: string) => {
    if (!user) return;
    if (editingNoteId === noteId) {
      cancelEdit();
    }
    const path = `users/${user.uid}/notes/${noteId}`;
    setErrorMsg(null);
    try {
      await deleteDoc(doc(db, path));
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (err) {
      setErrorMsg(isId ? 'Gagal menghapus catatan cloud.' : 'Failed to delete cloud note.');
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        // logged structurally
      }
    }
  };

  return (
    <section className="rounded-sm border border-[#0E1525]/12 bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0E1525]/10 pb-4">
        <div className="flex items-center gap-2.5">
          <Cloud className="h-5 w-5 text-[#7A1F33]" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
              {isId ? 'Catatan Cloud Privat (Firestore)' : 'Private Cloud Notes (Firestore)'}
            </h2>
            <p className="text-xs text-[#475569]">
              {isId
                ? 'Tersimpan aman per akun Google Anda di Firebase Firestore untuk catatan buyer, supplier, atau pengiriman.'
                : 'Stored securely per Google account in Firebase Firestore for buyer, supplier, or shipment notes.'}
            </p>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadNotes(user.uid)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/15 px-3 py-1.5 text-xs font-medium hover:bg-[#F5F6F8]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isId ? 'Muat Ulang' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={() => void driveLogout()}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#7A1F33]/30 px-3 py-1.5 text-xs font-medium text-[#7A1F33] hover:bg-[#7A1F33]/5"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isId ? 'Keluar' : 'Sign Out'}</span>
            </button>
          </div>
        )}
      </div>

      {!authReady ? (
        <div className="flex items-center gap-2 py-6 text-xs text-[#475569]">
          <Loader2 className="h-4 w-4 animate-spin text-[#7A1F33]" />
          <span>{isId ? 'Memeriksa sesi Firebase…' : 'Checking Firebase session…'}</span>
        </div>
      ) : !user ? (
        <div className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-6 text-center space-y-3">
          <p className="text-xs text-[#475569]">
            {isId
              ? 'Masuk dengan akun Google untuk menyinkronkan catatan kerja lintas perangkat.'
              : 'Sign in with Google to sync private trade notes across devices.'}
          </p>
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleSignIn()}
            className="inline-flex items-center gap-2 rounded-sm bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"
          >
            {signingIn && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isId ? 'Masuk dengan Google' : 'Sign in with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="space-y-3 lg:col-span-5">
            {editingNoteId && (
              <div className="flex items-center justify-between rounded-sm bg-[#7A1F33]/5 border border-[#7A1F33]/20 px-3 py-1.5 text-xs text-[#7A1F33]">
                <span className="font-semibold">{isId ? 'Mengedit Catatan' : 'Editing Note'}</span>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5A5A60] hover:text-[#1C1C1E]"
                >
                  <X className="h-3 w-3" />
                  <span>{isId ? 'Batal' : 'Cancel'}</span>
                </button>
              </div>
            )}
            <input
              required
              maxLength={FIREBASE_CONSTRAINTS.noteTitleMaxLength}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isId ? 'Judul catatan (mis. Target harga buyer Jepang)' : 'Note title'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as NoteCategory)}
              className="w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs"
            >
              <option value="general">{isId ? 'Umum' : 'General'}</option>
              <option value="buyer">Buyer</option>
              <option value="supplier">Supplier</option>
              <option value="shipment">{isId ? 'Pengiriman' : 'Shipment'}</option>
            </select>
            <textarea
              required
              rows={3}
              maxLength={FIREBASE_CONSTRAINTS.noteContentMaxLength}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={isId ? 'Tulis catatan penting di sini…' : 'Write note content…'}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving || !title.trim() || !content.trim()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#932A41] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : editingNoteId ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>
                  {editingNoteId
                    ? isId
                      ? 'Perbarui Catatan'
                      : 'Update Note'
                    : isId
                    ? 'Simpan ke Cloud'
                    : 'Save to Cloud'}
                </span>
              </button>
              {editingNoteId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-sm border border-[#0E1525]/20 px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F5F6F8]"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2 lg:col-span-7">
            {errorMsg && (
              <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
                {errorMsg}
              </div>
            )}
            {loading && notes.length === 0 ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-14 animate-pulse rounded-sm bg-[#F1F2F4]" />
                ))}
              </div>
            ) : notes.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#64748B]">
                {isId ? 'Belum ada catatan tersimpan di cloud.' : 'No cloud notes saved yet.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#0E1525]/10 rounded-sm border border-[#0E1525]/10">
                {notes.map((n) => (
                  <li key={n.id} className="flex items-start justify-between gap-3 p-3.5 text-xs">
                    <div className="min-w-0 space-y-1">
                      <p className="font-semibold text-[#0B1220]">
                        {n.title}{' '}
                        <span className="ml-1.5 font-mono text-[10px] uppercase text-[#7A1F33]">
                          {n.category}
                        </span>
                      </p>
                      <p className="whitespace-pre-wrap text-[11px] text-[#475569]">{n.content}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(n)}
                        className="rounded-sm border border-[#0E1525]/15 p-1.5 text-[#0E1525] hover:bg-[#F5F6F8]"
                        title={isId ? 'Edit catatan' : 'Edit note'}
                        aria-label={isId ? 'Edit catatan' : 'Edit note'}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(n.id)}
                        className="rounded-sm border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                        title={isId ? 'Hapus catatan' : 'Delete note'}
                        aria-label={isId ? 'Hapus catatan' : 'Delete note'}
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
    </section>
  );
};

