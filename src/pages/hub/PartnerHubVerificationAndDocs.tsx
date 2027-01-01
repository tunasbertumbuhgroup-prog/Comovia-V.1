import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FileSignature,
  FileText,
  Lock,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type {
  DocumentCategoryGroup,
  PartnerAgreementRecord,
  PartnerDocumentRecord,
  PartnerOrganization,
  SupplierTeamRole,
  VerificationDecisionRecord,
} from '../../types/partnerHub';
import type { PartnerHubCopy } from '../../i18n/partnerHubText';
import { authorizePartnerAction } from '../../utils/partnerHub/stateMachines';
import { validatePartnerUploadSignature } from '../../utils/partnerHub/aiSanitizer';
import {
  canPartnerEditOrReplaceDocument,
  isAgreementDocument,
  isDocumentVisibleToPartner,
  validateSafeMediaUrl,
} from '../../utils/partnerHub/documentAccess';

interface Props {
  pt: PartnerHubCopy;
  mode: 'verification' | 'documents';
  org: PartnerOrganization;
  memberRole: SupplierTeamRole;
  docs: PartnerDocumentRecord[];
  agreements: PartnerAgreementRecord[];
  decisions: VerificationDecisionRecord[];
  onResubmitApplication: (note: string) => void;
  onUploadNewDocumentVersion: (payload: {
    categoryGroup: DocumentCategoryGroup;
    documentType: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }) => void;
  onSignAgreement: (payload: {
    agreementId: string;
    signerName: string;
    signerAuthority: string;
    explicitConsent: boolean;
  }) => void;
}

