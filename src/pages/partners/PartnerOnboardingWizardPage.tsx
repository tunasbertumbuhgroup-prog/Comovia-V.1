import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPartnerHubText } from '../../i18n/partnerHubText';
import { useRouteSeo } from '../../utils/seoMeta';
import { ThemeQuickToggle } from '../../components/ThemeQuickToggle';
import type {
  OperatingLocation,
  OrganizationLegalType,
  PartnerCategory,
  PartnerDocumentRecord,
  PartnerOrganization,
  PartnerTeamMember,
} from '../../types/partnerHub';
import {
  getOrganizationFieldRules,
  getRequiredDocumentsChecklist,
  validateOnboardingDraft,
  type OnboardingDraftInput,
} from '../../utils/partnerHub/onboardingRules';
import { validatePartnerUploadSignature } from '../../utils/partnerHub/aiSanitizer';
import {
  clearOnboardingDraft,
  loadSavedOnboardingDraft,
  saveOnboardingDraft,
} from '../../services/partnerHubStore';

interface WizardProps {
  onCompleteSubmission: (payload: {
    org: PartnerOrganization;
    ownerMember: PartnerTeamMember;
    docs: PartnerDocumentRecord[];
  }) => void;
}

const DEFAULT_DRAFT: OnboardingDraftInput = {
  legalName: '',
  tradingName: '',
  organizationType: 'individual',
  categories: ['producer'],
  country: 'ID',
  businessAddress: '',
  primaryContactName: '',
  primaryEmail: '',
  primaryPhone: '',
  website: '',
  yearEstablished: '',
  businessDescription: '',
  taxIdentifier: '',
  needsSettlementAccount: false,
  bankAccountEvidenceUploaded: false,
  locations: [
    {
      id: 'LOC-INIT-1',
      name: '',
      locationType: 'farm',
      country: 'ID',
      regionCity: '',
      facilityCapability: '',
    },
  ],
  uploadedDocumentTypes: [],
  consentAccepted: false,
};

