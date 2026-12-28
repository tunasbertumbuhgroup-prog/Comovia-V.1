import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck,
  MapPin,
  Plus,
  Shield,
  Users,
} from 'lucide-react';
import type {
  HubCatalogueProduct,
  HubConversation,
  HubOrderRecord,
  HubQuotationVersion,
  HubRfqInvitation,
  HubSupportTicket,
  OperatingLocation,
  PartnerDocumentRecord,
  PartnerOrganization,
  PartnerTeamMember,
  SupplierPriceOffer,
  SupplierTeamRole,
  VerificationDecisionRecord,
} from '../../types/partnerHub';
import type { PartnerHubCopy } from '../../i18n/partnerHubText';
import { validateOnboardingDraft } from '../../utils/partnerHub/onboardingRules';
import { authorizePartnerAction } from '../../utils/partnerHub/stateMachines';

interface OverviewProps {
  pt: PartnerHubCopy;
  org: PartnerOrganization;
  memberRole: SupplierTeamRole;
  docs: PartnerDocumentRecord[];
  products: HubCatalogueProduct[];
  offers: SupplierPriceOffer[];
  rfqs: HubRfqInvitation[];
  quotes: HubQuotationVersion[];
  orders: HubOrderRecord[];
  tickets: HubSupportTicket[];
  conversations: HubConversation[];
  decisions: VerificationDecisionRecord[];
}

