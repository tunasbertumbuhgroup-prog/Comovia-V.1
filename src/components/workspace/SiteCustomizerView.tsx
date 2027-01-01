import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Paintbrush,
  RotateCcw,
  Save,
  Type,
  AlertCircle,
} from 'lucide-react';
import { CINEMATIC_SCENE_STOPS } from '../story/webild/CinematicAssetConfig';
import {
  DEFAULT_CINEMA_IMAGES,
  useSiteConfig,
  type SiteConfigData,
} from '../../context/SiteConfigContext';
import { isValidFirestoreSafeUrl, resolveSafeMediaUrl } from '../../utils/partnerHub/documentAccess';

export const SiteCustomizerView: React.FC = () => {
  const { config, syncStatus, saveConfig, resetConfig } = useSiteConfig();
  const [activeTab, setActiveTab] = useState<'copy' | 'assets' | 'theme'>('copy');
  const [draft, setDraft] = useState<SiteConfigData>(config);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleSave = async () => {
    // Validate every cinema image URL
    for (const stop of CINEMATIC_SCENE_STOPS) {
      const url = draft.cinemaImages[stop.id] || '';
      if (url && !isValidFirestoreSafeUrl(url)) {
        setFeedback({
          ok: false,
          text: `URL foto untuk "${stop.actCode}" tidak valid. Gunakan https://, http://, atau jalur /assets/.`,
        });
        return;
      }
    }
    setSaving(true);
    setFeedback(null);
    const res = await saveConfig(draft);
    setSaving(false);
    setFeedback({ ok: res.ok, text: res.message });
  };

  const handleReset = async () => {
    setSaving(true);
    await resetConfig();
    setSaving(false);
    setFeedback({ ok: true, text: 'Seluruh teks & aset latar dikembalikan ke bawaan COMOVIA.' });
  };

  const statusBadge =
    syncStatus === 'synced'
      ? 'Cloud Synced'
      : syncStatus === 'syncing'
      ? 'Syncing…'
      : 'Local Cache';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
            Internal Total Website Customizer (CMS)
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            Kustomisasi Landing Page, Aset Cinema &amp; Tema Default
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Perubahan langsung diterapkan pada halaman publik (/) dan disinkronkan aman untuk Admin
            terverifikasi.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
            {statusBadge}
          </span>
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            data-testid="cms-save-btn"
            onClick={() => void handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Menyimpan…' : 'Simpan & Tayangkan'}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-sm border px-4 py-2.5 text-xs ${
            feedback.ok
              ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-400/50 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {(
          [
            ['copy', 'Teks Landing Page', <Type key="t" className="h-3.5 w-3.5" />],
            ['assets', '8 Foto Latar Cinema', <ImageIcon key="i" className="h-3.5 w-3.5" />],
            ['theme', 'Tema & Auto-Scroll', <Paintbrush key="p" className="h-3.5 w-3.5" />],
          ] as Array<['copy' | 'assets' | 'theme', string, React.ReactNode]>
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === id
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]'
            }`}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'copy' && (
        <section className="grid grid-cols-1 gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs sm:grid-cols-2">
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Eyebrow Pembuka</label>
            <input
              value={draft.hero.eyebrow || ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hero: { ...d.hero, eyebrow: e.target.value } }))
              }
              placeholder="Kosongkan untuk mengikuti teks bahasa default"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Caption Asal / Lokasi</label>
            <input
              value={draft.hero.originCaption || ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hero: { ...d.hero, originCaption: e.target.value } }))
              }
              placeholder="Indonesia → Global Trade Corridors"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium text-[var(--text-secondary)]">Headline Utama (Hero)</label>
            <input
              data-testid="cms-hero-headline"
              value={draft.hero.headline || ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hero: { ...d.hero, headline: e.target.value } }))
              }
              placeholder="Kosongkan untuk mengikuti headline default"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium text-[var(--text-secondary)]">Subheadline / Deskripsi</label>
            <textarea
              rows={3}
              value={draft.hero.subheadline || ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hero: { ...d.hero, subheadline: e.target.value } }))
              }
              placeholder="Narasi singkat pembuka COMOVIA..."
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Teks Link CTA 1 (Story)</label>
            <input
              value={draft.hero.ctaStory || ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hero: { ...d.hero, ctaStory: e.target.value } }))
              }
              placeholder="Explore Story"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Teks Link CTA 2 (Ecosystem)</label>
            <input
              value={draft.hero.ctaEcosystem || ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hero: { ...d.hero, ctaEcosystem: e.target.value } }))
              }
              placeholder="View Ecosystem"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Teks Link CTA 3 (Contact)</label>
            <input
              value={draft.hero.ctaConversation || ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hero: { ...d.hero, ctaConversation: e.target.value } }))
              }
              placeholder="Start Conversation"
              className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
        </section>
      )}

      {activeTab === 'assets' && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CINEMATIC_SCENE_STOPS.map((stop) => {
            const currentUrl = draft.cinemaImages[stop.id] || DEFAULT_CINEMA_IMAGES[stop.id];
            const previewUrl = resolveSafeMediaUrl(currentUrl, stop.imageUrl);
            return (
              <div
                key={stop.id}
                className="flex flex-col gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={previewUrl}
                    alt={stop.titleId}
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 shrink-0 rounded-sm border border-[var(--border-subtle)] object-cover bg-black"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                      {stop.actCode}
                    </p>
                    <p className="font-semibold text-[var(--text-primary)]">{stop.titleId}</p>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          cinemaImages: {
                            ...d.cinemaImages,
                            [stop.id]: DEFAULT_CINEMA_IMAGES[stop.id],
                          },
                        }))
                      }
                      className="mt-1 text-[11px] font-medium text-[var(--accent-primary)] underline underline-offset-2"
                    >
                      Kembalikan default
                    </button>
                  </div>
                </div>
                <input
                  value={currentUrl}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      cinemaImages: { ...d.cinemaImages, [stop.id]: e.target.value },
                    }))
                  }
                  placeholder="https://... atau /assets/aistudio/..."
                  aria-label={`URL foto ${stop.titleId}`}
                  className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)]"
                />
              </div>
            );
          })}
          <p className="md:col-span-2 text-[11px] text-[var(--text-secondary)]">
            Catatan penyimpanan: gunakan URL gambar https:// atau jalur aset lokal /assets/ agar
            performa cepat dan tetap berada di bawah batas kuota dokumen cloud.
          </p>
        </section>
      )}

      {activeTab === 'theme' && (
        <section className="grid grid-cols-1 gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs sm:grid-cols-3">
          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Aksen Merek Utama</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={draft.brandAccentHex}
                onChange={(e) => setDraft((d) => ({ ...d, brandAccentHex: e.target.value }))}
                className="h-9 w-12 cursor-pointer rounded-sm border border-[var(--border-subtle)] bg-transparent"
              />
              <input
                value={draft.brandAccentHex}
                onChange={(e) => setDraft((d) => ({ ...d, brandAccentHex: e.target.value }))}
                className="w-28 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-[var(--text-secondary)]">Mode Default Publik</label>
            <select
              value={draft.defaultPublicTheme}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  defaultPublicTheme: e.target.value === 'light' ? 'light' : 'dark',
                }))
              }
              className="mt-1.5 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-[var(--text-primary)]"
            >
              <option value="dark">Dark (Cinema Gelap)</option>
              <option value="light">Light (Editorial Terang)</option>
            </select>
          </div>

          <div className="flex flex-col justify-center">
            <label className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={draft.autoLazyScrollEnabled}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, autoLazyScrollEnabled: e.target.checked }))
                }
              />
              <span>Aktifkan Auto Lazy-Scroll di Beranda</span>
            </label>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Berhenti otomatis saat pengguna scroll manual; suara narasi tetap terpisah.
            </p>
          </div>
        </section>
      )}
    </div>
  );
};
