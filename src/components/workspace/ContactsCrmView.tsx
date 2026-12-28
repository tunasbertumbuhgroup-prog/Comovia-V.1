import React, { useMemo, useState } from 'react';
import {
  Search,
  UserPlus,
  MessageCircle,
  Mail,
  Phone,
  Copy,
  Check,
  X,
  Plus,
} from 'lucide-react';
import type { ContactRecord, ContactType, OrderRecord } from '../../types/domain';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  formatMoney,
} from '../../utils/catalogPricing';
import { useLanguage } from '../../i18n/LanguageContext';
import { getWorkspaceText } from '../../i18n/workspaceText';

interface Props {
  contacts: ContactRecord[];
  orders: OrderRecord[];
  onAddContact: (payload: {
    type: ContactType;
    name: string;
    companyName: string;
    email: string;
    phone: string;
    countryOrCity: string;
    commodityFocus: string;
    notes: string;
    nextFollowUpDate?: string;
  }) => void;
  onLogActivity: (
    contactId: string,
    channel: 'whatsapp' | 'email' | 'phone' | 'note',
    summary: string
  ) => void;
}

const TYPE_FILTERS: Array<{ id: 'all' | ContactType; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'buyer', label: 'Buyer / Pelanggan' },
  { id: 'supplier', label: 'Supplier' },
  { id: 'external_partner', label: 'Mitra Eksternal' },
];

