import React, { useMemo, useState } from 'react';
import { Search, Calculator, ArrowRight, MessageCircle, Mail, UserPlus } from 'lucide-react';
import type { RfqRecord, RfqStatus } from '../../types/domain';
import { canTransitionRfqStatus } from '../../utils/workflowRules';
import { buildMailtoUrl, buildWhatsAppUrl } from '../../utils/catalogPricing';

interface Props {
  rfqs: RfqRecord[];
  onTransitionStatus: (recordId: string, nextStatus: RfqStatus) => void;
  onOpenCosting: (commodityId: string, quantityMt: number, rfqId: string) => void;
  onSaveBuyerContact?: (rfq: RfqRecord) => void;
}

const STATUS_LABELS: Record<RfqStatus, string> = {
  new: 'New',
  ai_triaged: 'AI Triaged',
  costing: 'Costing',
  pending_approval: 'Pending Approval',
  quoted: 'Quoted',
  won: 'Won',
  closed: 'Closed',
};

const ALL_STATUSES: Array<'all' | RfqStatus> = [
  'all',
  'new',
  'ai_triaged',
  'costing',
  'pending_approval',
  'quoted',
  'won',
  'closed',
];

export const RfqManagementView: React.FC<Props> = ({
  rfqs,
  onTransitionStatus,
  onOpenCosting,
  onSaveBuyerContact,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RfqStatus>('all');
  const [selectedId, setSelectedId] = useState<string>(rfqs[0]?.recordId ?? '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rfqs.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.recordId.toLowerCase().includes(q) ||
        r.companyName.toLowerCase().includes(q) ||
        r.commodityName.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q)
      );
    });
  }, [rfqs, query, statusFilter]);

  const selected = filtered.find((r) => r.recordId === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">WB_OPERATIONAL · RFQs</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            RFQ Pipeline Management
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <label htmlFor="rfq-search" className="sr-only">
            Search RFQs
          </label>
          <input
            id="rfq-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, buyer, commodity..."
            className="w-full rounded-sm border border-[#0E1525]/15 bg-white py-2 pl-9 pr-3 text-xs text-[#0E1525] placeholder:text-[#64748B] focus:border-[#B89348] focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter RFQs by status">
        {ALL_STATUSES.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(st)}
              className={`rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#0B1220] text-[#F8F8F6]'
                  : 'text-[#475569] hover:bg-[#0E1525]/5 hover:text-[#0E1525]'
              }`}
            >
              {st === 'all' ? 'All' : STATUS_LABELS[st]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Table */}
        <div className="clean-scroll overflow-x-auto rounded-sm border border-[#0E1525]/12 bg-white lg:col-span-8">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#0E1525]/10 bg-[#F8F8F6] text-[#64748B]">
                <th className="py-3 px-4 font-semibold">Record ID</th>
                <th className="py-3 px-3 font-semibold">Buyer & Origin</th>
                <th className="py-3 px-3 font-semibold">Commodity</th>
                <th className="py-3 px-3 text-right font-semibold">Volume</th>
                <th className="py-3 px-3 font-semibold">Term</th>
                <th className="py-3 px-4 font-semibold">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0E1525]/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#64748B]">
                    No RFQs match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((rfq) => {
                  const isSel = selected?.recordId === rfq.recordId;
                  return (
                    <tr
                      key={rfq.recordId}
                      onClick={() => setSelectedId(rfq.recordId)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-[#0B1220]/[0.04]' : 'hover:bg-[#F8F8F6]'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-medium text-[#7A1F33]">
                        {rfq.recordId}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-[#0B1220]">{rfq.companyName}</p>
                        <p className="text-[11px] text-[#64748B]">{rfq.country}</p>
                      </td>
                      <td className="py-3.5 px-3 text-[#334155]">{rfq.commodityName}</td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#0B1220]">
                        {rfq.quantityMt} MT
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[#475569]">{rfq.incoterm}</td>
                      <td className="py-3.5 px-4 font-medium text-[#0B1220]">
                        {STATUS_LABELS[rfq.status]}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Selected RFQ Inspector */}
        <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-6 lg:col-span-4">
          {!selected ? (
            <p className="text-sm text-[#64748B]">Select an RFQ record to inspect details.</p>
          ) : (
            <div className="space-y-4">
              <div className="border-b border-[#0E1525]/10 pb-4">
                <p className="font-mono text-xs text-[#7A1F33]">
                  {selected.recordId} · v{selected.version}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#0B1220]">
                  {selected.companyName}
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  {selected.contactName} · {selected.email}
                </p>
              </div>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Commodity</dt>
                  <dd className="text-right font-medium text-[#0E1525]">{selected.commodityName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Volume / Term</dt>
                  <dd className="font-mono text-[#0E1525] tabular-nums">
                    {selected.quantityMt} MT · {selected.incoterm}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Destination Port</dt>
                  <dd className="text-right text-[#0E1525]">{selected.destinationPort}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Target Delivery</dt>
                  <dd className="font-mono text-[#0E1525]">{selected.targetDelivery}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Record Source</dt>
                  <dd className="font-mono text-[#475569]">{selected.source}</dd>
                </div>
              </dl>

              {selected.notes && (
                <div className="rounded-sm bg-[#F8F8F6] p-3 text-xs leading-relaxed text-[#334155]">
                  {selected.notes}
                </div>
              )}

              <div className="border-t border-[#0E1525]/10 pt-4">
                <label
                  htmlFor="rfq-stage-select"
                  className="block text-[11px] font-semibold text-[#64748B]"
                >
                  Advance Workflow Stage
                </label>
                <select
                  id="rfq-stage-select"
                  value={selected.status}
                  onChange={(e) => onTransitionStatus(selected.recordId, e.target.value as RfqStatus)}
                  className="mt-1.5 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs font-medium text-[#0E1525] focus:border-[#B89348] focus:outline-none"
                >
                  {(Object.keys(STATUS_LABELS) as RfqStatus[]).map((st) => (
                    <option
                      key={st}
                      value={st}
                      disabled={!canTransitionRfqStatus(selected.status, st)}
                    >
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenCosting(selected.commodityId, selected.quantityMt, selected.recordId)
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B1220] px-4 py-2.5 text-xs font-semibold text-[#F8F8F6] hover:bg-[#131D31] transition-colors"
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Calculate {selected.incoterm} Costing</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <div className="flex flex-wrap gap-2 border-t border-[#0E1525]/10 pt-3">
                {buildWhatsAppUrl(
                  selected.phone,
                  `Halo ${selected.contactName} (${selected.companyName}), menindaklanjuti RFQ ${selected.recordId} untuk ${selected.commodityName} (${selected.quantityMt} MT ${selected.incoterm}).`
                ) && (
                  <a
                    href={
                      buildWhatsAppUrl(
                        selected.phone,
                        `Halo ${selected.contactName} (${selected.companyName}), menindaklanjuti RFQ ${selected.recordId} untuk ${selected.commodityName} (${selected.quantityMt} MT ${selected.incoterm}).`
                      ) ?? '#'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-sm bg-[#15803D] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#166534]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WA Buyer</span>
                  </a>
                )}
                {buildMailtoUrl(
                  selected.email,
                  `COMOVIA® — Follow-up ${selected.recordId}`,
                  `Halo ${selected.contactName},\n\nKami menindaklanjuti RFQ ${selected.recordId} (${selected.commodityName}, ${selected.quantityMt} MT ${selected.incoterm}).`
                ) && (
                  <a
                    href={
                      buildMailtoUrl(
                        selected.email,
                        `COMOVIA® — Follow-up ${selected.recordId}`,
                        `Halo ${selected.contactName},\n\nKami menindaklanjuti RFQ ${selected.recordId} (${selected.commodityName}, ${selected.quantityMt} MT ${selected.incoterm}).`
                      ) ?? '#'
                    }
                    className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 px-3 py-1.5 text-[11px] font-medium text-[#0B1220] hover:bg-[#F5F6F8]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Email</span>
                  </a>
                )}
                {onSaveBuyerContact && (
                  <button
                    type="button"
                    onClick={() => onSaveBuyerContact(selected)}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#7A1F33]/30 px-3 py-1.5 text-[11px] font-medium text-[#7A1F33] hover:bg-[#7A1F33]/5"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Simpan Kontak</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
