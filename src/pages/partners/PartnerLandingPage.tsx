import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronDown, Lock, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPartnerHubText } from '../../i18n/partnerHubText';
import { useRouteSeo } from '../../utils/seoMeta';
import type { PartnerCategory } from '../../types/partnerHub';
import type { PortalAudience } from '../../types/domain';
import { COMOVIA_ADMIN_EMAIL, COMOVIA_ADMIN_PHONE_DISPLAY } from '../../utils/catalogPricing';
import { ThemeQuickToggle } from '../../components/ThemeQuickToggle';

interface LandingProps {
  onOpenLogin: (audience?: PortalAudience) => void;
}

export const PartnerLandingPage: React.FC<LandingProps> = ({ onOpenLogin }) => {
  const { activeLanguage } = useLanguage();
  const pt = getPartnerHubText(activeLanguage.baseCode);
  const isId = pt.isId;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useRouteSeo(
    isId ? 'COMOVIA Partner Hub — Kemitraan Terkurasi' : 'COMOVIA Partner Hub — Curated Partner Network',
    isId
      ? 'Daftar sebagai supplier, produsen, manufaktur, atau mitra strategis COMOVIA dengan privasi harga penuh dan verifikasi transparan.'
      : 'Join COMOVIA as a supplier, producer, manufacturer, or strategic partner with strict price confidentiality and transparent verification.',
    '/partners'
  );

  const categoryKeys: PartnerCategory[] = [
    'producer',
    'supplier',
    'manufacturer',
    'distributor',
    'exporter_importer',
    'strategic_service',
  ];

  const steps = isId
    ? [
        { code: '01', name: 'Daftar Akun', note: 'Pilih satu atau beberapa kategori usaha tanpa akun ganda.' },
        { code: '02', name: 'Lengkapi Profil', note: 'Hanya data esensial yang diwajibkan. Kolom lanjutan opsional.' },
        { code: '03', name: 'Verifikasi', note: 'Tim kepatuhan memeriksa keaslian dokumen & lokasi pasokan.' },
        { code: '04', name: 'Perjanjian', note: 'Penandatanganan digital terotorisasi atas versi kontrak terkunci.' },
        { code: '05', name: 'Katalog & Harga', note: 'Unggah manual atau bantuan AI (wajib konfirmasi Anda). Harga bersifat privat.' },
        { code: '06', name: 'Kolaborasi', note: 'Terima undangan RFQ, kelola kuotasi, dan lacak pemenuhan order.' },
      ]
    : [
        { code: '01', name: 'Register', note: 'Select one or multiple business categories under one organization.' },
        { code: '02', name: 'Submit Essential', note: 'Essential fields shown first; advanced terms remain optional.' },
        { code: '03', name: 'Verification', note: 'Accountable reviewers validate identity and origin documents.' },
        { code: '04', name: 'Agreement', note: 'Explicit authenticated electronic signing bound to locked versions.' },
        { code: '05', name: 'Catalogue & Pricing', note: 'AI-assisted or manual draft review; submitted prices stay strictly private.' },
        { code: '06', name: 'Collaboration', note: 'Receive scoped RFQs, submit versioned quotes, track milestones.' },
      ];

  const faqs = isId
    ? [
        {
          q: 'Siapa yang dapat mendaftar di COMOVIA Partner Hub?',
          a: 'Petani/kelompok tani perorangan, koperasi, CV, PT, manufaktur, distributor, eksportir/importir, dan penyedia layanan logistik atau inspeksi yang memasok atau mendukung rantai pasok komoditas.',
        },
        {
          q: 'Apakah harga yang saya ajukan terlihat oleh kompetitor atau publik?',
          a: 'Tidak. Harga penawaran mitra maupun rincian biaya lanjutan bersifat rahasia penuh. Hanya organisasi Anda dan peran komersial internal COMOVIA yang berwenang yang dapat melihatnya.',
        },
        {
          q: 'Apakah saya wajib mengisi rincian biaya ekspor (Incoterm/ongkos kirim) saat mendaftar?',
          a: 'Tidak. Mode Dasar cukup mencantumkan harga penawaran akhir, mata uang, dan satuan. Anda bahkan dapat mendaftarkan katalog produk terlebih dahulu tanpa harga.',
        },
        {
          q: 'Bagaimana proses verifikasi dan apakah persetujuan dilakukan otomatis oleh AI?',
          a: 'AI hanya membantu merapikan draf katalog dan memeriksa kelengkapan awal. Seluruh persetujuan mitra, publikasi katalog, dan keputusan RFQ selalu dilakukan oleh peninjau manusia yang bertanggung jawab.',
        },
      ]
    : [
        {
          q: 'Who is eligible to join COMOVIA Partner Hub?',
          a: 'Individual growers, farmer groups, cooperatives, CV/PT enterprises, manufacturers, distributors, exporters/importers, and strategic logistics or inspection partners.',
        },
        {
          q: 'Will my submitted prices be exposed to competitors or public buyers?',
          a: 'Never. Submitted supplier offers and cost breakdowns are confidential commercial records accessible only to your authorized organization roles and authorized internal COMOVIA personnel.',
        },
        {
          q: 'Do I have to provide full Incoterms and cost breakdowns for every quote?',
          a: 'No. Basic pricing requires only your final offered price, currency, and unit. Advanced breakdowns stay collapsed and optional unless a specific RFQ explicitly requires them.',
        },
        {
          q: 'Does AI automatically approve my company or publish my prices?',
          a: 'Never. AI produces reviewable drafts with source provenance only. Accountable COMOVIA reviewers make every verification, publication, and selection decision.',
        },
      ];

  return (
    <div className="bg-[#FAF9F6] dark:bg-[#15171B] text-[#1C1C1E] dark:text-[#F3F4F6] transition-colors">
      {/* Editorial Hero */}
      <section className="border-b border-[#E5E2DC] dark:border-[#363C46] bg-[#F4F2ED] dark:bg-[#181B20]">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B1D2F] dark:text-[#D47A91]">
              {pt.brandTag} · {pt.principleBanner}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[#5A5A60] dark:text-[#9BA4B0]">
                {isId ? 'Tema:' : 'Theme:'}
              </span>
              <ThemeQuickToggle showLabel={true} />
            </div>
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
            {isId
              ? 'Jaringan Kemitraan Terkurasi dari Sumber Terpercaya hingga Pasar Global.'
              : 'A Curated Partner Ecosystem Connecting Trusted Origins to Global Markets.'}
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.68] text-[#5A5A60]">
            {isId
              ? 'Ruang kerja digital mitra milik PT. TUNAS BERTUMBUH GROUP untuk registrasi terstruktur, pengelolaan katalog, penawaran harga privat yang terlindungi, serta kolaborasi RFQ dan pengiriman.'
              : 'The structured external workspace of PT. TUNAS BERTUMBUH GROUP for progressive onboarding, provenance-backed catalogue management, confidential pricing, and traceable fulfilment.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/partners/join"
              className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-6 py-3.5 text-xs font-semibold tracking-wide text-[#FAF9F6] transition-colors hover:bg-[#521422]"
            >
              <span>{isId ? 'Daftar Sebagai Mitra' : 'Become a Partner'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <a
              href="#partner-process"
              className="inline-flex items-center gap-2 rounded-sm border border-[#E5E2DC] bg-white px-5 py-3.5 text-xs font-semibold text-[#1C1C1E] transition-colors hover:border-[#6B1D2F]"
            >
              <span>{isId ? 'Pelajari Alur Verifikasi' : 'Learn Verification Process'}</span>
            </a>
            <Link
              to="/hub"
              className="inline-flex items-center gap-2 rounded-sm border border-[#6B1D2F]/30 bg-white px-5 py-3.5 text-xs font-semibold text-[#6B1D2F] transition-colors hover:bg-[#6B1D2F]/5"
            >
              <span>{isId ? 'Buka Partner Hub (/hub)' : 'Open Partner Hub (/hub)'}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Grid */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-sm border border-[#E5E2DC] bg-white p-7 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B1D2F]">
              {isId ? '01 · KEUNTUNGAN KEMITRAAN' : '01 · PARTNERSHIP BENEFITS'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#1C1C1E]">
              {isId ? 'Satu Organisasi, Berbagai Peran Bisnis' : 'One Organization Record, Multiple Business Categories'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5A60]">
              {isId
                ? 'Tidak perlu membuat akun terpisah jika perusahaan Anda berperan ganda sebagai produsen sekaligus eksportir atau manufaktur. Cukup kelola beberapa kategori, lokasi pabrik/kebun, dan hak akses tim dalam satu hub.'
                : 'Operate under one verified organization profile even when your business spans production, distribution, and export logistics.'}
            </p>
            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs text-[#1C1C1E]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" />
                <span>{isId ? 'Mulai dari HP dengan data esensial saja' : 'Mobile-friendly essential onboarding'}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" />
                <span>{isId ? 'Unggah katalog via AI, Manual, atau Hybrid' : 'AI, Manual, or Hybrid catalogue submission'}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" />
                <span>{isId ? 'Undangan RFQ terarah & versi kuotasi tercatat' : 'Scoped RFQ inbox & immutable quote history'}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" />
                <span>{isId ? 'Publikasi katalog diawasi persetujuan internal' : 'Controlled publication gate after approval'}</span>
              </li>
            </ul>
          </div>

          <div className="rounded-sm border border-[#E5E2DC] bg-white p-7 lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#6B1D2F]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em]">
                  {isId ? '02 · KERAHASIAAN KOMERSIAL' : '02 · CONFIDENTIALITY GUARANTEE'}
                </p>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#1C1C1E]">
                {isId ? 'Harga Anda Tidak Pernah Dibuka ke Kompetitor' : 'Zero Competitor Price Exposure'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5A60]">
                {isId
                  ? 'Seluruh harga dasar dan syarat komersial lanjutan hanya dapat diakses oleh organisasi Anda dan tim komersial COMOVIA yang berwenang. Tidak ada penayangan harga otomatis ke publik.'
                  : 'Submitted prices stay strictly isolated per organization and authorized internal buyers. No automatic public marketplace exposure.'}
              </p>
            </div>
            <div className="mt-6 border-t border-[#E5E2DC] pt-4 text-xs text-[#5A5A60]">
              <button
                type="button"
                onClick={() => onOpenLogin('external')}
                className="font-semibold text-[#6B1D2F] hover:underline"
              >
                {isId ? 'Sudah punya akun? Masuk ke Portal Mitra →' : 'Already registered? Sign in to Partner Portal →'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Partner Categories */}
      <section className="border-y border-[#E5E2DC] bg-white py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold text-[#1C1C1E]">
            {isId ? 'Enam Kategori Mitra COMOVIA' : 'Six Eligible Partner Categories'}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryKeys.map((key, idx) => (
              <div key={key} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-5">
                <p className="font-mono text-[11px] text-[#6B1D2F]">0{idx + 1}</p>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-[#1C1C1E]">
                  {pt.categories[key].label}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">{pt.categories[key].desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6-Step Process Overview */}
      <section id="partner-process" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-semibold text-[#1C1C1E]">
          {isId ? 'Alur Kemitraan Enam Tahap' : 'Six-Stage Partner Lifecycle'}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {steps.map((s) => (
            <div key={s.code} className="rounded-sm border border-[#E5E2DC] bg-white p-4">
              <span className="font-mono text-xs font-semibold text-[#6B1D2F]">{s.code}</span>
              <h3 className="mt-1 text-sm font-semibold text-[#1C1C1E]">{s.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">{s.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ & Help Links */}
      <section className="border-t border-[#E5E2DC] bg-[#F4F2ED] py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-[#6B1D2F]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                  {isId ? 'PANDUAN & KEBIJAKAN' : 'HELP & GOVERNANCE'}
                </span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1C1C1E]">
                {isId ? 'Pertanyaan Umum Mitra' : 'Partner FAQ & Guidance'}
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#5A5A60]">
                {isId
                  ? `Butuh bantuan langsung pengisian formulir? Hubungi tim onboarding kami di ${COMOVIA_ADMIN_EMAIL} atau ${COMOVIA_ADMIN_PHONE_DISPLAY}.`
                  : `Need direct assistance? Reach our onboarding desk at ${COMOVIA_ADMIN_EMAIL} or ${COMOVIA_ADMIN_PHONE_DISPLAY}.`}
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-xs">
                <Link to="/partners/legal/privacy" className="font-semibold text-[#6B1D2F] hover:underline">
                  {isId ? 'Pemberitahuan Privasi Mitra' : 'Partner Privacy Notice'}
                </Link>
                <span className="text-[#5A5A60]">·</span>
                <Link to="/partners/legal/terms" className="font-semibold text-[#6B1D2F] hover:underline">
                  {isId ? 'Ketentuan Kemitraan' : 'Partner Terms'}
                </Link>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {faqs.map((item, index) => {
                const open = openFaq === index;
                return (
                  <div key={item.q} className="rounded-sm border border-[#E5E2DC] bg-white">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-xs font-semibold text-[#1C1C1E]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#5A5A60] transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && (
                      <div className="border-t border-[#E5E2DC] px-5 py-3.5 text-xs leading-relaxed text-[#5A5A60]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const PartnerHelpAndLegalPage: React.FC<{
  mode: 'help' | 'privacy' | 'terms';
}> = ({ mode }) => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const titles = {
    help: isId ? 'Bantuan & Panduan Pendaftaran Partner Hub' : 'Partner Hub Help & Guidance',
    privacy: isId ? 'Pemberitahuan Privasi & Perlindungan Data Mitra' : 'Partner Privacy & Data Protection Notice',
    terms: isId ? 'Ketentuan Penggunaan COMOVIA Partner Hub' : 'COMOVIA Partner Hub Terms',
  };

  useRouteSeo(`${titles[mode]} — COMOVIA®`, titles[mode], `/partners/${mode === 'help' ? 'help' : `legal/${mode}`}`);

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E] py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <Link to="/partners" className="text-xs font-semibold text-[#6B1D2F] hover:underline">
          ← {isId ? 'Kembali ke Partner Hub' : 'Back to Partner Hub'}
        </Link>
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-7 space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#1C1C1E]">{titles[mode]}</h1>
          {mode === 'privacy' && (
            <div className="space-y-3 text-xs leading-relaxed text-[#5A5A60]">
              <p>
                {isId
                  ? 'PT. TUNAS BERTUMBUH GROUP (COMOVIA) mengumpulkan data organisasi, penanggung jawab (PIC), lokasi operasional, dan dokumen pendukung sesuai prinsip minimalisasi data untuk keperluan verifikasi kemitraan, kepatuhan kontrak, dan kolaborasi transaksi.'
                  : 'PT. TUNAS BERTUMBUH GROUP (COMOVIA) collects only minimal essential personal and organizational data required for verification, compliance, and operational trade workflows.'}
              </p>
              <p>
                {isId
                  ? 'Seluruh dokumen legal, bukti rekening bank, dan penawaran harga mitra diklasifikasikan sebagai data privat dan tidak pernah dipublikasikan kepada publik maupun kompetitor.'
                  : 'All legal records, masked bank files, and price offers are classified private and never exposed to competitors or public listings without explicit governance.'}
              </p>
              <p className="rounded-sm border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/40 p-3 text-amber-950 dark:text-amber-200">
                {isId
                  ? 'Catatan Tata Kelola: Penerapan UU 27/2022 Pelindungan Data Pribadi, PP 71/2019 (PSE Lingkup Privat), dan standar PSrE TTE ditinjau bersama penasihat hukum sebelum rilis komersial penuh.'
                  : 'Governance Note: Compliance alignment with UU 27/2022 Personal Data Protection, PP 71/2019 PSE, and certified PSrE rules is subject to legal counsel review prior to production launch.'}
              </p>
            </div>
          )}
          {mode === 'terms' && (
            <div className="space-y-3 text-xs leading-relaxed text-[#5A5A60]">
              <p>
                {isId
                  ? 'Pengiriman pendaftaran, pengajuan katalog, maupun permohonan dukungan melalui COMOVIA Partner Hub tidak secara otomatis menjamin persetujuan, pengadaan, pendanaan, atau penerbitan kontrak tanpa evaluasi dan persetujuan resmi tim internal COMOVIA.'
                  : 'Submitting an onboarding application, catalogue entry, or support request does not guarantee approval, procurement commitment, funding, or contract execution.'}
              </p>
              <p>
                {isId
                  ? 'Untuk perjanjian yang berkekuatan hukum, persetujuan hanya sah apabila ditandatangani oleh penandatangan berwenang atas versi dokumen terkunci melalui alur tanda tangan elektronik yang terverifikasi (bukan sekadar gambar stempel).'
                  : 'Legally binding agreements require explicit authenticated signing by authorized signatories against locked document versions (never a scanned stamp image alone).'}
              </p>
            </div>
          )}
          {mode === 'help' && (
            <div className="space-y-3 text-xs leading-relaxed text-[#5A5A60]">
              <p>
                {isId
                  ? 'Ikuti prinsip Simple by Default saat mengisi pendaftaran: cukup isi bidang bertanda Wajib (M) dan Kondisi (C) yang berlaku pada jenis usaha Anda. Draf otomatis tersimpan di perangkat Anda.'
                  : 'Complete only fields marked Mandatory (M) or Conditional (C) matching your entity type. Drafts autosave continuously.'}
              </p>
              <Link
                to="/partners/join"
                className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#521422]"
              >
                {isId ? 'Mulai Pengajuan Mitra →' : 'Start Partner Application →'}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