export const ContactsCrmView: React.FC<Props> = ({
  contacts,
  orders,
  onAddContact,
  onLogActivity,
}) => {
  const { activeLanguage } = useLanguage();
  const wt = getWorkspaceText(activeLanguage.baseCode);
  const [filter, setFilter] = useState<'all' | ContactType>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(contacts[0]?.recordId ?? null);
  const [showAdd, setShowAdd] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  // Add Contact form state
  const [cType, setCType] = useState<ContactType>('buyer');
  const [cName, setCName] = useState('');
  const [cCompany, setCCompany] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cLocation, setCLocation] = useState('');
  const [cFocus, setCFocus] = useState('');
  const [cNotes, setCNotes] = useState('');
  const [cFollowUp, setCFollowUp] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts.filter((c) => {
      if (filter !== 'all' && c.type !== filter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.companyName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.commodityFocus.toLowerCase().includes(q)
      );
    });
  }, [contacts, filter, query]);

  const selected = contacts.find((c) => c.recordId === selectedId) ?? filtered[0] ?? null;

  const handleCopyContact = async (c: ContactRecord) => {
    const text = `${c.name} — ${c.companyName}\nEmail: ${c.email || '-'}\nWA/Tel: ${c.phone || '-'}\nFokus: ${c.commodityFocus}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(c.recordId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be restricted in some contexts
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cCompany.trim()) return;
    onAddContact({
      type: cType,
      name: cName.trim(),
      companyName: cCompany.trim(),
      email: cEmail.trim(),
      phone: cPhone.trim(),
      countryOrCity: cLocation.trim() || 'Indonesia',
      commodityFocus: cFocus.trim() || 'Multi-Commodity',
      notes: cNotes.trim(),
      nextFollowUpDate: cFollowUp || undefined,
    });
    setCName('');
    setCCompany('');
    setCEmail('');
    setCPhone('');
    setCLocation('');
    setCFocus('');
    setCNotes('');
    setCFollowUp('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">{wt.contacts.eyebrow}</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#0B1220]">
            {wt.contacts.title}
          </h1>
          <p className="mt-1 text-xs text-[#475569]">{wt.contacts.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-sm bg-[#7A1F33] px-4 py-2.5 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41] whitespace-nowrap"
        >
          <UserPlus className="h-4 w-4" />
          <span>Simpan Kontak Baru</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter kontak">
          {TYPE_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#0B1220] text-[#F8F8F6]'
                    : 'border border-[#0E1525]/10 bg-white text-[#475569] hover:text-[#0B1220]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, perusahaan, komoditas..."
            className="w-full rounded-sm border border-[#0E1525]/15 bg-white py-2 pl-9 pr-3 text-xs focus:border-[#7A1F33] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Directory List */}
        <div className="clean-scroll max-h-[560px] overflow-y-auto rounded-sm border border-[#0E1525]/12 bg-white lg:col-span-7 divide-y divide-[#0E1525]/10">
          {filtered.length === 0 ? (
            <p className="p-6 text-xs text-[#64748B]">Tidak ada kontak yang cocok.</p>
          ) : (
            filtered.map((c) => {
              const active = selected?.recordId === c.recordId;
              const waUrl = buildWhatsAppUrl(
                c.phone,
                `Halo ${c.name} (${c.companyName}), saya dari tim COMOVIA® (PT. Tunas Bertumbuh Group) terkait ${c.commodityFocus}.`
              );
              const mailUrl = buildMailtoUrl(
                c.email,
                `COMOVIA® — Follow-up ${c.commodityFocus}`,
                `Halo ${c.name},\n\nKami dari PT. Tunas Bertumbuh Group / COMOVIA® ingin menindaklanjuti terkait ${c.commodityFocus}.\n\nSalam hangat,`
              );
              const telUrl = buildTelUrl(c.phone);

              return (
                <div
                  key={c.recordId}
                  onClick={() => setSelectedId(c.recordId)}
                  className={`cursor-pointer p-4 transition-colors ${
                    active ? 'bg-[#FAF8F4]' : 'hover:bg-[#F8F9FA]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A1F33]">
                        {c.type === 'buyer'
                          ? 'Buyer / Pelanggan'
                          : c.type === 'supplier'
                            ? 'Supplier'
                            : 'Mitra Eksternal'}{' '}
                        · <span className="font-mono text-[#64748B]">{c.recordId}</span>
                      </p>
                      <h2 className="mt-0.5 text-sm font-semibold text-[#0B1220]">
                        {c.name}{' '}
                        <span className="font-normal text-[#475569]">· {c.companyName}</span>
                      </h2>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {c.commodityFocus} · {c.countryOrCity}
                      </p>
                    </div>

                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            onLogActivity(c.recordId, 'whatsapp', 'Membuka chat WhatsApp langsung.')
                          }
                          className="inline-flex items-center gap-1 rounded-sm bg-[#15803D] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#166534]"
                          title="Hubungi via WhatsApp"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>WA</span>
                        </a>
                      )}
                      {mailUrl && (
                        <a
                          href={mailUrl}
                          onClick={() =>
                            onLogActivity(c.recordId, 'email', 'Membuka draf email follow-up.')
                          }
                          className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#0B1220] hover:bg-[#F1F2F4]"
                          title="Kirim Email"
                        >
                          <Mail className="h-3 w-3" />
                          <span>Email</span>
                        </a>
                      )}
                      {telUrl && (
                        <a
                          href={telUrl}
                          onClick={() =>
                            onLogActivity(c.recordId, 'phone', 'Memulai panggilan telepon.')
                          }
                          className="inline-flex items-center justify-center rounded-sm border border-[#0E1525]/15 bg-white p-1.5 text-[#0B1220] hover:bg-[#F1F2F4]"
                          title="Telepon"
                        >
                          <Phone className="h-3 w-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyContact(c)}
                        className="inline-flex items-center justify-center rounded-sm border border-[#0E1525]/15 bg-white p-1.5 text-[#475569] hover:text-[#0B1220]"
                        title="Salin Kontak"
                      >
                        {copiedId === c.recordId ? (
                          <Check className="h-3 w-3 text-emerald-700" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Contact Detail & Follow-Up Log */}
        <div className="space-y-4 lg:col-span-5">
          {selected ? (
            <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5 space-y-4">
              <div className="border-b border-[#0E1525]/10 pb-3">
                <p className="font-mono text-[11px] text-[#7A1F33]">{selected.recordId}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#0B1220]">
                  {selected.name}
                </h3>
                <p className="text-xs text-[#475569]">
                  {selected.companyName} · {selected.countryOrCity}
                </p>
              </div>

              <div className="space-y-1.5 text-xs text-[#334155]">
                <p>
                  <strong className="text-[#0B1220]">Email:</strong> {selected.email || '-'}
                </p>
                <p>
                  <strong className="text-[#0B1220]">WhatsApp / Tel:</strong>{' '}
                  {selected.phone || '-'}
                </p>
                <p>
                  <strong className="text-[#0B1220]">Fokus Produk:</strong>{' '}
                  {selected.commodityFocus}
                </p>
                {selected.nextFollowUpDate && (
                  <p>
                    <strong className="text-[#0B1220]">Jadwal Follow-up:</strong>{' '}
                    <span className="font-mono">{selected.nextFollowUpDate}</span>
                  </p>
                )}
                {selected.notes && (
                  <p className="mt-2 rounded-sm bg-[#F5F6F8] p-2.5 text-[#475569]">
                    {selected.notes}
                  </p>
                )}
              </div>

              <div className="border-t border-[#0E1525]/10 pt-3">
                <p className="text-xs font-semibold text-[#0B1220]">Catat Aktivitas Follow-Up</p>
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!noteInput.trim()) return;
                    onLogActivity(selected.recordId, 'note', noteInput.trim());
                    setNoteInput('');
                  }}
                >
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Contoh: Kirim harga terbaru & sampel..."
                    className="flex-1 rounded-sm border border-[#0E1525]/15 px-3 py-1.5 text-xs focus:border-[#7A1F33] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-sm bg-[#0B1220] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E293B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Simpan</span>
                  </button>
                </form>

                <ul className="mt-3 max-h-44 space-y-2 overflow-y-auto text-[11px]">
                  {selected.activities.length === 0 ? (
                    <li className="text-[#64748B]">Belum ada riwayat komunikasi tercatat.</li>
                  ) : (
                    selected.activities.map((act) => (
                      <li
                        key={act.id}
                        className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] px-2.5 py-2"
                      >
                        <p className="font-medium uppercase text-[#7A1F33]">{act.channel}</p>
                        <p className="mt-0.5 text-[#334155]">{act.summary}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#94A3B8]">
                          {new Date(act.timestamp).toLocaleString()}
                        </p>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          ) : (
            <div className="rounded-sm border border-[#0E1525]/10 bg-white p-6 text-xs text-[#64748B]">
              Pilih kontak untuk melihat detail dan riwayat komunikasi.
            </div>
          )}

          {/* Inbound Orders & Restock Alerts Feed */}
          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B1220]">
              Pesanan Masuk & Notifikasi Restock ({orders.length})
            </h3>
            <ul className="mt-3 divide-y divide-[#0E1525]/10 text-xs">
              {orders.slice(0, 5).map((ord) => {
                const wa = buildWhatsAppUrl(
                  ord.phone,
                  `Halo ${ord.buyerName}, Admin COMOVIA® menindaklanjuti ${ord.type === 'restock_alert' ? 'permintaan notifikasi restock' : 'pesanan'} ${ord.productName} (Ref: ${ord.recordId}).`
                );
                return (
                  <li key={ord.recordId} className="flex items-start justify-between gap-3 py-2.5">
                    <div>
                      <p className="font-semibold text-[#0B1220]">
                        {ord.productName}{' '}
                        <span className="font-normal text-[#7A1F33]">
                          ({ord.type === 'restock_alert' ? 'Restock' : ord.orderChannel})
                        </span>
                      </p>
                      <p className="text-[11px] text-[#475569]">
                        {ord.buyerName} · {ord.quantity} {ord.unit}
                        {ord.estimatedTotal ? ` · ${formatMoney(ord.estimatedTotal, ord.currency)}` : ''}
                      </p>
                    </div>
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 rounded-sm bg-[#15803D] px-2 py-1 text-[10px] font-semibold text-white hover:bg-[#166534]"
                      >
                        Kabari WA
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#070C16]/75 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="w-full max-w-md rounded-sm bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#0E1525]/10 pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
                Simpan Kontak Baru
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 text-[#475569]"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium">Tipe Kontak</label>
                <select
                  value={cType}
                  onChange={(e) => setCType(e.target.value as ContactType)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                >
                  <option value="buyer">Buyer / Pelanggan</option>
                  <option value="supplier">Supplier</option>
                  <option value="external_partner">Mitra Eksternal</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium">Nama *</label>
                  <input
                    required
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium">Perusahaan *</label>
                  <input
                    required
                    value={cCompany}
                    onChange={(e) => setCCompany(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium">Email</label>
                  <input
                    type="email"
                    value={cEmail}
                    onChange={(e) => setCEmail(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium">WhatsApp / Tel</label>
                  <input
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    placeholder="+62 812..."
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium">Kota / Negara</label>
                  <input
                    value={cLocation}
                    onChange={(e) => setCLocation(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium">Follow-Up</label>
                  <input
                    type="date"
                    value={cFollowUp}
                    onChange={(e) => setCFollowUp(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Komoditas / Fokus Produk</label>
                <input
                  value={cFocus}
                  onChange={(e) => setCFocus(e.target.value)}
                  placeholder="Contoh: Kopi Muria, VCO, FMCG..."
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium">Catatan</label>
                <textarea
                  rows={2}
                  value={cNotes}
                  onChange={(e) => setCNotes(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-sm border border-[#0E1525]/15 px-4 py-2"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-sm bg-[#7A1F33] px-4 py-2 font-semibold text-white"
                >
                  Simpan Kontak
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