export const PartnerHubOverviewView: React.FC<OverviewProps> = ({
  pt,
  org,
  memberRole,
  docs,
  products,
  offers,
  rfqs,
  quotes,
  orders,
  tickets,
  conversations,
  decisions,
}) => {
  const isId = pt.isId;

  const essentialPct = useMemo(() => {
    const res = validateOnboardingDraft({
      legalName: org.legalName,
      organizationType: org.organizationType,
      categories: org.categories,
      country: org.country,
      businessAddress: org.businessAddress,
      primaryContactName: org.primaryContactName,
      primaryEmail: org.primaryEmail,
      primaryPhone: org.primaryPhone,
      taxIdentifier: org.taxIdentifier,
      locations: org.locations,
      uploadedDocumentTypes: docs.map((d) => d.documentType),
      consentAccepted: true,
    });
    return res.essentialCompletenessPct;
  }, [org, docs]);

  const revisionAlerts = useMemo(
    () =>
      decisions
        .filter((d) => d.organizationId === org.id && d.toStatus === 'NEEDS_REVISION')
        .flatMap((d) => d.revisions ?? [])
        .filter((r) => !r.resolvedAt),
    [decisions, org.id]
  );

  const expiringOrRevisionDocs = docs.filter(
    (d) => d.verificationStatus === 'REVISION_REQUIRED' || d.verificationStatus === 'EXPIRED'
  );

  const canSeePrices = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'submit_private_price',
  }).allowed || memberRole === 'finance';

  const canSeeCatalogue = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'manage_catalogue_drafts',
  }).allowed;

  const canSeeLogistics = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'update_order_logistics',
  }).allowed;

  return (
    <div className="space-y-6">
      {/* Header Summary Strip */}
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B1D2F]">
              {org.categories.map((c) => pt.categories[c].label).join(' · ')}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#1C1C1E]">
              {org.tradingName || org.legalName}
            </h1>
            <p className="mt-1 text-xs text-[#5A5A60]">
              {org.legalName} · {pt.orgTypes[org.organizationType]} · {org.country} ·{' '}
              <span className="font-semibold text-[#1C1C1E]">
                {isId ? 'Peran Aktif' : 'Active Role'}: {pt.teamRoles[memberRole].label}
              </span>
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-1">
            <span className="text-[11px] uppercase tracking-[0.08em] text-[#5A5A60]">
              {isId ? 'Status Kemitraan' : 'Partnership Status'}
            </span>
            <span className="font-mono text-sm font-semibold text-[#6B1D2F]">
              {pt.appStatuses[org.applicationStatus]}
            </span>
            <Link to="/hub/verification" className="text-xs font-semibold text-[#6B1D2F] hover:underline">
              {isId ? 'Lihat Detail Status →' : 'View Verification Tracker →'}
            </Link>
          </div>
        </div>

        {revisionAlerts.length > 0 && (
          <div className="mt-5 flex flex-col justify-between gap-3 rounded-sm border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">
                  {isId ? 'Permintaan Revisi Dokumen Terarah' : 'Targeted Revision Requested'}
                </p>
                <p className="mt-0.5 text-amber-900">{revisionAlerts[0].explanation}</p>
              </div>
            </div>
            <Link
              to="/hub/verification"
              className="shrink-0 rounded-sm bg-[#6B1D2F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#521422]"
            >
              {isId ? 'Perbaiki Sekarang' : 'Resolve Revision'}
            </Link>
          </div>
        )}
      </div>

      {/* Role- & Status-Aware Dashboard Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-5 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#5A5A60]">
              {isId ? 'Kelengkapan Data Esensial' : 'Essential Completeness'}
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1C1C1E]">
              {essentialPct}%
            </p>
            <p className="mt-1 text-xs text-[#5A5A60]">
              {isId
                ? 'Hanya menghitung kolom wajib sesuai jenis usaha Anda.'
                : 'Counts only mandatory fields for your entity type.'}
            </p>
          </div>
          <Link to="/hub/company" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline">
            <span>{isId ? 'Kelola Profil & Lokasi' : 'Manage Company & Locations'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-5 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#5A5A60]">
              {isId ? 'Peringatan Dokumen' : 'Document Alerts'}
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1C1C1E]">
              {expiringOrRevisionDocs.length}
            </p>
            <p className="mt-1 text-xs text-[#5A5A60]">
              {expiringOrRevisionDocs.length > 0
                ? expiringOrRevisionDocs.map((d) => d.fileName).join(', ')
                : isId
                ? 'Seluruh dokumen utama bersih/terverifikasi.'
                : 'No missing or expired required documents.'}
            </p>
          </div>
          <Link to="/hub/documents" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline">
            <span>{isId ? 'Buka Pusat Dokumen' : 'Open Document Center'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {canSeeCatalogue && (
          <div className="rounded-sm border border-[#E5E2DC] bg-white p-5 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#5A5A60]">
                {isId ? 'Ringkasan Katalog' : 'Catalogue Summary'}
              </p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1C1C1E]">
                {products.length}
              </p>
              <p className="mt-1 text-xs text-[#5A5A60]">
                {products.filter((p) => p.state === 'APPROVED_INTERNAL' || p.state === 'PUBLISHED').length}{' '}
                {isId ? 'disetujui' : 'approved'} ·{' '}
                {products.filter((p) => p.state === 'SUBMITTED' || p.state === 'INTERNAL_REVIEW').length}{' '}
                {isId ? 'ditinjau' : 'in review'} ·{' '}
                {products.filter((p) => p.state === 'DRAFT' || p.state === 'SUPPLIER_REVIEW').length}{' '}
                {isId ? 'draf' : 'draft'}
              </p>
            </div>
            <Link to="/hub/catalogue" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline">
              <span>{isId ? 'Kelola Katalog Produk' : 'Manage Catalogue'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {canSeePrices && (
          <div className="rounded-sm border border-[#E5E2DC] bg-white p-5 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#5A5A60]">
                {isId ? 'Penawaran Harga Privat & RFQ' : 'Private Offers & RFQs'}
              </p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1C1C1E]">
                {offers.length} / {rfqs.length}
              </p>
              <p className="mt-1 text-xs text-[#5A5A60]">
                {quotes.length} {isId ? 'kuotasi tercatat · isolasi harga aktif' : 'submitted quotes · strictly private'}
              </p>
            </div>
            <div className="mt-4 flex gap-4 text-xs font-semibold text-[#6B1D2F]">
              <Link to="/hub/offers" className="hover:underline">{isId ? 'Harga Privat' : 'Private Offers'}</Link>
              <Link to="/hub/rfqs" className="hover:underline">{isId ? 'Kotak RFQ' : 'RFQ Inbox'}</Link>
            </div>
          </div>
        )}

        {canSeeLogistics && (
          <div className="rounded-sm border border-[#E5E2DC] bg-white p-5 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#5A5A60]">
                {isId ? 'Order Aktif Ditugaskan' : 'Assigned Active Orders'}
              </p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1C1C1E]">
                {orders.length}
              </p>
              <p className="mt-1 text-xs text-[#5A5A60]">
                {orders[0]?.orderNumber || (isId ? 'Belum ada PO aktif' : 'No assigned orders yet')}
              </p>
            </div>
            <Link to="/hub/orders" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline">
              <span>{isId ? 'Lihat Pengiriman & Mutu' : 'Open Orders & Logistics'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-5 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#5A5A60]">
              {isId ? 'Pesan & Tiket Dukungan' : 'Messages & Support'}
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1C1C1E]">
              {conversations.length} / {tickets.length}
            </p>
            <p className="mt-1 text-xs text-[#5A5A60]">
              {isId ? 'Percakapan terlingkup organisasi & tiket aktif' : 'Scoped conversations & open tickets'}
            </p>
          </div>
          <Link to="/hub/support" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline">
            <span>{isId ? 'Buka Pusat Dukungan' : 'Open Support Center'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Announcements */}
      <div className="rounded-sm border border-[#E5E2DC] bg-[#F4F2ED] p-5">
        <p className="text-xs font-semibold text-[#1C1C1E]">
          {isId ? 'Pengumuman Mitra COMOVIA' : 'Partner Announcements'}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-[#5A5A60]">
          {isId
            ? 'Alokasi pengadaan Q1 2027 untuk Kopi Arabika/Robusta Muria, Gula Kelapa Organik, dan VCO kini menerima penawaran harga Mode Dasar (harga final + mata uang + satuan) secara rahasia.'
            : 'Q1 2027 sourcing cycles for Mount Muria Coffee, Organic Coconut Sugar, and Virgin Coconut Oil are open using Basic Private Price submissions.'}
        </p>
      </div>
    </div>
  );
};

