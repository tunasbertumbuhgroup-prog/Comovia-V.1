import React, { useEffect, useState } from 'react';
import { CheckCircle2, CloudOff, Save, ArrowRight } from 'lucide-react';
import type { CommoditySpec, Incoterm, RfqRecord } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { idbGet, idbSet, type RfqDraft } from '../services/offlineDb';

interface Props {
  commodities: CommoditySpec[];
  preselectedCommodityId?: string;
  onSubmitRfq: (payload: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    country: string;
    commodityId: string;
    quantityMt: number;
    incoterm: Incoterm;
    destinationPort: string;
    targetDelivery: string;
    notes: string;
  }) => Promise<{ record: RfqRecord; offlineQueued: boolean }>;
  onOpenWorkspace: () => void;
}

const DRAFT_KEY = 'rfq_buyer_draft_v1';

export const BuyerRfqForm: React.FC<Props> = ({
  commodities,
  preselectedCommodityId,
  onSubmitRfq,
  onOpenWorkspace,
}) => {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();

  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [commodityId, setCommodityId] = useState(
    preselectedCommodityId || commodities[0]?.id || 'muria-coffee'
  );
  const [quantityMt, setQuantityMt] = useState('18');
  const [incoterm, setIncoterm] = useState<Incoterm>('FOB');
  const [destinationPort, setDestinationPort] = useState('');
  const [targetDelivery, setTargetDelivery] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    record: RfqRecord;
    offlineQueued: boolean;
  } | null>(null);

  // Restore saved offline draft once on mount
  useEffect(() => {
    let active = true;
    idbGet<RfqDraft>(DRAFT_KEY).then((draft) => {
      if (!active || !draft) return;
      if (draft.companyName) setCompanyName(draft.companyName);
      if (draft.contactName) setContactName(draft.contactName);
      if (draft.email) setEmail(draft.email);
      if (draft.phone) setPhone(draft.phone);
      if (draft.country) setCountry(draft.country);
      if (draft.commodityId && !preselectedCommodityId) setCommodityId(draft.commodityId);
      if (draft.quantityMt) setQuantityMt(draft.quantityMt);
      if (draft.incoterm) setIncoterm(draft.incoterm);
      if (draft.destinationPort) setDestinationPort(draft.destinationPort);
      if (draft.targetDelivery) setTargetDelivery(draft.targetDelivery);
      if (draft.notes) setNotes(draft.notes);
      setDraftSavedAt(draft.savedAt);
    });
    return () => {
      active = false;
    };
  }, [preselectedCommodityId]);

  useEffect(() => {
    if (preselectedCommodityId) {
      setCommodityId(preselectedCommodityId);
    }
  }, [preselectedCommodityId]);

  // Auto-save draft to IndexedDB after user input
  useEffect(() => {
    if (submittedResult) return;
    if (!companyName && !contactName && !email && !notes) return;

    const timer = window.setTimeout(() => {
      const now = new Date().toISOString();
      const draft: RfqDraft = {
        companyName,
        contactName,
        email,
        phone,
        country,
        commodityId,
        quantityMt,
        incoterm,
        destinationPort,
        targetDelivery,
        notes,
        savedAt: now,
      };
      idbSet(DRAFT_KEY, draft).then(() => setDraftSavedAt(now));
    }, 500);

    return () => window.clearTimeout(timer);
  }, [
    companyName,
    contactName,
    email,
    phone,
    country,
    commodityId,
    quantityMt,
    incoterm,
    destinationPort,
    targetDelivery,
    notes,
    submittedResult,
  ]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!companyName.trim()) next.companyName = 'Company name is required.';
    if (!contactName.trim()) next.contactName = 'Contact person is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid business email address.';
    }
    if (!country.trim()) next.country = 'Destination country is required.';
    const qty = Number(quantityMt);
    if (!Number.isFinite(qty) || qty <= 0) {
      next.quantityMt = 'Enter a positive order volume in metric tons.';
    }
    if (incoterm !== 'EXW' && !destinationPort.trim()) {
      next.destinationPort = 'Destination port is required for FOB/CIF quotes.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await onSubmitRfq({
        companyName: companyName.trim(),
        contactName: contactName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country: country.trim(),
        commodityId,
        quantityMt: Number(quantityMt),
        incoterm,
        destinationPort: destinationPort.trim() || 'Ex-Warehouse Central Java',
        targetDelivery: targetDelivery || 'Flexible',
        notes: notes.trim(),
      });
      setSubmittedResult(res);
      setCompanyName('');
      setContactName('');
      setEmail('');
      setPhone('');
      setCountry('');
      setDestinationPort('');
      setTargetDelivery('');
      setNotes('');
      setDraftSavedAt(null);
      await idbSet(DRAFT_KEY, null);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-8 sm:p-10">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="h-7 w-7 shrink-0 text-[#15803D]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-3xl font-semibold text-[#1C1C1E]">
              {t.rfq.successTitle}
            </h3>
            <p className="mt-2 text-sm text-[#5A5A60]">
              Reference ID:{' '}
              <span className="font-mono font-semibold text-[#6B1D2F]">
                {submittedResult.record.recordId}
              </span>{' '}
              · Org: <span className="font-mono text-xs">{submittedResult.record.orgId}</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5A60]">
              {submittedResult.offlineQueued
                ? 'Your connection is offline. This RFQ has been queued securely in IndexedDB and will sync automatically when connectivity returns.'
                : 'Your inquiry has been logged in the demonstration workspace RFQ pipeline and routed for AI triage & mandatory human commercial review.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="inline-flex items-center gap-2 rounded-sm bg-[#1C1C1E] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#3A3A3D]"
              >
                <span>View in Workspace RFQ Pipeline</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSubmittedResult(null)}
                className="rounded-sm border border-[#E5E2DC] px-4 py-2.5 text-xs font-semibold text-[#1C1C1E] hover:bg-[#F4F2ED]"
              >
                {t.rfq.reset}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    'mt-1.5 w-full rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1C1E] placeholder:text-[#5A5A60]/70 focus:border-[#6B1D2F] focus:bg-white focus:outline-none transition-colors';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-8 lg:p-10"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-4">
        <p className="text-xs font-medium text-[#5A5A60]">
          Permanent ID assigned on submit · Org <span className="font-mono text-[#1C1C1E]">ORG-TBG-COMOVIA</span>
        </p>
        <div className="flex items-center gap-2 text-xs text-[#5A5A60]">
          {!isOnline ? (
            <>
              <CloudOff className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
              <span className="text-[#6B1D2F] font-medium">{t.rfq.offlineQueued}</span>
            </>
          ) : draftSavedAt ? (
            <>
              <Save className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
              <span>{t.rfq.draftSaved}</span>
            </>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="rfq-company" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.company} *
          </label>
          <input
            id="rfq-company"
            type="text"
            value={companyName}
            onChange={(e) => {
              setCompanyName(e.target.value);
              if (errors.companyName) setErrors((p) => ({ ...p, companyName: '' }));
            }}
            placeholder="e.g. Pacific Roasters Ltd."
            className={inputClass}
          />
          {errors.companyName && (
            <p className="mt-1 text-xs text-[#6B1D2F]" role="alert">
              {errors.companyName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="rfq-contact" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.contact} *
          </label>
          <input
            id="rfq-contact"
            type="text"
            value={contactName}
            onChange={(e) => {
              setContactName(e.target.value);
              if (errors.contactName) setErrors((p) => ({ ...p, contactName: '' }));
            }}
            placeholder="Full name"
            className={inputClass}
          />
          {errors.contactName && (
            <p className="mt-1 text-xs text-[#6B1D2F]" role="alert">
              {errors.contactName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="rfq-email" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.email} *
          </label>
          <input
            id="rfq-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: '' }));
            }}
            placeholder="buyer@company.com"
            className={inputClass}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[#6B1D2F]" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="rfq-phone" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.phone}
          </label>
          <input
            id="rfq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+62 / +31 / +971"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="rfq-commodity" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.commodity} *
          </label>
          <select
            id="rfq-commodity"
            value={commodityId}
            onChange={(e) => setCommodityId(e.target.value)}
            className={inputClass}
          >
            {commodities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} (MOQ {c.moqMt} MT)
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="rfq-qty" className="block text-xs font-semibold text-[#1C1C1E]">
              {t.rfq.quantity} *
            </label>
            <input
              id="rfq-qty"
              type="number"
              min="0.5"
              step="0.5"
              value={quantityMt}
              onChange={(e) => {
                setQuantityMt(e.target.value);
                if (errors.quantityMt) setErrors((p) => ({ ...p, quantityMt: '' }));
              }}
              className={`${inputClass} font-mono tabular-nums`}
            />
            {errors.quantityMt && (
              <p className="mt-1 text-xs text-[#6B1D2F]" role="alert">
                {errors.quantityMt}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="rfq-incoterm" className="block text-xs font-semibold text-[#1C1C1E]">
              {t.rfq.incoterm} *
            </label>
            <select
              id="rfq-incoterm"
              value={incoterm}
              onChange={(e) => setIncoterm(e.target.value as Incoterm)}
              className={`${inputClass} font-mono`}
            >
              <option value="EXW">EXW</option>
              <option value="FOB">FOB</option>
              <option value="CIF">CIF</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="rfq-country" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.country} *
          </label>
          <input
            id="rfq-country"
            type="text"
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              if (errors.country) setErrors((p) => ({ ...p, country: '' }));
            }}
            placeholder="e.g. Netherlands, Japan, UAE"
            className={inputClass}
          />
          {errors.country && (
            <p className="mt-1 text-xs text-[#6B1D2F]" role="alert">
              {errors.country}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="rfq-port" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.destinationPort} {incoterm !== 'EXW' ? '*' : ''}
          </label>
          <input
            id="rfq-port"
            type="text"
            value={destinationPort}
            onChange={(e) => {
              setDestinationPort(e.target.value);
              if (errors.destinationPort) setErrors((p) => ({ ...p, destinationPort: '' }));
            }}
            placeholder="e.g. Rotterdam (NLRTM)"
            className={inputClass}
          />
          {errors.destinationPort && (
            <p className="mt-1 text-xs text-[#6B1D2F]" role="alert">
              {errors.destinationPort}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="rfq-date" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.targetDelivery}
          </label>
          <input
            id="rfq-date"
            type="date"
            value={targetDelivery}
            onChange={(e) => setTargetDelivery(e.target.value)}
            className={`${inputClass} sm:max-w-xs font-mono`}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="rfq-notes" className="block text-xs font-semibold text-[#1C1C1E]">
            {t.rfq.notes}
          </label>
          <textarea
            id="rfq-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Mesh size, moisture tolerance, GrainPro / IBC packaging, OEM label requirements..."
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2DC] pt-6">
        <p className="max-w-md text-xs leading-relaxed text-[#5A5A60]">
          No automated commercial commitment is issued. Every quotation undergoes deterministic costing verification and human approval.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-6 py-3 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] disabled:opacity-60 transition-colors"
        >
          <span>{submitting ? 'Recording RFQ...' : t.rfq.submit}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
};
