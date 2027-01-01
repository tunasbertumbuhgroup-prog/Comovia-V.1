import React, { useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  ExternalLink,
  FileCheck2,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  Unlock,
  Check,
  X,
} from 'lucide-react';
import type { DocumentCategoryGroup, PartnerDocumentRecord } from '../../types/partnerHub';
import { V4_DOCUMENT_TAXONOMY } from '../../utils/governanceRbac';
import {
  canPartnerEditOrReplaceDocument,
  isAgreementDocument,
  validateSafeMediaUrl,
} from '../../utils/partnerHub/documentAccess';

interface DocumentIntelligenceCenterViewProps {
  partnerDocuments?: PartnerDocumentRecord[];
  onCreateDocument?: (payload: {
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
  }) => void;
  onUpdateDocument?: (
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
  ) => void;
  onDeleteDocument?: (docId: string) => void;
}

export const DocumentIntelligenceCenterView: React.FC<DocumentIntelligenceCenterViewProps> = ({
  partnerDocuments = [],
  onCreateDocument,
  onUpdateDocument,
  onDeleteDocument,
}) => {
  const [classificationFilter, setClassificationFilter] = useState<
    'all' | 'Internal' | 'Confidential' | 'Restricted'
  >('all');
  const [query, setQuery] = useState('');
  const [docQuery, setDocQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add form state
  const [newOrgId, setNewOrgId] = useState('ORG-SEED-01');
  const [newCategory, setNewCategory] = useState<DocumentCategoryGroup>('agreement');
  const [newType, setNewType] = useState('mou_cooperation');
  const [newFileName, setNewFileName] = useState('');
  const [newDocNumber, setNewDocNumber] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newVisible, setNewVisible] = useState(true);
  const [newLocked, setNewLocked] = useState(true);
  const [newIsAgreement, setNewIsAgreement] = useState(true);

  // Edit row draft state
  const [editDraft, setEditDraft] = useState<{
    fileName: string;
    documentNumber: string;
    documentUrl: string;
    notes: string;
    isAgreementOrCooperation: boolean;
  }>({
    fileName: '',
    documentNumber: '',
    documentUrl: '',
    notes: '',
    isAgreementOrCooperation: false,
  });

  const filteredDocs = useMemo(() => {
    const q = docQuery.trim().toLowerCase();
    if (!q) return partnerDocuments;
    return partnerDocuments.filter(
      (d) =>
        d.fileName.toLowerCase().includes(q) ||
        d.documentType.toLowerCase().includes(q) ||
        d.organizationId.toLowerCase().includes(q) ||
        (d.documentNumber || '').toLowerCase().includes(q)
    );
  }, [partnerDocuments, docQuery]);

  const filteredTaxonomy = useMemo(() => {
    const q = query.trim().toLowerCase();
    return V4_DOCUMENT_TAXONOMY.filter((t) => {
      if (classificationFilter !== 'all' && t.defaultClassification !== classificationFilter) {
        return false;
      }
      if (!q) return true;
      return t.label.toLowerCase().includes(q) || t.examples.toLowerCase().includes(q);
    });
  }, [classificationFilter, query]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) {
      setFeedback({ type: 'err', text: 'Nama berkas wajib diisi.' });
      return;
    }
    if (newUrl.trim() && !validateSafeMediaUrl(newUrl)) {
      setFeedback({
        type: 'err',
        text: 'URL tidak valid. Gunakan https://, http://, atau jalur /assets/ yang aman.',
      });
      return;
    }
    onCreateDocument?.({
      organizationId: newOrgId.trim() || 'ORG-SEED-01',
      categoryGroup: newCategory,
      documentType: newType.trim() || 'cooperation_doc',
      fileName: newFileName.trim(),
      documentNumber: newDocNumber.trim() || undefined,
      documentUrl: newUrl.trim() || undefined,
      notes: newNotes.trim() || undefined,
      visibleToPartner: newVisible,
      lockedByInternal: newLocked,
      isAgreementOrCooperation: newIsAgreement || newCategory === 'agreement',
    });
    setNewFileName('');
    setNewDocNumber('');
    setNewUrl('');
    setNewNotes('');
    setShowAddForm(false);
    setFeedback({ type: 'ok', text: 'Dokumen administrasi berhasil ditambahkan.' });
  };

  const startEdit = (doc: PartnerDocumentRecord) => {
    setEditingId(doc.id);
    setEditDraft({
      fileName: doc.fileName,
      documentNumber: doc.documentNumber || '',
      documentUrl: doc.documentUrl || '',
      notes: doc.notes || doc.reviewerNote || '',
      isAgreementOrCooperation: isAgreementDocument(doc),
    });
  };

  const saveEdit = (docId: string) => {
    if (!editDraft.fileName.trim()) {
      setFeedback({ type: 'err', text: 'Nama berkas tidak boleh kosong.' });
      return;
    }
    if (editDraft.documentUrl.trim() && !validateSafeMediaUrl(editDraft.documentUrl)) {
      setFeedback({
        type: 'err',
        text: 'URL dokumen tidak aman atau tidak valid.',
      });
      return;
    }
    onUpdateDocument?.(docId, {
      fileName: editDraft.fileName.trim(),
      documentNumber: editDraft.documentNumber.trim() || undefined,
      documentUrl: editDraft.documentUrl.trim() || undefined,
      notes: editDraft.notes.trim() || undefined,
      reviewerNote: editDraft.notes.trim() || undefined,
      isAgreementOrCooperation: editDraft.isAgreementOrCooperation,
    });
    setEditingId(null);
    setFeedback({ type: 'ok', text: 'Perubahan dokumen tersimpan.' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
            08. Administration &amp; Document Intelligence Center
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            Kelola Dokumen Kerjasama, Lock/Unlock &amp; Visibilitas Mitra
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Internal dapat menampilkan, mengedit, menghapus, mengunci (lock/unlock), serta mengatur
            dokumen mana yang terlihat oleh mitra. Dokumen hasil kesepakatan/terkunci bersifat
            read-only di Partner Hub.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
            <FileCheck2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            {partnerDocuments.length} Dokumen
          </span>
          {onCreateDocument && (
            <button
              type="button"
              data-testid="add-internal-doc-btn"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Dokumen</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-sm border px-4 py-2 text-xs ${
            feedback.type === 'ok'
              ? 'border-emerald-300/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-300/60 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Tutup pesan">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {showAddForm && onCreateDocument && (
        <form
          onSubmit={handleAddSubmit}
          className="grid grid-cols-1 gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs sm:grid-cols-3"
        >
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Nama Berkas *</label>
            <input
              required
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="MoU_Kerjasama_COMOVIA_2027.pdf"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">ID Organisasi Mitra</label>
            <input
              value={newOrgId}
              onChange={(e) => setNewOrgId(e.target.value)}
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Nomor Dokumen</label>
            <input
              value={newDocNumber}
              onChange={(e) => setNewDocNumber(e.target.value)}
              placeholder="PKS/TBG/2027/001"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Kategori</label>
            <select
              value={newCategory}
              onChange={(e) => {
                const v = e.target.value as DocumentCategoryGroup;
                setNewCategory(v);
                if (v === 'agreement') setNewIsAgreement(true);
              }}
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
            >
              <option value="agreement">Perjanjian / Kerjasama (MoU, PKS, NDA)</option>
              <option value="legal_entity">Legalitas Usaha</option>
              <option value="certificate">Sertifikat / COA</option>
              <option value="transaction_record">Invoice / Transaksi</option>
              <option value="supporting_evidence">Dokumen Pendukung</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Tipe Dokumen</label>
            <input
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">URL Dokumen (https:// atau /assets/)</label>
            <input
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)]"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block font-medium text-[var(--text-secondary)]">Catatan / Ringkasan</label>
            <input
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Catatan administrasi atau syarat kerjasama..."
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
            <label className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={newVisible}
                onChange={(e) => setNewVisible(e.target.checked)}
              />
              <span>Tampilkan ke Mitra</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={newLocked}
                onChange={(e) => setNewLocked(e.target.checked)}
              />
              <span>Kunci (Read-Only Mitra)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={newIsAgreement}
                onChange={(e) => setNewIsAgreement(e.target.checked)}
              />
              <span>Hasil Kesepakatan / Kerjasama</span>
            </label>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-[var(--text-secondary)]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-sm bg-[var(--accent-primary)] px-4 py-1.5 font-semibold text-white"
            >
              Simpan
            </button>
          </div>
        </form>
      )}

      {/* Partner & Cooperation Document Governance Table */}
      <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Dokumen Administrasi &amp; Kerjasama Mitra
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Atur status Lock/Unlock dan Show/Hide untuk setiap berkas secara langsung.
            </p>
          </div>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={docQuery}
              onChange={(e) => setDocQuery(e.target.value)}
              placeholder="Cari berkas / nomor…"
              aria-label="Cari dokumen mitra"
              className="h-8 w-52 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Berkas &amp; Catatan</th>
                <th className="px-4 py-2.5 font-semibold">Kategori / Sumber</th>
                <th className="px-4 py-2.5 font-semibold">Akses Mitra</th>
                <th className="px-4 py-2.5 font-semibold text-right">Kontrol Internal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[var(--text-secondary)]">
                    Belum ada dokumen yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => {
                  const isEditing = editingId === doc.id;
                  const locked = doc.lockedByInternal === true;
                  const visible = doc.visibleToPartner !== false;
                  const partnerCanEdit = canPartnerEditOrReplaceDocument(doc);
                  const safeUrl =
                    doc.documentUrl && validateSafeMediaUrl(doc.documentUrl)
                      ? doc.documentUrl
                      : null;

                  return (
                    <tr key={doc.id} className="hover:bg-[var(--bg-surface-hover)]">
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <div className="space-y-1.5 min-w-[240px]">
                            <input
                              value={editDraft.fileName}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, fileName: e.target.value }))
                              }
                              className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs text-[var(--text-primary)]"
                            />
                            <input
                              value={editDraft.documentNumber}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, documentNumber: e.target.value }))
                              }
                              placeholder="Nomor dokumen"
                              className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-mono text-[var(--text-primary)]"
                            />
                            <input
                              value={editDraft.documentUrl}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, documentUrl: e.target.value }))
                              }
                              placeholder="URL https://... atau /assets/..."
                              className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-mono text-[var(--text-primary)]"
                            />
                            <input
                              value={editDraft.notes}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, notes: e.target.value }))
                              }
                              placeholder="Catatan / ringkasan"
                              className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
                            />
                            <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                              <input
                                type="checkbox"
                                checked={editDraft.isAgreementOrCooperation}
                                onChange={(e) =>
                                  setEditDraft((d) => ({
                                    ...d,
                                    isAgreementOrCooperation: e.target.checked,
                                  }))
                                }
                              />
                              <span>Dokumen kesepakatan / kerjasama</span>
                            </label>
                          </div>
                        ) : (
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[var(--text-primary)]">
                                {doc.fileName}
                              </span>
                              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                                v{doc.version}
                              </span>
                              {safeUrl && (
                                <a
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--accent-primary)] underline underline-offset-2"
                                >
                                  Buka <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                              {doc.organizationId}
                              {doc.documentNumber ? ` · ${doc.documentNumber}` : ''}
                            </p>
                            {(doc.notes || doc.reviewerNote) && (
                              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                                {doc.notes || doc.reviewerNote}
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 align-top">
                        <p className="font-mono text-[11px] text-[var(--text-primary)]">
                          {doc.categoryGroup}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {doc.uploadedBySide === 'internal' ? 'Internal' : 'Mitra'}
                          {isAgreementDocument(doc) ? ' · Kerjasama' : ''}
                        </p>
                      </td>

                      <td className="px-4 py-3 align-top space-y-1">
                        <div className="text-[11px] font-medium">
                          {visible ? (
                            <span className="text-emerald-700 dark:text-emerald-300">
                              Ditampilkan ke Mitra
                            </span>
                          ) : (
                            <span className="text-rose-700 dark:text-rose-300">
                              Disembunyikan (Internal)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {partnerCanEdit ? 'Mitra boleh ganti versi' : 'Read-only bagi Mitra'}
                        </div>
                      </td>

                      <td className="px-4 py-3 align-top">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => saveEdit(doc.id)}
                                className="inline-flex items-center gap-1 rounded-sm bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white"
                              >
                                <Check className="h-3 w-3" /> Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="inline-flex items-center gap-1 rounded-sm border border-[var(--border-subtle)] px-2.5 py-1 text-[11px]"
                              >
                                <X className="h-3 w-3" /> Batal
                              </button>
                            </>
                          ) : (
                            <>
                              {onUpdateDocument && (
                                <>
                                  <button
                                    type="button"
                                    data-testid={`doc-lock-toggle-${doc.id}`}
                                    onClick={() =>
                                      onUpdateDocument(doc.id, { lockedByInternal: !locked })
                                    }
                                    title={locked ? 'Unlock dokumen' : 'Lock dokumen (read-only mitra)'}
                                    className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-[11px] font-medium ${
                                      locked
                                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                    }`}
                                  >
                                    {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                                    <span>{locked ? 'Locked' : 'Unlocked'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    data-testid={`doc-visibility-toggle-${doc.id}`}
                                    onClick={() =>
                                      onUpdateDocument(doc.id, { visibleToPartner: !visible })
                                    }
                                    title={visible ? 'Sembunyikan dari Mitra' : 'Tampilkan ke Mitra'}
                                    className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-[11px] font-medium ${
                                      visible
                                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                    }`}
                                  >
                                    {visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                    <span>{visible ? 'Shown' : 'Hidden'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => startEdit(doc)}
                                    title="Edit dokumen"
                                    className="rounded-sm border border-[var(--border-subtle)] p-1 text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )}

                              {onDeleteDocument && (
                                <button
                                  type="button"
                                  data-testid={`doc-delete-${doc.id}`}
                                  onClick={() => {
                                    onDeleteDocument(doc.id);
                                    setFeedback({ type: 'ok', text: `Dokumen "${doc.fileName}" dihapus.` });
                                  }}
                                  title="Hapus dokumen"
                                  className="rounded-sm border border-rose-500/30 p-1 text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
        <strong className="font-semibold text-[var(--text-primary)]">Electronic Signature Notice:</strong>{' '}
        A scanned signature or company stamp image placed on a PDF is strictly a visual mark and is{' '}
        <strong>not</strong> a certified electronic signature. Legally binding signing workflows
        require an approved PSrE / e-signature provider with identity verification, exact document
        version binding, and legal review (currently <span className="font-mono">Not Configured</span>).
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Canonical Document Taxonomy (13 Categories)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              AI extraction creates untrusted drafts only; human confirmation is mandatory before approval.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category…"
                aria-label="Search document taxonomy"
                className="h-8 w-44 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <select
              value={classificationFilter}
              onChange={(e) =>
                setClassificationFilter(
                  e.target.value as 'all' | 'Internal' | 'Confidential' | 'Restricted'
                )
              }
              aria-label="Filter classification level"
              className="h-8 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="all">All classifications</option>
              <option value="Internal">Internal</option>
              <option value="Confidential">Confidential</option>
              <option value="Restricted">Restricted</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Category</th>
                <th className="px-4 py-2.5 font-semibold">Examples</th>
                <th className="px-4 py-2.5 font-semibold">Classification</th>
                <th className="px-4 py-2.5 font-semibold">Retention</th>
                <th className="px-4 py-2.5 font-semibold">Legal Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredTaxonomy.map((entry) => (
                <tr key={entry.key} className="hover:bg-[var(--bg-surface-hover)]">
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                    {entry.label}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{entry.examples}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-primary)]">
                    {entry.defaultClassification}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                    {entry.retentionPolicy}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {entry.requiresLegalReview ? 'Required' : 'Standard'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
