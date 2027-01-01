import React, { useState } from 'react';
import { ExternalLink, Link2, CheckCircle2, Plus } from 'lucide-react';
import type { ConnectedApp } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import { getWorkspaceText } from '../../i18n/workspaceText';

import type { SuiteSubTab } from './GoogleWorkspaceSuiteView';

interface Props {
  apps: ConnectedApp[];
  onSaveApp: (appId: string, endpointOrUrl: string, enabled: boolean) => void;
  onAddApp: (payload: {
    name: string;
    category: ConnectedApp['category'];
    description: string;
    endpointOrUrl: string;
    syncScope: string;
  }) => void;
  onOpenGoogleDrive?: () => void;
  onOpenGoogleSheets?: () => void;
  onOpenGoogleSuite?: (tab: SuiteSubTab) => void;
  onOpenMaps?: () => void;
  onOpenCloudNotes?: () => void;
}

const STATUS_LABELS: Record<ConnectedApp['status'], { label: string; className: string }> = {
  active_local_demo: {
    label: 'Aktif (Demo Lokal)',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  external_linked: {
    label: 'Terhubung (Tautan)',
    className: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  ready_to_configure: {
    label: 'Siap Dikonfigurasi',
    className: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  not_connected: {
    label: 'Belum Terhubung',
    className: 'bg-[#F1F2F4] text-[#475569] border-[#0E1525]/15',
  },
};

export const IntegrationsHubView: React.FC<Props> = ({
  apps,
  onSaveApp,
  onAddApp,
  onOpenGoogleDrive,
  onOpenGoogleSheets,
  onOpenGoogleSuite,
  onOpenMaps,
  onOpenCloudNotes,
}) => {
  const { activeLanguage } = useLanguage();
  const wt = getWorkspaceText(activeLanguage.baseCode);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftUrl, setDraftUrl] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<ConnectedApp['category']>('erp_internal');
  const [newDesc, setNewDesc] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newScope, setNewScope] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddApp({
      name: newName.trim(),
      category: newCat,
      description: newDesc.trim() || 'Aplikasi terintegrasi dalam ekosistem PT. Tunas Bertumbuh Group.',
      endpointOrUrl: newUrl.trim(),
      syncScope: newScope.trim() || 'SSO / Webhook Sync',
    });
    setNewName('');
    setNewDesc('');
    setNewUrl('');
    setNewScope('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">{wt.integrations.eyebrow}</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#0B1220]">
            {wt.integrations.title}
          </h1>
          <p className="mt-1 text-xs text-[#475569]">{wt.integrations.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-sm bg-[#7A1F33] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#932A41] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>{wt.integrations.addBtn}</span>
        </button>
      </div>

      {(onOpenGoogleDrive || onOpenGoogleSheets || onOpenGoogleSuite) && (
        <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0B1220]">
                {activeLanguage.baseCode === 'id'
                  ? 'Akses Cepat Integrasi Live (Workspace · Firebase · Maps)'
                  : 'Quick Launch Live Integrations (Workspace · Firebase · Maps)'}
              </h2>
              <p className="text-[11px] text-[#475569]">
                {activeLanguage.baseCode === 'id'
                  ? 'Seluruh layanan terhubung langsung dalam satu panel.'
                  : 'All enabled services accessible from one panel.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {onOpenGoogleDrive && (
              <button
                type="button"
                onClick={onOpenGoogleDrive}
                className="rounded-sm border border-[#0E1525]/15 bg-[#FAF9F6] px-3 py-1.5 text-[11px] font-semibold text-[#0B1220] hover:bg-[#7A1F33] hover:text-white transition-colors"
              >
                Google Drive
              </button>
            )}
            {onOpenGoogleSheets && (
              <button
                type="button"
                onClick={onOpenGoogleSheets}
                className="rounded-sm border border-[#0E1525]/15 bg-[#FAF9F6] px-3 py-1.5 text-[11px] font-semibold text-[#0B1220] hover:bg-emerald-700 hover:text-white transition-colors"
              >
                Google Sheets
              </button>
            )}
            {onOpenGoogleSuite &&
              (
                [
                  ['docs', 'Docs'],
                  ['gmail', 'Gmail'],
                  ['calendar', 'Calendar'],
                  ['slides', 'Slides'],
                  ['tasks', 'Tasks'],
                  ['contacts', 'Contacts'],
                  ['forms', 'Forms'],
                  ['meet', 'Meet'],
                  ['chat', 'Chat'],
                  ['classroom', 'Classroom'],
                ] as Array<[SuiteSubTab, string]>
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onOpenGoogleSuite(tab)}
                  className="rounded-sm border border-[#0E1525]/15 bg-[#FAF9F6] px-3 py-1.5 text-[11px] font-semibold text-[#0B1220] hover:bg-[#0B1220] hover:text-white transition-colors"
                >
                  {label}
                </button>
              ))}
            {onOpenMaps && (
              <button
                type="button"
                onClick={onOpenMaps}
                className="rounded-sm border border-[#7A1F33]/30 bg-[#7A1F33]/5 px-3 py-1.5 text-[11px] font-semibold text-[#7A1F33] hover:bg-[#7A1F33] hover:text-white transition-colors"
              >
                Google Maps
              </button>
            )}
            {onOpenCloudNotes && (
              <button
                type="button"
                onClick={onOpenCloudNotes}
                className="rounded-sm border border-amber-700/30 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-700 hover:text-white transition-colors"
              >
                Firebase Cloud Notes
              </button>
            )}
          </div>

          {/* Internal Auto-Integrated Channels: Google Workspace + WhatsApp Business + Telegram */}
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#0E1525]/10 pt-4 sm:grid-cols-3">
            <div className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#0B1220]">Google Workspace</span>
                <span className="rounded-sm border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 whitespace-nowrap">
                  External Linked
                </span>
              </div>
              <p className="text-[11px] text-[#475569]">
                {activeLanguage.baseCode === 'id'
                  ? 'Gmail, Drive, Sheets, Docs & Calendar mengikuti sesi akun Google aktif Anda.'
                  : 'Gmail, Drive, Sheets, Docs & Calendar follow your active Google account session.'}
              </p>
              {onOpenGoogleSuite && (
                <button
                  type="button"
                  onClick={() => onOpenGoogleSuite('gmail')}
                  className="text-[11px] font-semibold text-[#7A1F33] underline underline-offset-4 hover:text-[#932A41]"
                >
                  {activeLanguage.baseCode === 'id' ? 'Buka Suite Google →' : 'Open Google Suite →'}
                </button>
              )}
            </div>

            <div className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#0B1220]">WhatsApp Business</span>
                <span className="rounded-sm border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 whitespace-nowrap">
                  Available for Setup
                </span>
              </div>
              <p className="text-[11px] text-[#475569]">
                {activeLanguage.baseCode === 'id'
                  ? 'API server belum dikonfigurasi (WHATSAPP_BUSINESS_API_TOKEN). Tautan manual tetap tersedia.'
                  : 'Server API not configured yet (WHATSAPP_BUSINESS_API_TOKEN). Manual link fallback available.'}
              </p>
              <a
                href="https://business.whatsapp.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A1F33] underline underline-offset-4"
              >
                <span>{activeLanguage.baseCode === 'id' ? 'Portal Setup Meta' : 'Meta Setup Portal'}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#0B1220]">Telegram Bot / Channel</span>
                <span className="rounded-sm border border-[#0E1525]/15 bg-[#F1F2F4] px-1.5 py-0.5 text-[10px] font-semibold text-[#475569] whitespace-nowrap">
                  Not Configured
                </span>
              </div>
              <p className="text-[11px] text-[#475569]">
                {activeLanguage.baseCode === 'id'
                  ? 'Notifikasi internal & alert RFQ siap disambungkan setelah TELEGRAM_BOT_TOKEN diset di server.'
                  : 'Internal alerts & RFQ pings ready once TELEGRAM_BOT_TOKEN is configured server-side.'}
              </p>
              <a
                href="https://core.telegram.org/bots"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A1F33] underline underline-offset-4"
              >
                <span>{activeLanguage.baseCode === 'id' ? 'Panduan Bot API' : 'Bot API Docs'}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </section>
      )}

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-sm border border-[#C5A25D]/40 bg-[#FAF8F4] p-5 sm:grid-cols-2 text-xs"
        >
          <div>
            <label className="block font-medium">Nama Aplikasi *</label>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Contoh: Aplikasi Kasir / Gudang TBG"
              className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium">Kategori</label>
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as ConnectedApp['category'])}
              className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2"
            >
              <option value="erp_internal">ERP / Internal Grup</option>
              <option value="commerce">Commerce / Marketplace</option>
              <option value="google_workspace">Google Workspace</option>
              <option value="messaging">Komunikasi / Messaging</option>
              <option value="analytics">Analitik & BI</option>
            </select>
          </div>
          <div>
            <label className="block font-medium">URL Aplikasi / Webhook (https://)</label>
            <input
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://app.perusahaan.com"
              className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium">Cakupan Sinkronisasi</label>
            <input
              value={newScope}
              onChange={(e) => setNewScope(e.target.value)}
              placeholder="Order Sync / SSO / Stok"
              className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium">Deskripsi Singkat</label>
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-sm border border-[#0E1525]/15 bg-white px-4 py-2"
            >
              Batal
            </button>
            <button type="submit" className="rounded-sm bg-[#0B1220] px-4 py-2 font-semibold text-white">
              Simpan ke Hub
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {apps.map((app) => {
          const st = STATUS_LABELS[app.status];
          const isEditing = editingId === app.id;
          const isValidExternal =
            app.endpointOrUrl.startsWith('https://') ||
            app.endpointOrUrl.startsWith('http://') ||
            app.endpointOrUrl.startsWith('mailto:');

          return (
            <article
              key={app.id}
              className="flex flex-col justify-between rounded-sm border border-[#0E1525]/12 bg-white p-5 space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Link2 className="h-4 w-4 text-[#9B7B3A]" />
                    <h2 className="text-sm font-semibold text-[#0B1220]">{app.name}</h2>
                  </div>
                  <span
                    className={`shrink-0 rounded-sm border px-2 py-0.5 text-[10px] font-semibold ${st.className}`}
                  >
                    {st.label}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">{app.description}</p>
                <p className="mt-2 font-mono text-[11px] text-[#64748B]">{app.syncScope}</p>
                <p className="mt-2 text-[11px] text-[#475569]">{app.ownerNote}</p>
              </div>

              {isEditing ? (
                <div className="space-y-2 border-t border-[#0E1525]/10 pt-3 text-xs">
                  <input
                    type="text"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder="https://... atau mailto:..."
                    className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-1.5 font-mono text-[11px]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-sm border border-[#0E1525]/15 px-3 py-1.5"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveApp(app.id, draftUrl.trim(), Boolean(draftUrl.trim()));
                        setEditingId(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-sm bg-[#7A1F33] px-3 py-1.5 font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Simpan</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0E1525]/10 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(app.id);
                      setDraftUrl(app.endpointOrUrl);
                    }}
                    className="font-medium text-[#7A1F33] underline underline-offset-4 hover:text-[#932A41]"
                  >
                    {app.endpointOrUrl ? 'Ubah URL / Tautan' : 'Konfigurasi Tautan'}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {/drive|docs/i.test(app.name) && onOpenGoogleDrive && (
                      <button
                        type="button"
                        onClick={onOpenGoogleDrive}
                        className="inline-flex items-center gap-1 rounded-sm bg-[#7A1F33] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#932A41]"
                      >
                        <span>Buka Drive Live</span>
                      </button>
                    )}
                    {/sheets/i.test(app.name) && onOpenGoogleSheets && (
                      <button
                        type="button"
                        onClick={onOpenGoogleSheets}
                        className="inline-flex items-center gap-1 rounded-sm bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
                      >
                        <span>Buka Sheets Live</span>
                      </button>
                    )}
                    {/gmail/i.test(app.name) && onOpenGoogleSuite && (
                      <button
                        type="button"
                        onClick={() => onOpenGoogleSuite('gmail')}
                        className="inline-flex items-center gap-1 rounded-sm bg-[#0B1220] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1E293B]"
                      >
                        <span>Buka Gmail Live</span>
                      </button>
                    )}
                    {/calendar/i.test(app.name) && onOpenGoogleSuite && (
                      <button
                        type="button"
                        onClick={() => onOpenGoogleSuite('calendar')}
                        className="inline-flex items-center gap-1 rounded-sm bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
                      >
                        <span>Buka Calendar Live</span>
                      </button>
                    )}
                    {/docs|drive/i.test(app.name) && onOpenGoogleSuite && (
                      <button
                        type="button"
                        onClick={() => onOpenGoogleSuite('docs')}
                        className="inline-flex items-center gap-1 rounded-sm border border-blue-700/30 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-800 hover:bg-blue-100"
                      >
                        <span>Google Docs</span>
                      </button>
                    )}
                    {isValidExternal && (
                      <a
                        href={app.endpointOrUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 px-3 py-1.5 text-[11px] font-semibold text-[#0B1220] hover:bg-[#F5F6F8]"
                      >
                        <span>Buka Aplikasi</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-4 text-[11px] leading-relaxed text-[#475569]">
        Catatan keamanan: Jangan memasukkan API key, password, atau kredensial Google Sheets privat ke
        kolom URL browser ini. Untuk integrasi backend terautentikasi (SSO lintas aplikasi / sinkronisasi
        database real-time), gunakan gateway server-side atau Google Apps Script resmi perusahaan.
      </p>
    </div>
  );
};
