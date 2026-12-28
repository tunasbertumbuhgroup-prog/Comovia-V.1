import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { CommoditySpec, SupplierRecord, SupplierVerificationTier } from '../../types/domain';

interface Props {
  suppliers: SupplierRecord[];
  commodities: CommoditySpec[];
  onAddSupplier: (payload: {
    companyName: string;
    originRegion: string;
    commodityIds: string[];
    verificationTier: SupplierVerificationTier;
    monthlyCapacityMt: number;
    leadTimeDays: number;
    contactPerson: string;
    notes: string;
  }) => void;
}

const TIER_LABEL: Record<SupplierVerificationTier, string> = {
  verified_audit: 'Verified Audit',
  provisional: 'Provisional',
  pending_review: 'Pending Review',
};

export const SupplierManagementView: React.FC<Props> = ({
  suppliers,
  commodities,
  onAddSupplier,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [originRegion, setOriginRegion] = useState('');
  const [commodityId, setCommodityId] = useState(commodities[0]?.id ?? 'muria-coffee');
  const [monthlyCapacityMt, setMonthlyCapacityMt] = useState('25');
  const [leadTimeDays, setLeadTimeDays] = useState('15');
  const [contactPerson, setContactPerson] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !originRegion.trim() || !contactPerson.trim()) {
      setError('Company name, origin region, and contact person are required.');
      return;
    }
    onAddSupplier({
      companyName: companyName.trim(),
      originRegion: originRegion.trim(),
      commodityIds: [commodityId],
      verificationTier: 'pending_review',
      monthlyCapacityMt: Math.max(1, Number(monthlyCapacityMt) || 1),
      leadTimeDays: Math.max(1, Number(leadTimeDays) || 1),
      contactPerson: contactPerson.trim(),
      notes: notes.trim(),
    });
    setCompanyName('');
    setOriginRegion('');
    setContactPerson('');
    setNotes('');
    setError('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">WB_OPERATIONAL · Suppliers</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            Supplier & Cooperative Registry
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-sm bg-[#7A1F33] px-4 py-2.5 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41] transition-colors whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Supplier</span>
        </button>
      </div>

      <div className="clean-scroll overflow-x-auto rounded-sm border border-[#0E1525]/12 bg-white">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#0E1525]/10 bg-[#F8F8F6] text-[#64748B]">
              <th className="py-3 px-4 font-semibold">Supplier ID</th>
              <th className="py-3 px-3 font-semibold">Entity & Origin</th>
              <th className="py-3 px-3 font-semibold">Commodities</th>
              <th className="py-3 px-3 text-right font-semibold">Monthly Cap.</th>
              <th className="py-3 px-3 text-right font-semibold">Lead Time</th>
              <th className="py-3 px-3 font-semibold">Tier</th>
              <th className="py-3 px-4 font-semibold">QC Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0E1525]/10">
            {suppliers.map((sup) => (
              <tr key={sup.recordId} className="hover:bg-[#F8F8F6]">
                <td className="py-3.5 px-4 font-mono font-medium text-[#7A1F33]">
                  {sup.recordId}
                </td>
                <td className="py-3.5 px-3">
                  <p className="font-semibold text-[#0B1220]">{sup.companyName}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {sup.originRegion} · {sup.contactPerson}
                  </p>
                </td>
                <td className="py-3.5 px-3 text-[#334155]">
                  {sup.commodityIds
                    .map((id) => commodities.find((c) => c.id === id)?.shortName ?? id)
                    .join(', ')}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#0B1220]">
                  {sup.monthlyCapacityMt} MT
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#475569]">
                  {sup.leadTimeDays} days
                </td>
                <td className="py-3.5 px-3 font-medium text-[#0B1220]">
                  {TIER_LABEL[sup.verificationTier]}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`font-medium ${
                      sup.qcStatus === 'passed'
                        ? 'text-[#15803D]'
                        : sup.qcStatus === 'hold'
                        ? 'text-[#B91C1C]'
                        : 'text-[#B45309]'
                    }`}
                  >
                    {sup.qcStatus === 'passed'
                      ? 'Passed'
                      : sup.qcStatus === 'hold'
                      ? 'Hold'
                      : 'Inspection Due'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C16]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add new supplier record"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-sm border border-[#0E1525]/15 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0E1525]/10 pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
                Register Supplier (Pending Review)
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[#64748B] hover:text-[#0B1220]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <p className="mt-3 text-xs text-[#B91C1C]" role="alert">
                {error}
              </p>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="sup-name" className="block text-xs font-semibold text-[#0E1525]">
                  Company / Cooperative Name *
                </label>
                <input
                  id="sup-name"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sup-origin" className="block text-xs font-semibold text-[#0E1525]">
                    Origin Region *
                  </label>
                  <input
                    id="sup-origin"
                    type="text"
                    value={originRegion}
                    onChange={(e) => setOriginRegion(e.target.value)}
                    placeholder="e.g. Pati, Central Java"
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="sup-contact" className="block text-xs font-semibold text-[#0E1525]">
                    Contact Person *
                  </label>
                  <input
                    id="sup-contact"
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="sup-cmd" className="block text-xs font-semibold text-[#0E1525]">
                    Primary Commodity
                  </label>
                  <select
                    id="sup-cmd"
                    value={commodityId}
                    onChange={(e) => setCommodityId(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-2 py-2 text-xs"
                  >
                    {commodities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sup-cap" className="block text-xs font-semibold text-[#0E1525]">
                    Cap. (MT/mo)
                  </label>
                  <input
                    id="sup-cap"
                    type="number"
                    min="1"
                    value={monthlyCapacityMt}
                    onChange={(e) => setMonthlyCapacityMt(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="sup-lead" className="block text-xs font-semibold text-[#0E1525]">
                    Lead (days)
                  </label>
                  <input
                    id="sup-lead"
                    type="number"
                    min="1"
                    value={leadTimeDays}
                    onChange={(e) => setLeadTimeDays(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="sup-notes" className="block text-xs font-semibold text-[#0E1525]">
                  Notes
                </label>
                <textarea
                  id="sup-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-sm border border-[#0E1525]/20 px-4 py-2 text-xs font-semibold text-[#0E1525]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-sm bg-[#7A1F33] px-5 py-2 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41]"
              >
                Save Supplier
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