interface CompanyTeamProps {
  pt: PartnerHubCopy;
  mode: 'company' | 'team';
  org: PartnerOrganization;
  memberRole: SupplierTeamRole;
  members: PartnerTeamMember[];
  onUpdateOrg: (patch: Partial<PartnerOrganization>) => void;
  onAddLocation: (loc: OperatingLocation) => void;
  onInviteMember: (payload: { name: string; email: string; role: SupplierTeamRole }) => void;
  onRevokeMember: (memberId: string) => void;
  onTransferOwnership: (targetMemberId: string) => void;
}

export const PartnerHubCompanyAndTeamView: React.FC<CompanyTeamProps> = ({
  pt,
  mode,
  org,
  memberRole,
  members,
  onUpdateOrg,
  onAddLocation,
  onInviteMember,
  onRevokeMember,
  onTransferOwnership,
}) => {
  const isId = pt.isId;
  const [locName, setLocName] = useState('');
  const [locCity, setLocCity] = useState('');
  const [locType, setLocType] = useState<OperatingLocation['locationType']>('warehouse');
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<SupplierTeamRole>('sales_commercial');
  const [feedback, setFeedback] = useState('');

  const canEditCompany = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'edit_company_profile',
  }).allowed;

  const canManageTeam = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'manage_team_invitations',
  }).allowed;

  const isOwner = memberRole === 'organization_owner';

  if (mode === 'company') {
    return (
      <div className="space-y-6">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#6B1D2F]" />
              <h2 className="font-display text-2xl font-semibold">
                {isId ? 'Profil Perusahaan & Kategori Usaha' : 'Company Profile & Multi-Category Scope'}
              </h2>
            </div>
            {!canEditCompany && (
              <span className="text-[11px] font-medium text-amber-800">
                {isId ? 'Mode Baca Saja untuk peran Anda' : 'Read-only for your role'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label className="font-semibold text-[#1C1C1E]">{isId ? 'Nama Resmi' : 'Legal Name'}</label>
              <input
                type="text"
                disabled={!canEditCompany}
                value={org.legalName}
                onChange={(e) => onUpdateOrg({ legalName: e.target.value })}
                className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm disabled:bg-[#FAF9F6]"
              />
            </div>
            <div>
              <label className="font-semibold text-[#1C1C1E]">{isId ? 'Nama Dagang' : 'Trading Name'}</label>
              <input
                type="text"
                disabled={!canEditCompany}
                value={org.tradingName || ''}
                onChange={(e) => onUpdateOrg({ tradingName: e.target.value })}
                className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm disabled:bg-[#FAF9F6]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-semibold text-[#1C1C1E]">{isId ? 'Deskripsi Singkat Usaha' : 'Business Summary'}</label>
              <textarea
                rows={2}
                disabled={!canEditCompany}
                value={org.businessDescription || ''}
                onChange={(e) => onUpdateOrg({ businessDescription: e.target.value })}
                className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm disabled:bg-[#FAF9F6]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
            <MapPin className="h-4 w-4 text-[#6B1D2F]" />
            <h3 className="font-display text-xl font-semibold">
              {isId ? `Lokasi Operasional (${org.locations.length})` : `Operating Locations (${org.locations.length})`}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {org.locations.map((loc) => (
              <div key={loc.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-3.5 text-xs">
                <p className="font-semibold text-[#1C1C1E]">{loc.name}</p>
                <p className="mt-0.5 text-[#5A5A60]">
                  {loc.locationType.toUpperCase()} · {loc.regionCity} ({loc.country})
                </p>
                {loc.facilityCapability && <p className="mt-1 text-[11px] text-[#5A5A60]">{loc.facilityCapability}</p>}
              </div>
            ))}
          </div>

          {canEditCompany && (
            <div className="border-t border-[#E5E2DC] pt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                value={locName}
                onChange={(e) => setLocName(e.target.value)}
                placeholder={isId ? 'Nama Lokasi Baru' : 'New Location Name'}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              />
              <select
                value={locType}
                onChange={(e) => setLocType(e.target.value as OperatingLocation['locationType'])}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              >
                <option value="warehouse">{isId ? 'Gudang' : 'Warehouse'}</option>
                <option value="factory">{isId ? 'Pabrik' : 'Factory'}</option>
                <option value="farm">{isId ? 'Kebun' : 'Farm'}</option>
                <option value="port">{isId ? 'Pelabuhan' : 'Port Hub'}</option>
              </select>
              <input
                type="text"
                value={locCity}
                onChange={(e) => setLocCity(e.target.value)}
                placeholder={isId ? 'Kota / Wilayah' : 'City / Region'}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!locName.trim() || !locCity.trim()) return;
                  onAddLocation({
                    id: `LOC-${Date.now().toString(36).toUpperCase()}`,
                    name: locName.trim(),
                    locationType: locType,
                    country: org.country,
                    regionCity: locCity.trim(),
                  });
                  setLocName('');
                  setLocCity('');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#521422]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isId ? 'Tambah Lokasi' : 'Add Location'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-semibold">
              {isId ? 'Manajemen Tim & Peran Organisasi (RBAC)' : 'Team Members & Organization Roles'}
            </h2>
          </div>
          <span className="text-xs text-[#5A5A60]">
            {isId ? '8 peran terpisah dengan hak akses paling minimal' : '8 granular least-privilege roles'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[#5A5A60]">
                <th className="py-2 pr-4 font-semibold">{isId ? 'Nama' : 'Member'}</th>
                <th className="py-2 pr-4 font-semibold">Email</th>
                <th className="py-2 pr-4 font-semibold">{isId ? 'Peran' : 'Role'}</th>
                <th className="py-2 pr-4 font-semibold">Status</th>
                <th className="py-2 text-right font-semibold">{isId ? 'Tindakan' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pr-4 font-semibold text-[#1C1C1E]">{m.name}</td>
                  <td className="py-2.5 pr-4 text-[#5A5A60]">{m.email}</td>
                  <td className="py-2.5 pr-4">
                    <span className="font-medium text-[#1C1C1E]">{pt.teamRoles[m.role].label}</span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono uppercase text-[11px]">{m.status}</td>
                  <td className="py-2.5 text-right space-x-3">
                    {isOwner && m.status === 'active' && m.role !== 'organization_owner' && (
                      <button
                        type="button"
                        onClick={() => {
                          onTransferOwnership(m.id);
                          setFeedback(
                            isId
                              ? `Kepemilikan organisasi dipindahkan dengan pencatatan audit ke ${m.name}.`
                              : `Audited ownership transfer completed to ${m.name}.`
                          );
                        }}
                        className="text-[11px] font-semibold text-[#6B1D2F] hover:underline"
                      >
                        {isId ? 'Alihkan Owner' : 'Transfer Owner'}
                      </button>
                    )}
                    {canManageTeam && m.status !== 'revoked' && m.role !== 'organization_owner' && (
                      <button
                        type="button"
                        onClick={() => onRevokeMember(m.id)}
                        className="text-[11px] font-medium text-red-700 hover:underline"
                      >
                        {isId ? 'Cabut Akses' : 'Revoke'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {canManageTeam && (
          <div className="border-t border-[#E5E2DC] pt-4 space-y-3">
            <p className="text-xs font-semibold text-[#1C1C1E]">
              {isId ? 'Undang Anggota Tim Melalui Email Terverifikasi' : 'Invite Team Member'}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder={isId ? 'Nama Anggota' : 'Full Name'}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              />
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="email@perusahaan.com"
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as SupplierTeamRole)}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
              >
                {(Object.keys(pt.teamRoles) as SupplierTeamRole[])
                  .filter((r) => isOwner || r !== 'organization_owner')
                  .map((r) => (
                    <option key={r} value={r}>
                      {pt.teamRoles[r].label}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!inviteName.trim() || !inviteEmail.includes('@')) return;
                  onInviteMember({ name: inviteName.trim(), email: inviteEmail.trim(), role: inviteRole });
                  setInviteName('');
                  setInviteEmail('');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#521422]"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>{isId ? 'Kirim Undangan' : 'Send Invite'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