export const PartnerHubVerificationAndDocsView: React.FC<Props> = ({
  pt,
  mode,
  org,
  memberRole,
  docs,
  agreements,
  decisions,
  onResubmitApplication,
  onUploadNewDocumentVersion,
  onSignAgreement,
}) => {
  const isId = pt.isId;
  const [resubmitNote, setResubmitNote] = useState('');
  const [uploadCat, setUploadCat] = useState<DocumentCategoryGroup>('supporting_evidence');
  const [uploadDocType, setUploadDocType] = useState('origin_facility_photo');
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [signerName, setSignerName] = useState(org.primaryContactName);
  const [signerAuthority, setSignerAuthority] = useState('Pemilik / Direktur Berwenang');
  const [signConsent, setSignConsent] = useState(false);

  const canUploadDocs = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'upload_legal_documents',
  }).allowed;

  const canViewRestrictedBank = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'view_restricted_bank_legal',
  }).allowed;

  const canSignAgreement = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'sign_partner_agreement',
  }).allowed;

  const orgDecisions = decisions.filter((d) => d.organizationId === org.id);
  const visibleDocs = docs.filter((d) => isDocumentVisibleToPartner(d));

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setUploadError('');
    setUploadSuccess('');
    if (uploadCat === 'agreement') {
      setUploadError(
        isId
          ? 'Dokumen perjanjian/kerjasama hanya dapat dikelola oleh tim Internal COMOVIA (read-only bagi mitra).'
          : 'Agreement/cooperation documents are managed exclusively by Internal COMOVIA (read-only for partners).'
      );
      return;
    }
    const matchingExisting = docs.find(
      (d) => d.documentType === uploadDocType && !canPartnerEditOrReplaceDocument(d)
    );
    if (matchingExisting) {
      setUploadError(
        isId
          ? `Dokumen "${matchingExisting.fileName}" dikunci atau berasal dari kesepakatan Internal sehingga tidak dapat diubah oleh mitra.`
          : `Document "${matchingExisting.fileName}" is locked or an Internal agreement and cannot be replaced by partners.`
      );
      return;
    }
    const buf = await file.slice(0, 8).arrayBuffer();
    const hex = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const check = validatePartnerUploadSignature({
      fileName: file.name,
      declaredMimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      headerBytesHex: hex,
    });
    if (!check.accepted) {
      setUploadError(check.reason || 'File quarantined by validation rules (AT-15).');
      return;
    }
    onUploadNewDocumentVersion({
      categoryGroup: uploadCat,
      documentType: uploadDocType,
      fileName: file.name,
      mimeType: file.type || 'application/pdf',
      sizeBytes: file.size,
    });
    setUploadSuccess(
      isId
        ? `Versi baru "${file.name}" tersimpan aman ke bucket privat.`
        : `New version "${file.name}" stored in private bucket.`
    );
  };

  if (mode === 'verification') {
    const pipelineSteps: Array<{ key: PartnerOrganization['applicationStatus']; label: string }> = [
      { key: 'SUBMITTED', label: pt.appStatuses.SUBMITTED },
      { key: 'UNDER_REVIEW', label: pt.appStatuses.UNDER_REVIEW },
      { key: 'APPROVED', label: pt.appStatuses.APPROVED },
      { key: 'AGREEMENT_PREPARATION', label: pt.appStatuses.AGREEMENT_PREPARATION },
      { key: 'PARTNER_SIGNATURE', label: pt.appStatuses.PARTNER_SIGNATURE },
      { key: 'ACTIVE', label: pt.appStatuses.ACTIVE },
    ];

    return (
      <div className="space-y-6">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B1D2F]">
                {isId ? 'Pelacak Status Pengajuan Mitra' : 'Partner Application Tracker'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1C1E]">
                {pt.appStatuses[org.applicationStatus]}
              </h2>
            </div>
            <p className="font-mono text-xs text-[#5A5A60] tabular-nums">
              {isId ? 'Pembaruan terakhir' : 'Last updated'}: {org.updatedAt.slice(0, 10)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
            {pipelineSteps.map((st, idx) => {
              const active = org.applicationStatus === st.key;
              return (
                <div
                  key={st.key}
                  className={`rounded-sm border p-3 text-xs ${
                    active ? 'border-[#6B1D2F] bg-[#6B1D2F]/5 font-semibold text-[#6B1D2F]' : 'border-[#E5E2DC] bg-[#FAF9F6] text-[#5A5A60]'
                  }`}
                >
                  <span className="font-mono text-[10px]">0{idx + 1}</span>
                  <p className="mt-0.5">{st.label}</p>
                </div>
              );
            })}
          </div>

          {org.applicationStatus === 'NEEDS_REVISION' && (
            <div className="rounded-sm border border-amber-300 bg-amber-50 p-4 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-amber-950">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">
                    {isId ? 'Perbaikan Terarah Diperlukan (AT-04)' : 'Targeted Revision Required (AT-04)'}
                  </p>
                  <ul className="mt-1 space-y-1">
                    {orgDecisions.flatMap((d) => d.revisions ?? []).map((rev) => (
                      <li key={rev.id}>
                        • <strong>{rev.targetFieldOrDoc}</strong>: {rev.explanation}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={resubmitNote}
                  onChange={(e) => setResubmitNote(e.target.value)}
                  placeholder={isId ? 'Catatan perbaikan yang telah Anda selesaikan…' : 'Describe corrections completed…'}
                  className="flex-1 rounded-sm border border-amber-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    onResubmitApplication(resubmitNote.trim() || 'Dokumen telah diperbarui.');
                    setResubmitNote('');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#521422]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{isId ? 'Kirim Ulang Pengajuan' : 'Resubmit Application'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2 border-t border-[#E5E2DC] pt-4">
            <h3 className="text-xs font-semibold text-[#1C1C1E]">
              {isId ? 'Riwayat Keputusan & Jejak Akuntabilitas' : 'Verification Audit History'}
            </h3>
            {orgDecisions.length === 0 ? (
              <p className="text-xs text-[#5A5A60]">
                {isId
                  ? 'Pengajuan sedang mengantre untuk pemeriksaan peninjau manusia. Tidak ada SLA fiktif yang dijanjikan.'
                  : 'Application queued for human reviewer verification. No fabricated SLA timers shown.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E2DC]">
                {orgDecisions.map((dec) => (
                  <li key={dec.id} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between font-semibold text-[#1C1C1E]">
                      <span>
                        {dec.fromStatus} → {dec.toStatus}
                      </span>
                      <span className="font-mono text-[11px] text-[#5A5A60]">{dec.timestamp.slice(0, 10)}</span>
                    </div>
                    <p className="mt-1 text-[#5A5A60]">
                      {dec.actorName} ({dec.reasonCode}): {dec.explanation}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end">
            <Link to="/hub/messages" className="text-xs font-semibold text-[#6B1D2F] hover:underline">
              {isId ? 'Kirim Pesan Klarifikasi Terkait Verifikasi →' : 'Open Secure Clarification Message →'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Agreements & E-Signature Flow */}
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
          <div className="flex items-center gap-2">
            <FileSignature className="h-4 w-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-semibold">
              {isId ? 'Perjanjian Mitra & Tanda Tangan Elektronik Terotorisasi' : 'Partner Agreements & Verified E-Signature'}
            </h2>
          </div>
          <span className="text-[11px] text-[#5A5A60]">
            {isId ? 'Versi terkunci · bukan gambar stempel semata' : 'Version-bound · never a visual stamp alone'}
          </span>
        </div>

        {agreements.length === 0 ? (
          <p className="text-xs text-[#5A5A60]">
            {isId
              ? 'Draf perjanjian dibuat oleh tim Legal COMOVIA setelah verifikasi awal disetujui.'
              : 'Agreement drafts are generated by COMOVIA Legal after application approval.'}
          </p>
        ) : (
          agreements.map((agr) => (
            <div key={agr.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] text-[#6B1D2F]">
                    {agr.templateCode} · v{agr.versionNumber} · {agr.versionHash}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#1C1C1E]">{agr.title}</h3>
                  <p className="mt-1 text-xs text-[#5A5A60]">{agr.clausesSummary}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#6B1D2F]">
                  {pt.agreementStatuses[agr.status]}
                </span>
              </div>

              <div className="space-y-1.5 border-t border-[#E5E2DC] pt-3 text-xs">
                <p className="font-semibold text-[#1C1C1E]">{isId ? 'Jejak Penandatangan:' : 'Signature Evidence:'}</p>
                {agr.signatures.map((sig) => (
                  <p key={sig.id} className="text-[#5A5A60]">
                    ✓ <strong>{sig.signerName}</strong> ({sig.signerAuthority}) · {sig.psreProvider} · {sig.signedAt.slice(0, 16)}
                  </p>
                ))}
              </div>

              {agr.status === 'AWAITING_PARTNER_SIGNATURE' && (
                <div className="rounded-sm border border-[#E5E2DC] bg-white p-4 space-y-3">
                  {!canSignAgreement ? (
                    <p className="text-xs text-amber-800">
                      {isId
                        ? 'Hanya peran Organization Owner yang berwenang melakukan persetujuan tanda tangan elektronik mitra.'
                        : 'Only Organization Owner role is authorized to sign partner agreements.'}
                    </p>
                  ) : (
                    <>
                      <p className="text-[11px] text-[#5A5A60]">
                        {isId
                          ? 'Catatan Tata Kelola (MFS 10.5): Gambar stempel pindaian bukan tanda tangan elektronik sah. Tindakan berikut mencatat persetujuan eksplisit terikat versi dokumen untuk layanan PSrE.'
                          : 'Governance Note (MFS 10.5): Visual stamps alone are not certified e-signatures. Explicit authenticated consent is recorded against exact document version hash.'}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <input
                          type="text"
                          value={signerName}
                          onChange={(e) => setSignerName(e.target.value)}
                          placeholder={isId ? 'Nama Penandatangan Resmi' : 'Authorized Signatory Name'}
                          className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={signerAuthority}
                          onChange={(e) => setSignerAuthority(e.target.value)}
                          placeholder={isId ? 'Jabatan / Dasar Kewenangan' : 'Title / Authority Basis'}
                          className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
                        />
                      </div>
                      <label className="flex items-start gap-2 text-xs text-[#1C1C1E]">
                        <input
                          type="checkbox"
                          checked={signConsent}
                          onChange={(e) => setSignConsent(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          {isId
                            ? `Saya mengonfirmasi telah membaca versi ${agr.versionNumber} (${agr.versionHash}) secara utuh dan menyetujui penandatanganan elektronik resmi.`
                            : `I confirm I reviewed exact version ${agr.versionNumber} (${agr.versionHash}) and explicitly consent to sign.`}
                        </span>
                      </label>
                      <button
                        type="button"
                        disabled={!signConsent || !signerName.trim() || !signerAuthority.trim()}
                        onClick={() =>
                          onSignAgreement({
                            agreementId: agr.id,
                            signerName: signerName.trim(),
                            signerAuthority: signerAuthority.trim(),
                            explicitConsent: signConsent,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-sm bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#521422] disabled:opacity-45"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{isId ? 'Tandatangani Versi Terkunci' : 'Execute Authorized E-Signature'}</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Private Document Center */}
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-semibold">
              {isId ? 'Pusat Dokumen Privat & Versi' : 'Private Document Center & Versioning'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#5A5A60]">
            <Lock className="h-3.5 w-3.5" />
            {isId ? 'Akses unduhan terotentikasi jangka pendek' : 'Short-lived private signed download grants'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[#5A5A60]">
                <th className="py-2 pr-4 font-semibold">{isId ? 'Berkas & Tipe' : 'File & Type'}</th>
                <th className="py-2 pr-4 font-semibold">{isId ? 'Kategori' : 'Category'}</th>
                <th className="py-2 pr-4 font-semibold">{isId ? 'Versi' : 'Version'}</th>
                <th className="py-2 pr-4 font-semibold">{isId ? 'Kedaluwarsa' : 'Expiry'}</th>
                <th className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {visibleDocs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-5 text-center text-[#5A5A60]">
                    {isId
                      ? 'Belum ada dokumen yang ditampilkan untuk organisasi Anda.'
                      : 'No documents are currently visible for your organization.'}
                  </td>
                </tr>
              ) : (
                visibleDocs.map((doc) => {
                  const isRestricted =
                    doc.documentType.includes('bank') || doc.categoryGroup === 'legal_entity';
                  const masked = isRestricted && !canViewRestrictedBank;
                  const readOnly = !canPartnerEditOrReplaceDocument(doc);
                  const agreementFlag = isAgreementDocument(doc);
                  const safeUrl =
                    doc.documentUrl && validateSafeMediaUrl(doc.documentUrl)
                      ? doc.documentUrl
                      : null;
                  return (
                    <tr key={doc.id}>
                      <td className="py-2.5 pr-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-[#1C1C1E]">
                            {masked
                              ? isId
                                ? 'Berkas Terbatas (Hak Akses Keuangan/Legal Diperlukan)'
                                : 'Restricted File (Finance/Owner Only)'
                              : doc.fileName}
                          </p>
                          {readOnly && (
                            <span className="inline-flex items-center gap-1 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5A5A60]">
                              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                              {agreementFlag
                                ? isId
                                  ? 'Kerjasama · Read-Only'
                                  : 'Agreement · Read-Only'
                                : isId
                                ? 'Terkunci · Read-Only'
                                : 'Locked · Read-Only'}
                            </span>
                          )}
                          {safeUrl && !masked && (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-[#6B1D2F] underline underline-offset-2"
                            >
                              {isId ? 'Lihat' : 'View'}
                            </a>
                          )}
                        </div>
                        {(doc.notes || doc.reviewerNote) && !masked && (
                          <p className="mt-0.5 text-[11px] text-amber-800">
                            {doc.notes || doc.reviewerNote}
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-[#5A5A60]">
                        {doc.categoryGroup}
                        {doc.uploadedBySide === 'internal' ? ' (Internal)' : ''}
                      </td>
                      <td className="py-2.5 pr-4 font-mono">v{doc.version}</td>
                      <td className="py-2.5 pr-4 font-mono">{doc.expiryDate || '—'}</td>
                      <td className="py-2.5 font-mono text-[11px] font-semibold">
                        {doc.verificationStatus}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {canUploadDocs ? (
          <div className="border-t border-[#E5E2DC] pt-4 space-y-3">
            <p className="text-xs font-semibold text-[#1C1C1E]">
              {isId
                ? 'Unggah Versi Baru (Tidak Menimpa Bukti yang Sudah Disetujui)'
                : 'Upload Replacement as New Version (Never Silently Overwrites Verified Evidence)'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={uploadCat}
                onChange={(e) => setUploadCat(e.target.value as DocumentCategoryGroup)}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              >
                <option value="legal_entity">{isId ? 'Dokumen Legalitas' : 'Legal Document'}</option>
                <option value="certificate">{isId ? 'Sertifikat / COA' : 'Certificate / COA'}</option>
                <option value="supporting_evidence">{isId ? 'Foto Lokasi / Pendukung' : 'Origin / Supporting File'}</option>
                <option value="transaction_record">{isId ? 'Rekaman Transaksi / Bank' : 'Transaction Record'}</option>
              </select>
              <select
                value={uploadDocType}
                onChange={(e) => setUploadDocType(e.target.value)}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              >
                <option value="origin_facility_photo">{isId ? 'Foto Lokasi / Gudang' : 'Origin Facility Photo'}</option>
                <option value="quality_or_facility_certificate">COA / Sertifikat Mutu</option>
                <option value="pic_identity_or_group_letter">Identitas / SK Kelompok</option>
                <option value="business_registration_nib">NIB / Akta Usaha</option>
                <option value="bank_account_evidence">Bukti Rekening Settlement</option>
              </select>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#521422]">
                <Upload className="h-3.5 w-3.5" />
                <span>{isId ? 'Pilih PDF / Foto Aman' : 'Select Safe File'}</span>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => void handleFileChange(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
            {uploadError && <p className="text-xs font-medium text-red-700">{uploadError}</p>}
            {uploadSuccess && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {uploadSuccess}
              </p>
            )}
          </div>
        ) : (
          <p className="border-t border-[#E5E2DC] pt-3 text-xs text-amber-800">
            {isId
              ? 'Peran Anda saat ini tidak memiliki izin unggah/ganti dokumen.'
              : 'Your current role does not hold document upload permission.'}
          </p>
        )}
      </div>
    </div>
  );
};
