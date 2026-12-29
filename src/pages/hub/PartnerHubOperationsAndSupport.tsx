import React, { useState } from 'react';
import {
  ClipboardList,
  Lightbulb,
  LifeBuoy,
  MessageSquare,
  ShieldAlert,
  Sliders,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';
import { THEME_PRESETS } from '../../theme/types';
import { ThemeQuickToggle } from '../../components/ThemeQuickToggle';
import type {
  HubConversation,
  HubIdeaSubmission,
  HubOrderRecord,
  HubQuotationVersion,
  HubRfqInvitation,
  HubSupportRequest,
  HubSupportTicket,
  OrderMilestoneState,
  PartnerOrganization,
  QualityIssueCapa,
  SupplierTeamRole,
} from '../../types/partnerHub';
import type { PartnerHubCopy } from '../../i18n/partnerHubText';
import { authorizePartnerAction, validatePriceSubmission } from '../../utils/partnerHub/stateMachines';

interface OperationsProps {
  pt: PartnerHubCopy;
  mode: 'rfqs' | 'orders' | 'quality' | 'messages' | 'support' | 'ideas' | 'performance' | 'settings';
  org: PartnerOrganization;
  memberRole: SupplierTeamRole;
  rfqs: HubRfqInvitation[];
  quotes: HubQuotationVersion[];
  orders: HubOrderRecord[];
  qualityIssues: QualityIssueCapa[];
  conversations: HubConversation[];
  tickets: HubSupportTicket[];
  ideas: HubIdeaSubmission[];
  supportRequests: HubSupportRequest[];
  onSubmitRfqQuote: (payload: {
    rfqId: string;
    finalOfferedPrice: number;
    currency: 'IDR' | 'USD' | 'EUR' | 'SGD';
    priceUnit: string;
    availabilityNote: string;
  }) => void;
  onUpdateOrderMilestone: (orderId: string, milestone: OrderMilestoneState, shipmentRef?: string) => void;
  onRespondCapa: (issueId: string, containment: string, rootCause: string, correctiveAction: string) => void;
  onSendMessage: (conversationId: string, body: string) => void;
  onCreateTicket: (payload: { category: HubSupportTicket['category']; subject: string; description: string }) => void;
  onSubmitIdea: (payload: { submissionType: HubIdeaSubmission['submissionType']; titleOrTopic: string; summary: string; anonymous: boolean }) => void;
  onCreateSupportRequest: (payload: { needType: HubSupportRequest['needType']; shortNeedDescription: string }) => void;
}

export const PartnerHubOperationsAndSupportView: React.FC<OperationsProps> = ({
  pt,
  mode,
  org,
  memberRole,
  rfqs,
  quotes,
  orders,
  qualityIssues,
  conversations,
  tickets,
  ideas,
  supportRequests,
  onSubmitRfqQuote,
  onUpdateOrderMilestone,
  onRespondCapa,
  onSendMessage,
  onCreateTicket,
  onSubmitIdea,
  onCreateSupportRequest,
}) => {
  const isId = pt.isId;
  const { mode: themeMode, resolvedTheme, preset, openStudioModal } = useTheme();
  const activePresetMeta = THEME_PRESETS.find((p) => p.key === preset);

  const [quotePrice, setQuotePrice] = useState('');
  const [quoteCurrency, setQuoteCurrency] = useState<'IDR' | 'USD' | 'EUR' | 'SGD'>('IDR');
  const [quoteNote, setQuoteNote] = useState('');
  const [quoteFeedback, setQuoteFeedback] = useState('');

  const [replyText, setReplyText] = useState('');
  const [ticketCat, setTicketCat] = useState<HubSupportTicket['category']>('documents');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');

  const [ideaType, setIdeaType] = useState<HubIdeaSubmission['submissionType']>('product_idea');
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaSummary, setIdeaSummary] = useState('');
  const [ideaAnon, setIdeaAnon] = useState(false);

  const [needType, setNeedType] = useState<HubSupportRequest['needType']>('equipment');
  const [needDesc, setNeedDesc] = useState('');
  const [needAck, setNeedAck] = useState(false);

  const [capaInputs, setCapaInputs] = useState<Record<string, { cont: string; root: string; act: string }>>({});
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifDigest, setNotifDigest] = useState(false);
  const [pdpRequestSent, setPdpRequestSent] = useState('');

  const canRespondRfq = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'respond_rfq',
  }).allowed;

  const canUpdateLogistics = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'update_order_logistics',
  }).allowed;

  const canRespondQuality = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'respond_quality_capa',
  }).allowed;

  if (mode === 'rfqs') {
    return (
      <div className="space-y-6">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#6B1D2F]" />
              <h2 className="font-display text-2xl font-semibold">
                {isId ? `Kotak Masuk RFQ Terlingkup (${rfqs.length})` : `Scoped RFQ Inbox (${rfqs.length})`}
              </h2>
            </div>
            <span className="text-[11px] text-[#5A5A60]">
              {isId ? 'Hanya RFQ terotorisasi · data kompetitor terisolasi' : 'Invited/qualified RFQs only · zero competitor data'}
            </span>
          </div>

          {rfqs.length === 0 ? (
            <p className="text-xs text-[#5A5A60]">
              {isId ? 'Belum ada undangan RFQ untuk organisasi Anda.' : 'No active RFQ invitations for your organization.'}
            </p>
          ) : (
            rfqs.map((r) => {
              const myQuotes = quotes.filter((q) => q.rfqId === r.id);
              return (
                <div key={r.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-5 space-y-4 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] text-[#6B1D2F]">
                        {r.rfqReference} · Deadline {r.deadlineIso.slice(0, 10)}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[#1C1C1E]">{r.title}</h3>
                      <p className="mt-1 text-[#5A5A60]">{r.specificationSummary}</p>
                      <p className="mt-1 font-medium text-[#1C1C1E]">
                        {r.quantity.toLocaleString()} {r.unit} · {r.destinationPortOrCity}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#6B1D2F]">{r.lifecycle}</span>
                  </div>

                  {myQuotes.length > 0 && (
                    <div className="border-t border-[#E5E2DC] pt-3 space-y-1.5">
                      <p className="font-semibold text-[#1C1C1E]">
                        {isId ? 'Riwayat Versi Kuotasi Anda (Tidak Dapat Ditimpa):' : 'Your Immutable Quote Revisions:'}
                      </p>
                      {myQuotes.map((q) => (
                        <div key={q.id} className="flex flex-wrap justify-between rounded-sm border border-[#E5E2DC] bg-white px-3 py-2">
                          <span className="font-mono font-semibold text-[#6B1D2F]">
                            v{q.version} · {q.currency} {q.finalOfferedPrice.toLocaleString()} / {q.priceUnit}
                          </span>
                          <span className="text-[#5A5A60]">{q.availabilityNote}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {canRespondRfq && (
                    <div className="border-t border-[#E5E2DC] pt-3 space-y-2.5">
                      <p className="font-semibold text-[#1C1C1E]">
                        {isId ? 'Kirim / Revisi Kuotasi (Versi Baru Otomatis)' : 'Submit New Immutable Quote Revision'}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                        <input
                          type="number"
                          value={quotePrice}
                          onChange={(e) => setQuotePrice(e.target.value)}
                          placeholder={isId ? 'Harga Penawaran Final' : 'Final Offered Price'}
                          className="rounded-sm border border-[#E5E2DC] bg-white px-3 py-2 font-mono"
                        />
                        <select
                          value={quoteCurrency}
                          onChange={(e) => setQuoteCurrency(e.target.value as 'IDR' | 'USD' | 'EUR' | 'SGD')}
                          className="rounded-sm border border-[#E5E2DC] bg-white px-3 py-2"
                        >
                          <option value="IDR">IDR / {r.unit}</option>
                          <option value="USD">USD / {r.unit}</option>
                        </select>
                        <input
                          type="text"
                          value={quoteNote}
                          onChange={(e) => setQuoteNote(e.target.value)}
                          placeholder={isId ? 'Kesiapan pasok / jadwal kirim…' : 'Supply readiness / delivery note…'}
                          className="rounded-sm border border-[#E5E2DC] bg-white px-3 py-2"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const num = Number(quotePrice);
                            const v = validatePriceSubmission({
                              catalogueProductId: r.id,
                              finalOfferedPrice: num,
                              currency: quoteCurrency,
                              priceUnit: r.unit,
                              rfqRequiredAdvancedFields: r.requiredAdvancedFields,
                            });
                            if (!v.valid) {
                              setQuoteFeedback(v.errors.join(' '));
                              return;
                            }
                            onSubmitRfqQuote({
                              rfqId: r.id,
                              finalOfferedPrice: num,
                              currency: quoteCurrency,
                              priceUnit: r.unit,
                              availabilityNote: quoteNote.trim() || 'Siap pasok sesuai jadwal RFQ.',
                            });
                            setQuotePrice('');
                            setQuoteNote('');
                            setQuoteFeedback(isId ? 'Revisi kuotasi berhasil direkam.' : 'Quote revision recorded.');
                          }}
                          className="rounded-sm bg-[#6B1D2F] px-4 py-2 font-semibold text-white hover:bg-[#521422]"
                        >
                          {isId ? 'Kirim Kuotasi' : 'Submit Quote'}
                        </button>
                      </div>
                      {quoteFeedback && <p className="text-[11px] font-medium text-[#6B1D2F]">{quoteFeedback}</p>}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (mode === 'orders' || mode === 'quality') {
    const nextMilestones: OrderMilestoneState[] = [
      'CONFIRMATION',
      'PREPARATION_PRODUCTION',
      'QUALITY_INSPECTION',
      'READY_TO_DISPATCH',
      'DISPATCHED_IN_TRANSIT',
      'DELIVERED',
    ];

    return (
      <div className="space-y-6">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
            <Truck className="h-4 w-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-semibold">
              {isId ? `Order Ditugaskan (${orders.length})` : `Assigned Orders (${orders.length})`}
            </h2>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-[#5A5A60]">
              {isId ? 'Belum ada order resmi yang ditugaskan kepada organisasi Anda.' : 'No orders formally assigned to your organization.'}
            </p>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] text-[#6B1D2F]">{ord.orderNumber} · Ref {ord.rfqReference}</p>
                    <p className="font-semibold text-[#1C1C1E]">{ord.productName}</p>
                    <p className="text-[#5A5A60]">
                      {ord.quantity.toLocaleString()} {ord.unit} · {ord.deliveryRequirement}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-[#6B1D2F]">{ord.milestone}</span>
                </div>

                {canUpdateLogistics && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E2DC] pt-3">
                    <span className="text-[#5A5A60]">{isId ? 'Perbarui Milestone:' : 'Update Milestone:'}</span>
                    {nextMilestones.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onUpdateOrderMilestone(ord.id, m, ord.shipmentReference)}
                        className={`rounded-sm border px-2.5 py-1 text-[11px] font-medium ${
                          ord.milestone === m
                            ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                            : 'border-[#E5E2DC] bg-white text-[#1C1C1E] hover:border-[#6B1D2F]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
            <ShieldAlert className="h-4 w-4 text-[#6B1D2F]" />
            <h3 className="font-display text-xl font-semibold">
              {isId ? `Isu Mutu & Tindakan Perbaikan (CAPA) (${qualityIssues.length})` : `Quality Issues & CAPA (${qualityIssues.length})`}
            </h3>
          </div>

          {qualityIssues.map((q) => {
            const val = capaInputs[q.id] ?? {
              cont: q.containmentAction || '',
              root: q.rootCause || '',
              act: q.correctiveAction || '',
            };
            return (
              <div key={q.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-3 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#1C1C1E]">
                      {q.productName} · Lot {q.batchLot} ({q.affectedQuantity})
                    </p>
                    <p className="text-[#5A5A60]">{q.issueType} — {q.description}</p>
                  </div>
                  <span className="font-mono text-[11px] uppercase font-semibold text-amber-800 dark:text-amber-400">{q.status}</span>
                </div>

                {canRespondQuality && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 border-t border-[#E5E2DC] pt-3">
                    <input
                      type="text"
                      value={val.cont}
                      onChange={(e) => setCapaInputs((p) => ({ ...p, [q.id]: { ...val, cont: e.target.value } }))}
                      placeholder={isId ? 'Tindakan Penahanan (Containment)' : 'Containment Action'}
                      className="rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                    />
                    <input
                      type="text"
                      value={val.root}
                      onChange={(e) => setCapaInputs((p) => ({ ...p, [q.id]: { ...val, root: e.target.value } }))}
                      placeholder={isId ? 'Akar Masalah (Root Cause)' : 'Root Cause'}
                      className="rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={val.act}
                        onChange={(e) => setCapaInputs((p) => ({ ...p, [q.id]: { ...val, act: e.target.value } }))}
                        placeholder={isId ? 'Tindakan Korektif' : 'Corrective Action'}
                        className="flex-1 rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                      />
                      <button
                        type="button"
                        onClick={() => onRespondCapa(q.id, val.cont, val.root, val.act)}
                        className="rounded-sm bg-[#6B1D2F] px-3 py-2 font-semibold text-white"
                      >
                        {isId ? 'Kirim' : 'Save'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === 'messages') {
    return (
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
          <MessageSquare className="h-4 w-4 text-[#6B1D2F]" />
          <h2 className="font-display text-2xl font-semibold">
            {isId ? 'Pesan Terlingkup Organisasi & Konteks Transaksi' : 'Scoped Secure Messages'}
          </h2>
        </div>

        {conversations.map((conv) => (
          <div key={conv.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-3 text-xs">
            <p className="font-semibold text-[#1C1C1E]">
              [{conv.contextType.toUpperCase()} · {conv.contextReference}] {conv.subject}
            </p>
            <div className="space-y-2">
              {conv.messages.map((m) => (
                <div key={m.id} className="rounded-sm border border-[#E5E2DC] bg-white p-3">
                  <p className="font-semibold text-[#6B1D2F]">
                    {m.senderRole} ({m.senderEmail}) · <span className="font-mono text-[10px] text-[#5A5A60]">{m.sentAt.slice(0, 16)}</span>
                  </p>
                  <p className="mt-1 text-[#1C1C1E]">{m.body}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={isId ? 'Tulis balasan aman kepada peserta terkait…' : 'Write reply to conversation participants…'}
                className="flex-1 rounded-sm border border-[#E5E2DC] bg-white px-3 py-2"
              />
              <button
                type="button"
                onClick={() => {
                  if (!replyText.trim()) return;
                  onSendMessage(conv.id, replyText.trim());
                  setReplyText('');
                }}
                className="rounded-sm bg-[#6B1D2F] px-4 py-2 font-semibold text-white"
              >
                {isId ? 'Kirim' : 'Send'}
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'support') {
    return (
      <div className="space-y-6">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
            <LifeBuoy className="h-4 w-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-semibold">
              {isId ? `Tiket Dukungan Mitra (${tickets.length})` : `Support Tickets (${tickets.length})`}
            </h2>
          </div>

          <div className="space-y-2.5 text-xs">
            {tickets.map((t) => (
              <div key={t.id} className="flex flex-wrap justify-between gap-2 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-3.5">
                <div>
                  <p className="font-semibold text-[#1C1C1E]">{t.subject}</p>
                  <p className="mt-0.5 text-[#5A5A60]">{t.description}</p>
                </div>
                <span className="font-mono font-semibold text-[#6B1D2F]">{pt.ticketStatuses[t.status]}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E5E2DC] pt-4 space-y-3 text-xs">
            <p className="font-semibold text-[#1C1C1E]">{isId ? 'Buat Tiket Bantuan Baru' : 'Open New Support Ticket'}</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <select
                value={ticketCat}
                onChange={(e) => setTicketCat(e.target.value as HubSupportTicket['category'])}
                className="rounded-sm border border-[#E5E2DC] px-3 py-2"
              >
                <option value="onboarding">Onboarding</option>
                <option value="documents">Dokumen</option>
                <option value="catalogue">Katalog</option>
                <option value="pricing_rfq">Harga & RFQ</option>
                <option value="orders_quality">Order & Mutu</option>
              </select>
              <input
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder={isId ? 'Subjek bantuan…' : 'Ticket subject…'}
                className="sm:col-span-2 rounded-sm border border-[#E5E2DC] px-3 py-2"
              />
            </div>
            <textarea
              rows={2}
              value={ticketDesc}
              onChange={(e) => setTicketDesc(e.target.value)}
              placeholder={isId ? 'Jelaskan kendala Anda…' : 'Describe your question or issue…'}
              className="w-full rounded-sm border border-[#E5E2DC] p-3"
            />
            <button
              type="button"
              onClick={() => {
                if (!ticketSubject.trim() || !ticketDesc.trim()) return;
                onCreateTicket({
                  category: ticketCat,
                  subject: ticketSubject.trim(),
                  description: ticketDesc.trim(),
                });
                setTicketSubject('');
                setTicketDesc('');
              }}
              className="rounded-sm bg-[#6B1D2F] px-4 py-2 font-semibold text-white"
            >
              {isId ? 'Kirim Tiket' : 'Submit Ticket'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'ideas') {
    return (
      <div className="space-y-6">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
            <Lightbulb className="h-4 w-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-semibold">
              {isId ? 'Pusat Ide, Saran & Permintaan Pengembangan Mitra' : 'Ideas Center & Partner Development Requests'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Ideas & Feedback */}
            <div className="space-y-3 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4">
              <p className="font-semibold text-[#1C1C1E]">
                {isId ? 'Kirim Ide / Kritik / Peluang Pasar (Ringkas)' : 'Submit Idea or Feedback (Minimal Start)'}
              </p>
              <select
                value={ideaType}
                onChange={(e) => setIdeaType(e.target.value as HubIdeaSubmission['submissionType'])}
                className="w-full rounded-sm border border-[#E5E2DC] bg-white px-3 py-2"
              >
                <option value="product_idea">{isId ? 'Ide Produk' : 'Product Idea'}</option>
                <option value="process_improvement">{isId ? 'Perbaikan Proses' : 'Process Improvement'}</option>
                <option value="market_opportunity">{isId ? 'Peluang Pasar' : 'Market Opportunity'}</option>
                <option value="criticism_feedback">{isId ? 'Kritik / Masukan Umum' : 'Feedback / Suggestion'}</option>
                <option value="partnership_proposal">{isId ? 'Usulan Kemitraan' : 'Partnership Proposal'}</option>
              </select>
              <input
                type="text"
                value={ideaTitle}
                onChange={(e) => setIdeaTitle(e.target.value)}
                placeholder={isId ? 'Topik / Judul singkat' : 'Short topic / title'}
                className="w-full rounded-sm border border-[#E5E2DC] bg-white px-3 py-2"
              />
              <textarea
                rows={2}
                value={ideaSummary}
                onChange={(e) => setIdeaSummary(e.target.value)}
                placeholder={isId ? 'Ringkasan ide Anda…' : 'Summary of your idea…'}
                className="w-full rounded-sm border border-[#E5E2DC] bg-white p-2.5"
              />
              <label className="flex items-center gap-2 text-[11px] text-[#5A5A60]">
                <input type="checkbox" checked={ideaAnon} onChange={(e) => setIdeaAnon(e.target.checked)} />
                <span>
                  {isId
                    ? 'Kirim sebagai masukan umum anonim (hanya untuk saran umum, bukan sengketa/kontrak)'
                    : 'Submit anonymously (allowed for general suggestions only)'}
                </span>
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!ideaTitle.trim() || !ideaSummary.trim()) return;
                  onSubmitIdea({
                    submissionType: ideaType,
                    titleOrTopic: ideaTitle.trim(),
                    summary: ideaSummary.trim(),
                    anonymous: ideaAnon,
                  });
                  setIdeaTitle('');
                  setIdeaSummary('');
                }}
                className="rounded-sm bg-[#6B1D2F] px-4 py-2 font-semibold text-white"
              >
                {isId ? 'Kirim Ide' : 'Submit Idea'}
              </button>
              <p className="text-[11px] text-[#5A5A60]">
                {ideas.length} {isId ? 'masukan tercatat.' : 'submissions logged.'}
              </p>
            </div>

            {/* Development Support Request */}
            <div className="space-y-3 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4">
              <p className="font-semibold text-[#1C1C1E]">
                {isId ? 'Pengajuan Evaluasi Dukungan Material / Alat / Mutu' : 'Material / Equipment Support Request'}
              </p>
              <select
                value={needType}
                onChange={(e) => setNeedType(e.target.value as HubSupportRequest['needType'])}
                className="w-full rounded-sm border border-[#E5E2DC] bg-white px-3 py-2"
              >
                <option value="equipment">{isId ? 'Alat / Mesin Produksi' : 'Equipment'}</option>
                <option value="material_supply">{isId ? 'Bahan Baku / Kemasan' : 'Materials'}</option>
                <option value="quality_upgrade">{isId ? 'Peningkatan Standar Mutu / Lab' : 'Quality Upgrade'}</option>
                <option value="working_capital_evaluation">{isId ? 'Evaluasi Dukungan Program Modal Kerja' : 'Program Working Capital Eval'}</option>
              </select>
              <textarea
                rows={3}
                value={needDesc}
                onChange={(e) => setNeedDesc(e.target.value)}
                placeholder={isId ? 'Jelaskan kebutuhan singkat. Anggaran/proposal rinci hanya diminta bila lolos tahap skrining.' : 'Short description of need. Detailed budgets only requested at evaluation stage.'}
                className="w-full rounded-sm border border-[#E5E2DC] bg-white p-2.5"
              />
              <label className="flex items-start gap-2 rounded-sm border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/40 p-2.5 text-[11px] text-amber-950 dark:text-amber-200">
                <input type="checkbox" checked={needAck} onChange={(e) => setNeedAck(e.target.checked)} className="mt-0.5" />
                <span>
                  {isId
                    ? 'Saya memahami bahwa pengajuan ini BUKAN jaminan pendanaan, hibah, alat, ataupun komitmen pembelian oleh COMOVIA (MFS 12.4).'
                    : 'I understand submission does NOT guarantee funding, grants, equipment, or purchase commitments (MFS 12.4).'}
                </span>
              </label>
              <button
                type="button"
                disabled={!needAck || !needDesc.trim()}
                onClick={() => {
                  onCreateSupportRequest({ needType, shortNeedDescription: needDesc.trim() });
                  setNeedDesc('');
                  setNeedAck(false);
                }}
                className="rounded-sm bg-[#6B1D2F] px-4 py-2 font-semibold text-white disabled:opacity-45"
              >
                {isId ? 'Ajukan Permintaan Evaluasi' : 'Submit Evaluation Request'}
              </button>
              <p className="text-[11px] text-[#5A5A60]">
                {supportRequests.length} {isId ? 'permintaan pengembangan tercatat.' : 'requests tracked.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'performance') {
    return (
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
          <TrendingUp className="h-4 w-4 text-[#6B1D2F]" />
          <h2 className="font-display text-2xl font-semibold">
            {isId ? 'Kinerja Kemitraan & Panduan Peningkatan Ekspor' : 'Partner Performance & Development Guidance'}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4">
            <p className="text-[11px] text-[#5A5A60]">{isId ? 'Order Selesai / Aktif' : 'Assigned Orders'}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{orders.length}</p>
          </div>
          <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4">
            <p className="text-[11px] text-[#5A5A60]">{isId ? 'Isu Mutu Terbuka' : 'Open Quality Issues'}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
              {qualityIssues.filter((q) => q.status === 'open').length}
            </p>
          </div>
          <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4">
            <p className="text-[11px] text-[#5A5A60]">{isId ? 'Kuotasi Terkirim' : 'Submitted Quotes'}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{quotes.length}</p>
          </div>
        </div>
      </div>
    );
  }

  // SETTINGS (/hub/settings)
  return (
    <div className="space-y-6 text-xs">
      {/* Appearance & Experience Studio */}
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1C1C1E]">
              {isId ? 'Tampilan, Tema & Studio Pengalaman' : 'Appearance, Theme & Experience Studio'}
            </h2>
            <p className="mt-1 text-[11px] text-[#5A5A60]">
              {isId
                ? `Tema aktif: ${resolvedTheme === 'dark' ? 'Gelap' : 'Terang'} (${themeMode.toUpperCase()}) · Preset: ${activePresetMeta?.labelId || preset}`
                : `Active theme: ${resolvedTheme} (${themeMode.toUpperCase()}) · Preset: ${activePresetMeta?.labelEn || preset}`}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeQuickToggle scope="full" showLabel={true} align="right" />
            <button
              type="button"
              onClick={openStudioModal}
              data-testid="hub-open-studio-btn"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#6B1D2F] px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>{isId ? 'Buka Experience Studio' : 'Open Experience Studio'}</span>
            </button>
          </div>
        </div>
        <p className="text-[11px] text-[#5A5A60]">
          {isId
            ? 'Sesuaikan mode Terang/Gelap/Sistem/Jadwal Otomatis, 6 preset visual korporat, skala teks, kepadatan, dan aksesibilitas tanpa memengaruhi otorisasi akun maupun harga privat.'
            : 'Customize Light/Dark/System/Auto Schedule, 6 curated visual presets, typography scale, density, and accessibility controls without affecting organization permissions.'}
        </p>
      </div>

      {/* Notification Preferences & PDP Rights */}
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
        <h3 className="font-display text-2xl font-semibold border-b border-[#E5E2DC] pb-3">
          {isId ? 'Preferensi Notifikasi, Bahasa & Hak Subjek Data (PDP)' : 'Notification Preferences & Data Privacy Controls'}
        </h3>

        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={notifEmail} onChange={(e) => setNotifEmail(e.target.checked)} />
            <span>{isId ? 'Kirim pemberitahuan rutin RFQ & status dokumen ke email' : 'Send routine RFQ and document updates via email'}</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={notifDigest} onChange={(e) => setNotifDigest(e.target.checked)} />
            <span>{isId ? 'Gabungkan pengumuman prioritas rendah menjadi ringkasan berkala (Digest)' : 'Receive digest summary for low-priority announcements'}</span>
          </label>
          <p className="text-[11px] text-[#5A5A60]">
            {isId
              ? 'Peringatan keamanan kritis, tanda tangan perjanjian, dan pemulihan akun tetap aktif wajib sesuai kebijakan keamanan.'
              : 'Critical security, agreement signing, and account recovery alerts cannot be suppressed.'}
          </p>
        </div>

        <div className="border-t border-[#E5E2DC] pt-4 space-y-2">
          <p className="font-semibold text-[#1C1C1E]">
            {isId ? 'Permintaan Hak Subjek Data Pribadi (UU 27/2022 PDP)' : 'Personal Data Rights Request'}
          </p>
          <button
            type="button"
            onClick={() =>
              setPdpRequestSent(
                isId
                  ? 'Permintaan salinan/koreksi data dicatat untuk peninjauan Petugas Perlindungan Data.'
                  : 'Data access/correction request logged for privacy officer review.'
              )
            }
            className="rounded-sm border border-[#6B1D2F] px-3.5 py-2 font-semibold text-[#6B1D2F] hover:bg-[#6B1D2F]/5"
          >
            {isId ? 'Ajukan Permintaan Akses / Koreksi Data' : 'Request Data Access / Correction'}
          </button>
          {pdpRequestSent && <p className="text-emerald-800 dark:text-emerald-400 font-medium">{pdpRequestSent}</p>}
        </div>
      </div>
    </div>
  );
};