export const PartnerOnboardingWizardPage: React.FC<WizardProps> = ({ onCompleteSubmission }) => {
  const navigate = useNavigate();
  const { activeLanguage } = useLanguage();
  const pt = getPartnerHubText(activeLanguage.baseCode);
  const isId = pt.isId;

  useRouteSeo(
    isId ? 'Pendaftaran Mitra — COMOVIA Partner Hub' : 'Partner Application — COMOVIA Partner Hub',
    'Guided 6-step progressive partner onboarding wizard',
    '/partners/join'
  );

  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<OnboardingDraftInput>(() => {
    const saved = loadSavedOnboardingDraft<OnboardingDraftInput>();
    return saved.draft ?? DEFAULT_DRAFT;
  });
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => loadSavedOnboardingDraft().savedAt);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [uploadedFilesMeta, setUploadedFilesMeta] = useState<
    Record<string, { fileName: string; mimeType: string; sizeBytes: number }>
  >({});
  const [uploadError, setUploadError] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedTime = saveOnboardingDraft(draft);
      setLastSavedAt(savedTime);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draft]);

  const fieldRules = useMemo(
    () => getOrganizationFieldRules(draft.organizationType, draft.categories),
    [draft.organizationType, draft.categories]
  );
  const docChecklist = useMemo(
    () =>
      getRequiredDocumentsChecklist(
        draft.organizationType,
        draft.categories,
        Boolean(draft.needsSettlementAccount)
      ),
    [draft.organizationType, draft.categories, draft.needsSettlementAccount]
  );
  const validation = useMemo(() => validateOnboardingDraft(draft), [draft]);

  const toggleCategory = (cat: PartnerCategory) => {
    setDraft((prev) => {
      const exists = prev.categories.includes(cat);
      const next = exists ? prev.categories.filter((c) => c !== cat) : [...prev.categories, cat];
      return { ...prev, categories: next };
    });
  };

  const renderTagBadge = (tag: 'M' | 'C' | 'O' | 'A' | 'S' | 'R') => {
    const labels: Record<string, string> = isId
      ? { M: 'Wajib', C: 'Kondisional', O: 'Opsional', A: 'Lanjutan', S: 'Sistem', R: 'Baca-saja' }
      : { M: 'Mandatory', C: 'Conditional', O: 'Optional', A: 'Advanced', S: 'System', R: 'Read-only' };
    const colorClass =
      tag === 'M'
        ? 'text-[#6B1D2F] font-semibold'
        : tag === 'C'
        ? 'text-amber-800 dark:text-amber-400 font-semibold'
        : 'text-[#5A5A60]';
    return <span className={`ml-1.5 text-[11px] ${colorClass}`}>· {labels[tag]}</span>;
  };

  const handleFilePick = async (docType: string, file: File | null) => {
    if (!file) return;
    setUploadError('');
    try {
      const buffer = await file.slice(0, 8).arrayBuffer();
      const bytes = Array.from(new Uint8Array(buffer));
      const headerBytesHex = bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
      const sigCheck = validatePartnerUploadSignature({
        fileName: file.name,
        declaredMimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        headerBytesHex,
      });

      if (!sigCheck.accepted) {
        setUploadError(sigCheck.reason || (isId ? 'Berkas ditolak oleh pemeriksaan keamanan.' : 'File rejected by security validation.'));
        return;
      }

      setUploadedFilesMeta((prev) => ({
        ...prev,
        [docType]: { fileName: file.name, mimeType: file.type || 'application/pdf', sizeBytes: file.size },
      }));
      setDraft((prev) => ({
        ...prev,
        uploadedDocumentTypes: prev.uploadedDocumentTypes.includes(docType)
          ? prev.uploadedDocumentTypes
          : [...prev.uploadedDocumentTypes, docType],
      }));
    } catch {
      setUploadError(isId ? 'Gagal membaca berkas. Coba lagi.' : 'Could not read file.');
    }
  };

  const addLocationRow = () => {
    setDraft((prev) => ({
      ...prev,
      locations: [
        ...prev.locations,
        {
          id: `LOC-${Date.now().toString(36)}`,
          name: '',
          locationType: 'warehouse',
          country: prev.country || 'ID',
          regionCity: '',
          facilityCapability: '',
        },
      ],
    }));
  };

  const updateLocation = (id: string, patch: Partial<OperatingLocation>) => {
    setDraft((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) => (loc.id === id ? { ...loc, ...patch } : loc)),
    }));
  };

  const removeLocation = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      locations: prev.locations.filter((loc) => loc.id !== id),
    }));
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.canSubmit) {
      setSubmitMessage(
        isId
          ? 'Mohon lengkapi daftar pemeriksaan wajib sebelum mengirim pengajuan.'
          : 'Please resolve required items before submitting your application.'
      );
      return;
    }

    const now = new Date().toISOString();
    const orgId = `ORG-${Date.now().toString(36).toUpperCase()}`;
    const org: PartnerOrganization = {
      id: orgId,
      legalName: draft.legalName.trim(),
      tradingName: draft.tradingName?.trim() || undefined,
      organizationType: draft.organizationType,
      categories: draft.categories,
      country: draft.country.trim().toUpperCase(),
      businessAddress: draft.businessAddress?.trim() || undefined,
      primaryContactName: draft.primaryContactName.trim(),
      primaryEmail: draft.primaryEmail.trim(),
      primaryPhone: draft.primaryPhone?.trim() || undefined,
      website: draft.website?.trim() || undefined,
      yearEstablished: draft.yearEstablished?.trim() || undefined,
      businessDescription: draft.businessDescription?.trim() || undefined,
      taxIdentifier: draft.taxIdentifier?.trim() || undefined,
      locations: draft.locations.filter((l) => l.name.trim() && l.regionCity.trim()),
      applicationStatus: 'SUBMITTED', // Never auto-approved!
      createdAt: now,
      updatedAt: now,
    };

    const ownerMember: PartnerTeamMember = {
      id: `MEM-${Date.now().toString(36).toUpperCase()}`,
      organizationId: orgId,
      userId: `USR-${Date.now().toString(36).toUpperCase()}`,
      name: org.primaryContactName,
      email: org.primaryEmail,
      role: 'organization_owner',
      status: 'active',
      lastAccessAt: now,
    };

    const docs: PartnerDocumentRecord[] = draft.uploadedDocumentTypes.map((docType, idx) => {
      const meta = uploadedFilesMeta[docType];
      return {
        id: `DOC-${Date.now().toString(36).toUpperCase()}-${idx + 1}`,
        organizationId: orgId,
        categoryGroup: docType.includes('bank')
          ? 'transaction_record'
          : docType.includes('quality')
          ? 'certificate'
          : docType.includes('origin')
          ? 'supporting_evidence'
          : 'legal_entity',
        documentType: docType,
        fileName: meta?.fileName || `${docType}.pdf`,
        mimeType: meta?.mimeType || 'application/pdf',
        sizeBytes: meta?.sizeBytes || 124000,
        objectKey: `private/${orgId}/${docType}/v1`,
        checksumSha256: 'verified-client-upload',
        verificationStatus: 'UPLOADED',
        version: 1,
        uploadedBy: org.primaryContactName,
        uploadedAt: now,
      };
    });

    clearOnboardingDraft();
    onCompleteSubmission({ org, ownerMember, docs });
    navigate('/hub/verification');
  };

  const stepLabels = isId
    ? ['1. Kategori', '2. Identitas', '3. Profil Usaha', '4. Lokasi', '5. Dokumen', '6. Tinjau & Kirim']
    : ['1. Category', '2. Identity', '3. Business', '4. Locations', '5. Documents', '6. Review & Submit'];

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E] py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/partners" className="text-xs font-semibold text-[#6B1D2F] hover:underline">
              ← {isId ? 'Kembali ke Partner Hub' : 'Back to Partner Hub'}
            </Link>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#1C1C1E]">
              {isId ? 'Pengajuan Mitra Baru' : 'New Partner Application'}
            </h1>
            <p className="mt-1 text-xs text-[#5A5A60]">{pt.principleBanner}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ThemeQuickToggle showLabel={true} align="right" />
            <div className="text-right text-xs">
              <p className="font-mono font-semibold tabular-nums text-[#6B1D2F]">
                {validation.essentialCompletenessPct}% {isId ? 'Kelengkapan Esensial' : 'Essential Complete'}
              </p>
              <p className="text-[11px] text-[#5A5A60]">
                {lastSavedAt
                  ? `${isId ? 'Draf tersimpan otomatis' : 'Draft autosaved'} · ${new Date(lastSavedAt).toLocaleTimeString()}`
                  : isId
                  ? 'Menyimpan draf lokal otomatis'
                  : 'Local draft autosave enabled'}
              </p>
            </div>
          </div>
        </div>

        {/* Step Navigation Bar */}
        <nav aria-label="Application steps" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {stepLabels.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(num)}
                className={`rounded-sm border px-2.5 py-2 text-left text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#6B1D2F] bg-[#6B1D2F] text-[#FAF9F6]'
                    : 'border-[#E5E2DC] bg-white text-[#5A5A60] hover:border-[#6B1D2F]/50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <form onSubmit={handleSubmitApplication} className="rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-8 space-y-6">
          {/* STEP 1: Organization Type & Multi-Category */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? 'Jenis Badan Usaha & Kategori Mitra' : 'Entity Type & Partner Categories'}
                </h2>
                <p className="mt-1 text-xs text-[#5A5A60]">
                  {isId
                    ? 'Pilih bentuk usaha dan satu atau lebih kategori yang sesuai. Tidak perlu membuat akun ganda.'
                    : 'Select your legal form and one or more partner categories under a single account.'}
                </p>
              </div>

              <div>
                <label htmlFor="wizard-org-type" className="block text-xs font-semibold text-[#1C1C1E]">
                  {isId ? 'Bentuk Badan Usaha / Perorangan' : 'Organization Legal Form'}
                  {renderTagBadge('M')}
                </label>
                <select
                  id="wizard-org-type"
                  value={draft.organizationType}
                  onChange={(e) => setDraft((p) => ({ ...p, organizationType: e.target.value as OrganizationLegalType }))}
                  className="mt-2 w-full rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#1C1C1E] focus:border-[#6B1D2F] focus:outline-none"
                >
                  {(Object.keys(pt.orgTypes) as OrganizationLegalType[]).map((key) => (
                    <option key={key} value={key}>
                      {pt.orgTypes[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1C1C1E]">
                  {isId ? 'Pilih Kategori Kemitraan (Boleh lebih dari satu)' : 'Partner Categories (Multi-select)'}
                  {renderTagBadge('M')}
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(Object.keys(pt.categories) as PartnerCategory[]).map((cat) => {
                    const checked = draft.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`rounded-sm border p-3.5 text-left transition-colors ${
                          checked
                            ? 'border-[#6B1D2F] bg-[#6B1D2F]/5'
                            : 'border-[#E5E2DC] bg-[#FAF9F6] hover:border-[#6B1D2F]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1C1C1E]">{pt.categories[cat].label}</span>
                          {checked && <CheckCircle2 className="h-4 w-4 text-[#6B1D2F]" />}
                        </div>
                        <p className="mt-1 text-[11px] text-[#5A5A60]">{pt.categories[cat].desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Company Identity */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? 'Identitas Organisasi & Kontak Utama' : 'Organization Identity & Primary Contact'}
                </h2>
                <p className="mt-1 text-xs text-[#5A5A60]">
                  {isId
                    ? 'Bidang yang diminta disesuaikan otomatis dengan bentuk usaha Anda.'
                    : 'Fields adapt dynamically based on your organization type and categories.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="wizard-legal-name" className="block text-xs font-semibold">
                    {isId ? 'Nama Resmi / Nama Kelompok / Nama Usaha' : 'Legal or Registered Name'}
                    {renderTagBadge(fieldRules.legalName.tag)}
                  </label>
                  <input
                    id="wizard-legal-name"
                    type="text"
                    value={draft.legalName}
                    onChange={(e) => setDraft((p) => ({ ...p, legalName: e.target.value }))}
                    placeholder={isId ? 'Contoh: Kelompok Tani Muria atau PT Sumber Makmur' : 'e.g. PT Sumber Makmur'}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#6B1D2F] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#5A5A60]">{isId ? fieldRules.legalName.reasonId : fieldRules.legalName.reasonEn}</p>
                </div>

                <div>
                  <label htmlFor="wizard-country" className="block text-xs font-semibold">
                    {isId ? 'Negara (Kode ISO)' : 'Country (ISO Code)'}
                    {renderTagBadge('M')}
                  </label>
                  <input
                    id="wizard-country"
                    type="text"
                    value={draft.country}
                    onChange={(e) => setDraft((p) => ({ ...p, country: e.target.value.toUpperCase() }))}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="wizard-trading-name" className="block text-xs font-semibold">
                    {isId ? 'Nama Merek / Dagang' : 'Trading / Display Name'}
                    {renderTagBadge('O')}
                  </label>
                  <input
                    id="wizard-trading-name"
                    type="text"
                    value={draft.tradingName || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, tradingName: e.target.value }))}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="wizard-pic-name" className="block text-xs font-semibold">
                    {isId ? 'Nama Penanggung Jawab (PIC)' : 'Primary Contact Name'}
                    {renderTagBadge('M')}
                  </label>
                  <input
                    id="wizard-pic-name"
                    type="text"
                    value={draft.primaryContactName}
                    onChange={(e) => setDraft((p) => ({ ...p, primaryContactName: e.target.value }))}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="wizard-email" className="block text-xs font-semibold">
                    {isId ? 'Email Aktif PIC' : 'Primary Contact Email'}
                    {renderTagBadge('M')}
                  </label>
                  <input
                    id="wizard-email"
                    type="email"
                    value={draft.primaryEmail}
                    onChange={(e) => setDraft((p) => ({ ...p, primaryEmail: e.target.value }))}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="wizard-phone" className="block text-xs font-semibold">
                    {isId ? 'WhatsApp / Telepon Aktif' : 'WhatsApp / Phone'}
                    {renderTagBadge(fieldRules.primaryPhone.tag)}
                  </label>
                  <input
                    id="wizard-phone"
                    type="tel"
                    value={draft.primaryPhone || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, primaryPhone: e.target.value }))}
                    placeholder="+628..."
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="wizard-address" className="block text-xs font-semibold">
                    {isId ? 'Alamat Usaha / Sekretariat' : 'Business Address'}
                    {renderTagBadge(fieldRules.businessAddress.tag)}
                  </label>
                  <input
                    id="wizard-address"
                    type="text"
                    value={draft.businessAddress || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, businessAddress: e.target.value }))}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                  />
                  <p className="mt-1 text-[11px] text-[#5A5A60]">{isId ? fieldRules.businessAddress.reasonId : fieldRules.businessAddress.reasonEn}</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Business Profile (with Collapsed Advanced Section) */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? 'Profil Usaha & Kepatuhan Dasar' : 'Business Profile & Identifiers'}
                </h2>
                <p className="mt-1 text-xs text-[#5A5A60]">
                  {isId
                    ? 'Hanya bidang yang relevan dengan status hukum Anda yang menjadi syarat pengiriman.'
                    : 'Only entity-appropriate fields affect submission eligibility.'}
                </p>
              </div>

              <div>
                <label htmlFor="wizard-tax-id" className="block text-xs font-semibold">
                  {isId ? 'NPWP / Nomor Induk Berusaha (NIB)' : 'Tax / Business Registration ID'}
                  {renderTagBadge(fieldRules.taxIdentifier.tag)}
                </label>
                <input
                  id="wizard-tax-id"
                  type="text"
                  value={draft.taxIdentifier || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, taxIdentifier: e.target.value }))}
                  className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                />
                <p className="mt-1 text-[11px] text-[#5A5A60]">{isId ? fieldRules.taxIdentifier.reasonId : fieldRules.taxIdentifier.reasonEn}</p>
              </div>

              <div>
                <label htmlFor="wizard-desc" className="block text-xs font-semibold">
                  {isId ? 'Deskripsi Komoditas / Layanan Utama' : 'Core Commodities / Services Description'}
                  {renderTagBadge('O')}
                </label>
                <textarea
                  id="wizard-desc"
                  rows={3}
                  maxLength={500}
                  value={draft.businessDescription || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, businessDescription: e.target.value }))}
                  placeholder={isId ? 'Ceritakan kapasitas panen, produksi, atau cakupan pengiriman Anda…' : 'Describe production volume, harvest seasons, or service scope…'}
                  className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] px-3 py-2.5 text-sm"
                />
              </div>

              <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6]">
                <button
                  type="button"
                  onClick={() => setAdvancedOpen((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-3 text-xs font-semibold text-[#1C1C1E]"
                >
                  <span>
                    {isId ? 'Lanjutan (Opsional) — Website, Tahun Berdiri & Settlement' : 'Advanced (Optional) — Website, Year Established & Settlement'}
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${advancedOpen ? 'rotate-180' : ''}`} />
                </button>
                {advancedOpen && (
                  <div className="border-t border-[#E5E2DC] p-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold">
                        {isId ? 'Situs Web / Profil Usaha' : 'Website / Social Business Link'}
                        {renderTagBadge('O')}
                      </label>
                      <input
                        type="text"
                        value={draft.website || ''}
                        onChange={(e) => setDraft((p) => ({ ...p, website: e.target.value }))}
                        placeholder="https://..."
                        className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">
                        {isId ? 'Tahun Berdiri' : 'Year Established'}
                        {renderTagBadge('A')}
                      </label>
                      <input
                        type="text"
                        value={draft.yearEstablished || ''}
                        onChange={(e) => setDraft((p) => ({ ...p, yearEstablished: e.target.value }))}
                        placeholder="2018"
                        className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <label className="sm:col-span-2 flex items-center gap-2 text-xs text-[#1C1C1E]">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.needsSettlementAccount)}
                        onChange={(e) => setDraft((p) => ({ ...p, needsSettlementAccount: e.target.checked }))}
                      />
                      <span>
                        {isId
                          ? 'Aktifkan verifikasi rekening pembayaran langsung saat pendaftaran (menambahkan syarat bukti rekening tertutup).'
                          : 'Enable payment settlement onboarding now (adds masked bank account evidence requirement).'}
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Operating Locations */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">
                    {isId ? 'Lokasi Operasional (Kebun, Pabrik, Gudang)' : 'Operating Locations'}
                  </h2>
                  <p className="mt-1 text-xs text-[#5A5A60]">
                    {isId
                      ? 'Dukung banyak lokasi dalam satu perusahaan tanpa akun terpisah.'
                      : 'Support multiple farms, factories, warehouses, or offices under one company.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addLocationRow}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#6B1D2F] px-3 py-2 text-xs font-semibold text-[#6B1D2F] hover:bg-[#6B1D2F]/5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isId ? 'Tambah Lokasi' : 'Add Location'}</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.locations.map((loc, idx) => (
                  <div key={loc.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1E]">
                        <MapPin className="h-3.5 w-3.5 text-[#6B1D2F]" />
                        {isId ? `Lokasi #${idx + 1}` : `Location #${idx + 1}`}
                      </span>
                      {draft.locations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLocation(loc.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-red-700 dark:text-red-400 hover:underline"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>{isId ? 'Hapus' : 'Remove'}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-semibold">
                          {isId ? 'Nama Lokasi' : 'Location Name'}
                          {renderTagBadge('M')}
                        </label>
                        <input
                          type="text"
                          value={loc.name}
                          onChange={(e) => updateLocation(loc.id, { name: e.target.value })}
                          placeholder={isId ? 'Gudang Sortir Jepara' : 'Jepara Drying Hub'}
                          className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold">
                          {isId ? 'Jenis Fasilitas' : 'Location Type'}
                          {renderTagBadge('M')}
                        </label>
                        <select
                          value={loc.locationType}
                          onChange={(e) =>
                            updateLocation(loc.id, {
                              locationType: e.target.value as OperatingLocation['locationType'],
                            })
                          }
                          className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="farm">{isId ? 'Kebun / Lahan Panen' : 'Farm / Harvest Site'}</option>
                          <option value="factory">{isId ? 'Pabrik Pengolahan' : 'Factory'}</option>
                          <option value="warehouse">{isId ? 'Gudang' : 'Warehouse'}</option>
                          <option value="office">{isId ? 'Kantor' : 'Office'}</option>
                          <option value="port">{isId ? 'Hub Pelabuhan' : 'Port Hub'}</option>
                          <option value="service_hub">{isId ? 'Hub Layanan' : 'Service Hub'}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold">
                          {isId ? 'Kota / Kabupaten / Provinsi' : 'City / Region'}
                          {renderTagBadge('M')}
                        </label>
                        <input
                          type="text"
                          value={loc.regionCity}
                          onChange={(e) => updateLocation(loc.id, { regionCity: e.target.value })}
                          placeholder="Kudus, Jawa Tengah"
                          className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: Conditional Document Checklist */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? 'Daftar Dokumen Kondisional' : 'Dynamic Document Checklist'}
                </h2>
                <p className="mt-1 text-xs text-[#5A5A60]">
                  {isId
                    ? 'Hanya dokumen bertanda Wajib/Kondisional yang menentukan pengajuan. Gunakan kamera ponsel atau pilih PDF/JPG/PNG aman.'
                    : 'Only applicable required documents block submission. Allowed safe formats: PDF, JPG, PNG, WebP.'}
                </p>
              </div>

              {uploadError && (
                <div className="flex items-start gap-2 rounded-sm border border-red-200 dark:border-red-700/50 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-900 dark:text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div className="space-y-3">
                {docChecklist.map((rule) => {
                  const uploaded = draft.uploadedDocumentTypes.includes(rule.documentType);
                  const fileMeta = uploadedFilesMeta[rule.documentType];
                  return (
                    <div
                      key={rule.documentType}
                      className="flex flex-col justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#1C1C1E]">
                          {isId ? rule.labelId : rule.labelEn}
                          {renderTagBadge(rule.tag)}
                        </p>
                        <p className="text-[11px] text-[#5A5A60]">
                          {isId ? rule.reasonId : rule.reasonEn}
                        </p>
                        {uploaded && (
                          <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-400">
                            ✓ {fileMeta ? `${fileMeta.fileName} (${Math.round(fileMeta.sizeBytes / 1024)} KB)` : isId ? 'Terlampir aman' : 'Attached'}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#6B1D2F] bg-white px-3.5 py-2 text-xs font-semibold text-[#6B1D2F] hover:bg-[#6B1D2F]/5">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{uploaded ? (isId ? 'Ganti Berkas' : 'Replace') : isId ? 'Unggah / Foto' : 'Upload / Photo'}</span>
                          <input
                            type="file"
                            accept=".pdf,image/jpeg,image/png,image/webp"
                            capture="environment"
                            className="sr-only"
                            onChange={(e) => void handleFilePick(rule.documentType, e.target.files?.[0] ?? null)}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: Summary, Declarations, Consent & Submit */}
          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? 'Tinjau & Kirim Pengajuan' : 'Review, Declarations & Submit'}
                </h2>
                <p className="mt-1 text-xs text-[#5A5A60]">
                  {isId
                    ? 'Status awal pengajuan setelah dikirim adalah "Dikirim" dan akan diperiksa oleh peninjau manusia COMOVIA.'
                    : 'Submitted applications enter "Submitted" queue for human COMOVIA compliance verification.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#5A5A60]">{isId ? 'Organisasi' : 'Organization'}:</span>{' '}
                  <strong className="text-[#1C1C1E]">{draft.legalName || '—'}</strong>
                </div>
                <div>
                  <span className="text-[#5A5A60]">{isId ? 'Kategori' : 'Categories'}:</span>{' '}
                  <strong className="text-[#1C1C1E]">
                    {draft.categories.map((c) => pt.categories[c].label).join(', ') || '—'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#5A5A60]">PIC:</span>{' '}
                  <strong className="text-[#1C1C1E]">{draft.primaryContactName || '—'} ({draft.primaryEmail || '—'})</strong>
                </div>
                <div>
                  <span className="text-[#5A5A60]">{isId ? 'Lokasi & Dokumen' : 'Locations & Docs'}:</span>{' '}
                  <strong className="text-[#1C1C1E]">
                    {draft.locations.filter((l) => l.name.trim()).length} {isId ? 'lokasi' : 'locations'} · {draft.uploadedDocumentTypes.length} {isId ? 'dokumen' : 'docs'}
                  </strong>
                </div>
              </div>

              {!validation.canSubmit && (
                <div className="rounded-sm border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-2">
                  <p className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                    {isId ? 'Item Wajib yang Perlu Dilengkapi:' : 'Required Items Blocking Submission:'}
                  </p>
                  <ul className="space-y-1 text-xs text-amber-900 dark:text-amber-300">
                    {validation.blockingIssues.map((issue) => (
                      <li key={`${issue.step}-${issue.field}`} className="flex items-center justify-between gap-2">
                        <span>• {isId ? issue.messageId : issue.messageEn}</span>
                        <button
                          type="button"
                          onClick={() => setStep(issue.step)}
                          className="shrink-0 font-semibold text-[#6B1D2F] hover:underline"
                        >
                          {isId ? `Ke Langkah ${issue.step}` : `Fix Step ${issue.step}`}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <label className="flex items-start gap-2.5 rounded-sm border border-[#E5E2DC] p-3.5 text-xs text-[#1C1C1E]">
                <input
                  type="checkbox"
                  checked={draft.consentAccepted}
                  onChange={(e) => setDraft((p) => ({ ...p, consentAccepted: e.target.checked }))}
                  className="mt-0.5"
                />
                <span>
                  {isId ? (
                    <>
                      Saya menyatakan seluruh informasi adalah benar dan menyetujui{' '}
                      <Link to="/partners/legal/privacy" className="font-semibold text-[#6B1D2F] underline">
                        Pemberitahuan Privasi
                      </Link>{' '}
                      serta{' '}
                      <Link to="/partners/legal/terms" className="font-semibold text-[#6B1D2F] underline">
                        Ketentuan Partner Hub
                      </Link>
                      .
                    </>
                  ) : (
                    <>
                      I confirm submitted data is accurate and agree to the{' '}
                      <Link to="/partners/legal/privacy" className="font-semibold text-[#6B1D2F] underline">
                        Privacy Notice
                      </Link>{' '}
                      and{' '}
                      <Link to="/partners/legal/terms" className="font-semibold text-[#6B1D2F] underline">
                        Partner Terms
                      </Link>
                      .
                    </>
                  )}
                </span>
              </label>

              {submitMessage && <p className="text-xs font-medium text-red-700 dark:text-red-400">{submitMessage}</p>}
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="flex items-center justify-between border-t border-[#E5E2DC] pt-5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C1C1E] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>{isId ? 'Sebelumnya' : 'Previous'}</span>
            </button>

            {step < 6 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(6, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422]"
              >
                <span>{isId ? 'Lanjut' : 'Continue'}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!validation.canSubmit}
                className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-6 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] disabled:opacity-45"
              >
                <span>{isId ? 'Kirim Pengajuan Mitra' : 'Submit Application'}</span>
                <CheckCircle2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
