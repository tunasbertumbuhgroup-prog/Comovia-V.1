import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileSignature,
  Globe2,
  PackageCheck,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type { PartnerHubStateSnapshot } from '../../utils/partnerHub/partnerHubSeed';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPartnerHubText } from '../../i18n/partnerHubText';
import {
  checkSeparationOfDuties,
  evaluateComparabilityAndNormalize,
  flagBenchmarkOutliers,
} from '../../utils/partnerHub/stateMachines';
import type { SupplierApplicationStatus } from '../../types/partnerHub';

export type InternalHubTab =
  | 'suppliers'
  | 'catalogue'
  | 'commercial'
  | 'contracts'
  | 'governance';

interface ConsoleProps {
  hubState: PartnerHubStateSnapshot;
  initialSubTab?: InternalHubTab;
  onDecideSupplierStatus: (payload: {
    orgId: string;
    nextStatus: SupplierApplicationStatus;
    reasonCode: string;
    explanation: string;
    targetDoc?: string;
  }) => void;
  onApproveCatalogueProduct: (productId: string, publishToPublic: boolean) => void;
  onGenerateAgreementDraft: (orgId: string) => void;
}

export const PartnerHubInternalConsoleView: React.FC<ConsoleProps> = ({
  hubState,
  initialSubTab = 'suppliers',
  onDecideSupplierStatus,
  onApproveCatalogueProduct,
  onGenerateAgreementDraft,
}) => {
  const { activeLanguage } = useLanguage();
  const pt = getPartnerHubText(activeLanguage.baseCode);
  const isId = pt.isId;

  const [tab, setTab] = useState<InternalHubTab>(initialSubTab);
  const [targetDoc, setTargetDoc] = useState('origin_facility_photo');
  const [revisionReason, setRevisionReason] = useState('');
  const [sodWarning, setSodWarning] = useState('');
  const [targetBenchUnit, setTargetBenchUnit] = useState('kg');

  const benchmarkRows = useMemo(() => {
    const orgLookup = new Map(hubState.organizations.map((o) => [o.id, o.tradingName || o.legalName]));
    const normalized = hubState.priceOffers.map((offer) =>
      evaluateComparabilityAndNormalize(
        offer,
        targetBenchUnit,
        'FOB',
        orgLookup.get(offer.organizationId) || offer.organizationId
      )
    );
    return flagBenchmarkOutliers(normalized);
  }, [hubState.priceOffers, hubState.organizations, targetBenchUnit]);

  const subTabs: Array<{ id: InternalHubTab; label: string; icon: React.ReactNode }> = [
    { id: 'suppliers', label: isId ? 'Antrean Verifikasi Mitra' : 'Verification Queue', icon: <ClipboardCheck className="h-3.5 w-3.5" /> },
    { id: 'contracts', label: isId ? 'Perjanjian & E-Sign' : 'Agreements & E-Sign', icon: <FileSignature className="h-3.5 w-3.5" /> },
    { id: 'catalogue', label: isId ? 'Validasi & Publikasi Katalog' : 'Catalogue Publication Gate', icon: <PackageCheck className="h-3.5 w-3.5" /> },
    { id: 'commercial', label: isId ? 'Benchmark Harga Privat' : 'Private Price Benchmark', icon: <Scale className="h-3.5 w-3.5" /> },
    { id: 'governance', label: isId ? 'Audit & Tata Kelola' : 'Governance & Audit', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-sm border border-[#0E1525]/10 bg-white p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1F33]">
          COMOVIA Partner Hub · Internal Governance Console
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold text-[#0B1220]">
          {isId ? 'Kendali Verifikasi, Publikasi Katalog & Benchmark Komersial' : 'Verification, Publication Gate & Commercial Benchmarking'}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {subTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-medium ${
                tab === t.id
                  ? 'border-[#7A1F33] bg-[#7A1F33] text-white'
                  : 'border-[#0E1525]/15 bg-[#F8FAFC] text-[#0E1525] hover:border-[#7A1F33]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 1. SUPPLIER VERIFICATION QUEUE */}
      {tab === 'suppliers' && (
        <div className="rounded-sm border border-[#0E1525]/10 bg-white p-6 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E1525]/10 pb-3">
            <h3 className="font-display text-xl font-semibold">
              {isId ? 'Daftar Organisasi Mitra' : 'Partner Organizations Queue'} ({hubState.organizations.length})
            </h3>
            <span className="text-[#475569]">
              {isId ? 'Pemisahan tugas aktif: pengirim draf dilarang menyetujui sendiri' : 'Separation of duties enforced'}
            </span>
          </div>

          {sodWarning && <p className="rounded-sm bg-red-50 p-3 text-red-900 font-medium">{sodWarning}</p>}

          <div className="space-y-3">
            {hubState.organizations.map((org) => (
              <div key={org.id} className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] text-[#7A1F33]">
                      {org.id} · {pt.orgTypes[org.organizationType]} · {org.country}
                    </p>
                    <p className="font-semibold text-[#0B1220] text-sm">{org.legalName}</p>
                    <p className="text-[#475569]">
                      {org.categories.map((c) => pt.categories[c].label).join(' · ')} · {org.primaryContactName} ({org.primaryEmail})
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-[#7A1F33]">{pt.appStatuses[org.applicationStatus]}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#0E1525]/10 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      const sod = checkSeparationOfDuties({
                        submitterUserId: org.primaryEmail,
                        reviewerUserId: 'tunasbertumbuhgroup@gmail.com',
                      });
                      if (!sod.allowed) {
                        setSodWarning(sod.reason || 'Separation of duties violation.');
                        return;
                      }
                      onDecideSupplierStatus({
                        orgId: org.id,
                        nextStatus: 'APPROVED',
                        reasonCode: 'VERIFICATION_PASSED',
                        explanation: 'Dokumen & lokasi operasional terverifikasi lengkap oleh Compliance COMOVIA.',
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-sm bg-[#15803D] px-3 py-1.5 font-semibold text-white hover:bg-[#166534]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isId ? 'Setujui (Approve)' : 'Approve'}</span>
                  </button>

                  <input
                    type="text"
                    value={targetDoc}
                    onChange={(e) => setTargetDoc(e.target.value)}
                    placeholder="target field/doc"
                    className="rounded-sm border border-[#0E1525]/15 bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    value={revisionReason}
                    onChange={(e) => setRevisionReason(e.target.value)}
                    placeholder={isId ? 'Instruksi perbaikan terarah…' : 'Exact revision reason…'}
                    className="min-w-[200px] flex-1 rounded-sm border border-[#0E1525]/15 bg-white px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onDecideSupplierStatus({
                        orgId: org.id,
                        nextStatus: 'NEEDS_REVISION',
                        reasonCode: 'FIELD_CORRECTION_REQUIRED',
                        explanation: revisionReason.trim() || `Perbarui bukti pada ${targetDoc}.`,
                        targetDoc,
                      });
                      setRevisionReason('');
                    }}
                    className="rounded-sm border border-amber-700 px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-50"
                  >
                    {isId ? 'Minta Revisi (AT-04)' : 'Request Revision'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. CONTRACTS & E-SIGNATURE ROUTING */}
      {tab === 'contracts' && (
        <div className="rounded-sm border border-[#0E1525]/10 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-display text-xl font-semibold border-b border-[#0E1525]/10 pb-3">
            {isId ? 'Kontrol Perjanjian & Penerbitan Draf' : 'Controlled Agreement Templates & Signatory Routing'}
          </h3>
          {hubState.organizations
            .filter((o) => o.applicationStatus === 'APPROVED' || o.applicationStatus === 'ACTIVE')
            .map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-3.5">
                <div>
                  <p className="font-semibold text-[#0B1220]">{o.legalName}</p>
                  <p className="text-[#475569]">Status: {pt.appStatuses[o.applicationStatus]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onGenerateAgreementDraft(o.id)}
                  className="rounded-sm bg-[#7A1F33] px-3.5 py-2 font-semibold text-white hover:bg-[#932A41]"
                >
                  {isId ? 'Terbitkan & Tandatangani Internal (Versi Terkunci)' : 'Generate & Sign Internal Version'}
                </button>
              </div>
            ))}
        </div>
      )}

      {/* 3. CATALOGUE VALIDATION & PUBLICATION GATE */}
      {tab === 'catalogue' && (
        <div className="rounded-sm border border-[#0E1525]/10 bg-white p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-[#0E1525]/10 pb-3">
            <h3 className="font-display text-xl font-semibold">
              {isId ? 'Gerbang Validasi & Publikasi Katalog (Internal ≠ Publik)' : 'Catalogue Approval vs Public Publication Gate'}
            </h3>
            <span className="text-[#475569]">
              {isId ? 'Draf AI tidak dapat langsung tayang tanpa 2 tahap persetujuan' : 'Strict 2-step approval & publication'}
            </span>
          </div>

          <div className="space-y-3">
            {hubState.catalogueProducts.map((p) => (
              <div key={p.id} className="flex flex-col justify-between gap-3 rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-[11px] text-[#7A1F33]">
                    {p.id} · Org {p.organizationId} · {pt.catalogueStates[p.state]}
                  </p>
                  <p className="font-semibold text-[#0B1220] text-sm">{p.productMasterName}</p>
                  <p className="text-[#475569]">{p.variantLabel} · {p.originLocation}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(p.state === 'SUBMITTED' || p.state === 'INTERNAL_REVIEW') && (
                    <button
                      type="button"
                      onClick={() => onApproveCatalogueProduct(p.id, false)}
                      className="rounded-sm bg-[#0B1220] px-3 py-1.5 font-semibold text-white"
                    >
                      {isId ? 'Setujui Internal Saja' : 'Approve Internal'}
                    </button>
                  )}
                  {p.state === 'APPROVED_INTERNAL' && (
                    <button
                      type="button"
                      onClick={() => onApproveCatalogueProduct(p.id, true)}
                      className="inline-flex items-center gap-1 rounded-sm bg-[#7A1F33] px-3 py-1.5 font-semibold text-white"
                    >
                      <Globe2 className="h-3.5 w-3.5" />
                      <span>{isId ? 'Publikasikan ke Pembeli' : 'Publish to Buyers'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PRIVATE PRICE BENCHMARK ENGINE (INTERNAL ONLY) */}
      {tab === 'commercial' && (
        <div className="rounded-sm border border-[#0E1525]/10 bg-white p-6 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0E1525]/10 pb-3">
            <div>
              <h3 className="font-display text-xl font-semibold">
                {isId ? 'Matriks Benchmark Harga Privat (Exact / Adjusted / Reference Only)' : 'Internal Commercial Benchmark Matrix'}
              </h3>
              <p className="mt-0.5 text-[#475569]">
                {isId
                  ? 'Hanya terlihat oleh tim komersial/pengadaan internal. Satuan tidak sebanding tidak pernah diberi peringkat setara (AT-11).'
                  : 'Internal commercial access only. Non-comparable units are flagged Reference Only (AT-11).'}
              </p>
            </div>
            <select
              value={targetBenchUnit}
              onChange={(e) => setTargetBenchUnit(e.target.value)}
              className="rounded-sm border border-[#0E1525]/15 px-3 py-1.5"
            >
              <option value="kg">Basis Normalisasi: USD / kg</option>
              <option value="mt">Basis Normalisasi: USD / MT</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#0E1525]/10 text-[#475569]">
                  <th className="py-2 pr-3 font-semibold">{isId ? 'Mitra & Produk' : 'Supplier & Product'}</th>
                  <th className="py-2 pr-3 font-semibold">{isId ? 'Harga Mentah' : 'Raw Offer'}</th>
                  <th className="py-2 pr-3 font-semibold">USD / {targetBenchUnit}</th>
                  <th className="py-2 pr-3 font-semibold">{isId ? 'Tingkat Perbandingan' : 'Comparability Tier'}</th>
                  <th className="py-2 font-semibold">{isId ? 'Asumsi & Sumber Kurs' : 'Assumptions & FX Provenance'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0E1525]/10">
                {benchmarkRows.map((row) => (
                  <tr key={row.offerId}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-[#0B1220]">{row.supplierName}</p>
                      <p className="text-[11px] text-[#475569]">{row.productLabel}</p>
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums">
                      {row.currency} {row.rawPrice.toLocaleString()} / {row.unit}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-semibold tabular-nums text-[#7A1F33]">
                      {row.normalizedUsdPerBaseUnit !== null ? `$${row.normalizedUsdPerBaseUnit.toFixed(2)}` : 'N/A (Non-convertible)'}
                      {row.outlierFlagged && <span className="ml-1.5 text-[10px] text-amber-800">· Outlier</span>}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-semibold">
                      <span
                        className={
                          row.comparabilityTier === 'EXACT_MATCH'
                            ? 'text-emerald-800'
                            : row.comparabilityTier === 'ADJUSTED_MATCH'
                            ? 'text-amber-800'
                            : 'text-red-800'
                        }
                      >
                        {row.comparabilityTier}
                      </span>
                    </td>
                    <td className="py-2.5 text-[11px] text-[#475569]">
                      <p>{row.adjustmentNotes.join(' · ') || 'Identical delivery & currency basis'}</p>
                      <p className="font-mono text-[10px]">{row.fxSourceDate}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. GOVERNANCE AUDIT LOG */}
      {tab === 'governance' && (
        <div className="rounded-sm border border-[#0E1525]/10 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-display text-xl font-semibold border-b border-[#0E1525]/10 pb-3">
            {isId ? 'Catatan Audit Teratribusi (Immutable Audit Log)' : 'Attributed Governance Audit Log'}
          </h3>
          <div className="space-y-2">
            {hubState.auditEvents.map((ev) => (
              <div key={ev.id} className="flex flex-wrap justify-between gap-2 rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-3">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#7A1F33]">
                    {ev.action} · {ev.correlationId}
                  </p>
                  <p className="text-[#0B1220]">{ev.summary}</p>
                  <p className="text-[11px] text-[#475569]">
                    Actor: {ev.actorName} ({ev.actorRole}) · Org {ev.organizationId}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#475569]">{ev.timestamp.slice(0, 19)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
