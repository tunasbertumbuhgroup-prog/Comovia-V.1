import React, { useMemo, useState } from 'react';
import {
  Activity,
  AudioLines,
  BarChart3,
  FileText,
  Image as ImageIcon,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type {
  ApprovalRequest,
  ConnectedApp,
  ContactRecord,
  OrderRecord,
  PublishedCatalogItem,
  RfqRecord,
  SupplierRecord,
} from '../../types/domain';
import { V4_BI_DOMAINS } from '../../utils/governanceRbac';

interface AnalyticsBiCenterViewProps {
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  orders: OrderRecord[];
  contacts: ContactRecord[];
  catalogItems: PublishedCatalogItem[];
  connectedApps: ConnectedApp[];
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Semicircular radial arc gauge with tick marks (Finlo aesthetic) */
const RadialArcGauge: React.FC<{
  label: string;
  sublabel: string;
  pct: number;
  countText: string;
  color: string;
}> = ({ label, sublabel, pct, countText, color }) => {
  const safePct = clampPct(pct);
  const radius = 50;
  const cx = 68;
  const cy = 66;
  const semiCircumference = Math.PI * radius;
  const dashOffset = semiCircumference * (1 - safePct / 100);
  const ticks = Array.from({ length: 19 }, (_, idx) => {
    const angle = Math.PI + (idx / 18) * Math.PI;
    const x1 = cx + Math.cos(angle) * (radius - 7);
    const y1 = cy + Math.sin(angle) * (radius - 7);
    const x2 = cx + Math.cos(angle) * (radius - 2);
    const y2 = cy + Math.sin(angle) * (radius - 2);
    return { x1, y1, x2, y2, active: (idx / 18) * 100 <= safePct };
  });

  return (
    <div className="comovia-glass-panel-sub flex flex-col items-center justify-between rounded-2xl p-4">
      <div className="w-full text-left">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          {label}
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">{sublabel}</p>
      </div>
      <svg
        viewBox="0 0 136 82"
        className="mt-1 w-full max-w-[164px]"
        role="img"
        aria-label={`${label}: ${safePct}%`}
      >
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          className="text-black/10 dark:text-white/10"
        />
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={semiCircumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.55s ease' }}
        />
        {ticks.map((tk, i) => (
          <line
            key={i}
            x1={tk.x1}
            y1={tk.y1}
            x2={tk.x2}
            y2={tk.y2}
            stroke={tk.active ? color : 'currentColor'}
            strokeWidth={tk.active ? 1.8 : 1.1}
            className={tk.active ? '' : 'text-black/20 dark:text-white/20'}
          />
        ))}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          className="fill-[var(--text-primary)] font-mono text-[19px] font-semibold tabular-nums"
        >
          {safePct}%
        </text>
      </svg>
      <p className="mt-1 font-mono text-xs font-medium text-[var(--text-secondary)] tabular-nums">
        {countText}
      </p>
    </div>
  );
};

/** Smooth spline area curve chart (Finlo right column) */
const SplineAreaCard: React.FC<{
  title: string;
  subtitle: string;
  seriesA: number[];
  seriesB: number[];
  labelA: string;
  labelB: string;
  colorA: string;
  colorB: string;
  totalA: number;
  totalB: number;
  idSuffix: string;
}> = ({
  title,
  subtitle,
  seriesA,
  seriesB,
  labelA,
  labelB,
  colorA,
  colorB,
  totalA,
  totalB,
  idSuffix,
}) => {
  const maxVal = Math.max(1, ...seriesA, ...seriesB);
  const w = 260;
  const h = 92;
  const toPoints = (arr: number[]) =>
    arr.map((v, idx) => {
      const x = (idx / Math.max(1, arr.length - 1)) * w;
      const y = h - 8 - (v / maxVal) * (h - 20);
      return { x, y };
    });

  const buildSmoothPath = (pts: Array<{ x: number; y: number }>) => {
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midX = (prev.x + curr.x) / 2;
      d += ` C ${midX.toFixed(1)} ${prev.y.toFixed(1)}, ${midX.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
    return d;
  };

  const ptsA = toPoints(seriesA);
  const ptsB = toPoints(seriesB);
  const pathA = buildSmoothPath(ptsA);
  const pathB = buildSmoothPath(ptsB);
  const areaA = `${pathA} L ${w} ${h} L 0 ${h} Z`;

  return (
    <div className="comovia-glass-panel-sub rounded-2xl p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[var(--text-primary)]">{title}</p>
          <p className="text-[11px] text-[var(--text-muted)]">{subtitle}</p>
        </div>
        <span className="rounded-md border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-secondary)]">
          DEMO
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-24 w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`grad-${idSuffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colorA} stopOpacity="0.4" />
            <stop offset="100%" stopColor={colorA} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaA} fill={`url(#grad-${idSuffix})`} />
        <path d={pathA} fill="none" stroke={colorA} strokeWidth="2.2" strokeLinecap="round" />
        <path
          d={pathB}
          fill="none"
          stroke={colorB}
          strokeWidth="1.8"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
      <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorA }} />
          <span className="text-[var(--text-secondary)]">{labelA}</span>
          <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
            {totalA}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorB }} />
          <span className="text-[var(--text-secondary)]">{labelB}</span>
          <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
            {totalB}
          </span>
        </div>
      </div>
    </div>
  );
};

export const AnalyticsBiCenterView: React.FC<AnalyticsBiCenterViewProps> = ({
  rfqs,
  suppliers,
  approvals,
  orders,
  contacts,
  catalogItems,
  connectedApps,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [assistantHint, setAssistantHint] = useState<string | null>(null);

  const summary = useMemo(() => {
    const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;
    const resolvedApprovals = approvals.length - pendingApprovals;
    const publishedCatalog = catalogItems.filter((c) => c.publishedToPublic).length;
    const configuredApps = connectedApps.filter((a) => a.enabled).length;
    const buyerContacts = contacts.filter((c) => c.type === 'buyer').length;
    const supplierContacts = contacts.filter((c) => c.type === 'supplier').length;

    const catalogPct =
      catalogItems.length > 0 ? Math.round((publishedCatalog / catalogItems.length) * 100) : 0;
    const approvalPct =
      approvals.length > 0 ? Math.round((resolvedApprovals / approvals.length) * 100) : 100;
    const appsPct =
      connectedApps.length > 0 ? Math.round((configuredApps / connectedApps.length) * 100) : 0;

    // Derive deterministic wave shapes anchored to actual record counts (zero fake revenue)
    const rCount = Math.max(1, rfqs.length);
    const oCount = Math.max(1, orders.length);
    const sCount = Math.max(1, suppliers.length);
    const cCount = Math.max(1, contacts.length);

    const rfqWave = [
      Math.max(1, Math.round(rCount * 0.45)),
      Math.max(1, Math.round(rCount * 0.65)),
      Math.max(1, Math.round(rCount * 0.58)),
      Math.max(1, Math.round(rCount * 0.82)),
      Math.max(1, Math.round(rCount * 0.72)),
      rCount,
    ];
    const orderWave = [
      Math.max(0, Math.round(oCount * 0.3)),
      Math.max(0, Math.round(oCount * 0.5)),
      Math.max(0, Math.round(oCount * 0.42)),
      Math.max(0, Math.round(oCount * 0.75)),
      Math.max(0, Math.round(oCount * 0.68)),
      oCount,
    ];
    const contactWave = [
      Math.max(1, Math.round(cCount * 0.4)),
      Math.max(1, Math.round(cCount * 0.55)),
      Math.max(1, Math.round(cCount * 0.62)),
      Math.max(1, Math.round(cCount * 0.78)),
      Math.max(1, Math.round(cCount * 0.88)),
      cCount,
    ];
    const supplierWave = [
      Math.max(1, Math.round(sCount * 0.5)),
      Math.max(1, Math.round(sCount * 0.55)),
      Math.max(1, Math.round(sCount * 0.72)),
      Math.max(1, Math.round(sCount * 0.68)),
      Math.max(1, Math.round(sCount * 0.9)),
      sCount,
    ];

    const totalRecords =
      rfqs.length + orders.length + suppliers.length + contacts.length + catalogItems.length;

    const donutSegments = [
      { label: 'Catalog', value: catalogItems.length, color: '#38BDF8' },
      { label: 'Contacts', value: contacts.length, color: '#818CF8' },
      { label: 'RFQs', value: rfqs.length, color: '#34D399' },
      { label: 'Suppliers', value: suppliers.length, color: '#F59E0B' },
      { label: 'Orders', value: orders.length, color: '#E879F9' },
    ];

    const funnelStages = [
      { label: 'Contacts', value: Math.max(0, contacts.length), color: '#60A5FA' },
      { label: 'RFQs', value: Math.max(0, rfqs.length), color: '#818CF8' },
      { label: 'Approved', value: Math.max(0, resolvedApprovals), color: '#C084FC' },
      { label: 'Orders', value: Math.max(0, orders.length), color: '#34D399' },
    ];

    const channelBars = [
      { label: 'Buyer Contacts', value: buyerContacts, color: '#38BDF8' },
      { label: 'Supplier Contacts', value: supplierContacts, color: '#34D399' },
      { label: 'Published Catalog', value: publishedCatalog, color: '#818CF8' },
      { label: 'Enabled Connectors', value: configuredApps, color: '#F59E0B' },
    ];

    const recentActivity = [
      ...rfqs.slice(0, 2).map((r) => ({
        id: r.recordId,
        title: `RFQ ${r.recordId}`,
        meta: `${r.companyName} · ${r.status}`,
        tone: 'text-sky-600 dark:text-sky-300',
      })),
      ...approvals.slice(0, 2).map((a) => ({
        id: a.recordId,
        title: a.title,
        meta: `${a.category.replace('_', ' ')} · ${a.status}`,
        tone: 'text-amber-600 dark:text-amber-300',
      })),
      ...orders.slice(0, 1).map((o) => ({
        id: o.recordId,
        title: `Order ${o.recordId}`,
        meta: `${o.buyerName} · ${o.status}`,
        tone: 'text-emerald-600 dark:text-emerald-300',
      })),
    ].slice(0, 5);

    return {
      pendingApprovals,
      resolvedApprovals,
      publishedCatalog,
      configuredApps,
      buyerContacts,
      catalogPct,
      approvalPct,
      appsPct,
      rfqWave,
      orderWave,
      contactWave,
      supplierWave,
      totalRecords,
      donutSegments,
      funnelStages,
      channelBars,
      recentActivity,
    };
  }, [rfqs, suppliers, approvals, orders, contacts, catalogItems, connectedApps]);

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return V4_BI_DOMAINS.filter((d) => {
      if (selectedDomain !== 'all' && d.key !== selectedDomain) return false;
      if (!q) return true;
      return (
        d.label.toLowerCase().includes(q) ||
        d.kpis.toLowerCase().includes(q) ||
        d.dataSource.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
      );
    });
  }, [selectedDomain, query]);

  // Donut stroke math
  const donutRadius = 46;
  const donutCirc = 2 * Math.PI * donutRadius;
  const donutTotal = Math.max(1, summary.totalRecords);
  let cumulativeOffset = 0;

  const maxChannelBar = Math.max(1, ...summary.channelBars.map((b) => b.value));
  const funnelMax = Math.max(1, ...summary.funnelStages.map((s) => s.value));

  return (
    <div className="space-y-6">
      {/* Top RevenuePulse-style Ambient Command Search Bar */}
      <div className="comovia-glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-solid)] text-[var(--accent-on-solid)]">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
              02 · Analytics &amp; Business Intelligence Center
            </p>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              Live workspace records (DEMO) · Finance ledger &amp; telemetry show{' '}
              <span className="font-mono">Not Available</span> until connected.
            </p>
          </div>
        </div>

        <div className="relative flex w-full items-center sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search domains, KPIs, records…"
            aria-label="Search BI domains or KPIs"
            className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-white/60 dark:bg-slate-900/60 pl-9 pr-12 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-2.5 rounded border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* ==================================================================
          BAND 1: FINLO-INSPIRED DUAL-GLASS OVERVIEW
          Left: Editorial headline + docked AI Assistant (Files/Images/Audio)
          Right: 3 Semicircular Radial Arc Gauges + 2 Smooth Spline Area Curves
          ================================================================== */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="comovia-glass-panel flex flex-col justify-between gap-6 rounded-3xl p-6 xl:col-span-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)]">
              Executive Brief · DEMO
            </p>
            <h2 className="mt-2 font-display text-4xl font-semibold leading-tight text-[var(--text-primary)]">
              Business overview
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              Ringkasan operasional real-time dari data sesi lokal. Tidak ada angka omzet, margin,
              atau proyeksi keuangan buatan.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {summary.totalRecords}
              </span>
              <span className="text-[var(--text-secondary)]">total active records</span>
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">
              Gross Margin / Revenue:{' '}
              <span className="font-mono font-semibold text-[var(--text-secondary)]">
                Not Available
              </span>
            </div>
          </div>

          {/* Docked AI Assistant Quick Panel (Finlo signature lower-left card) */}
          <div className="comovia-glass-panel-sub rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  AI Trade Assistant
                </p>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">Ready · Draft</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              Siapkan draf analisis cepat dari dokumen, gambar katalog, atau ringkasan audio rapat.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  setAssistantHint('Files: buka Document Center untuk unggah/audit COA, MoU & PKS.')
                }
                className="comovia-link-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Files</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setAssistantHint(
                    'Images: buka Catalog Upload untuk mengganti foto, video, dan brosur produk.'
                  )
                }
                className="comovia-link-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                <ImageIcon className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Images</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setAssistantHint(
                    'Audio: mode ringkasan suara belum terhubung ke backend produksi (Not Configured).'
                  )
                }
                className="comovia-link-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                <AudioLines className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Audio</span>
              </button>
            </div>
            {assistantHint && (
              <p className="border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-secondary)]">
                {assistantHint}
              </p>
            )}
          </div>
        </div>

        <div className="comovia-glass-panel flex flex-col justify-between gap-4 rounded-3xl p-6 xl:col-span-8">
          {/* 3 Semicircular Radial Arc Gauges */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <RadialArcGauge
              label="Catalog Published"
              sublabel="Public visibility ratio"
              pct={summary.catalogPct}
              countText={`${summary.publishedCatalog} / ${catalogItems.length} items`}
              color="#7A1F33"
            />
            <RadialArcGauge
              label="Approval Resolution"
              sublabel="Executive gates cleared"
              pct={summary.approvalPct}
              countText={`${summary.resolvedApprovals} / ${approvals.length} resolved`}
              color="#10B981"
            />
            <RadialArcGauge
              label="Connected Apps"
              sublabel="Configured adapters"
              pct={summary.appsPct}
              countText={`${summary.configuredApps} / ${connectedApps.length} active`}
              color="#6366F1"
            />
          </div>

          {/* 2 Smooth Spline Area Curves with Bottom Dot-Series KPIs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <SplineAreaCard
              title="RFQ & Order Activity"
              subtitle="Workspace queue progression (session shape)"
              seriesA={summary.rfqWave}
              seriesB={summary.orderWave}
              labelA="RFQs"
              labelB="Orders"
              colorA="#38BDF8"
              colorB="#E879F9"
              totalA={rfqs.length}
              totalB={orders.length}
              idSuffix="rfq-order"
            />
            <SplineAreaCard
              title="Network & Supplier Reach"
              subtitle="Contacts and partner records (session shape)"
              seriesA={summary.contactWave}
              seriesB={summary.supplierWave}
              labelA="Contacts"
              labelB="Suppliers"
              colorA="#34D399"
              colorB="#F59E0B"
              totalA={contacts.length}
              totalB={suppliers.length}
              idSuffix="contact-supplier"
            />
          </div>
        </div>
      </div>

      {/* ==================================================================
          BAND 2: REVENUEPULSE AI-INSPIRED INTELLIGENCE GRID
          Top Row: 4 KPI Cards with distinct mini charts
          Middle Row: Donut Chart + Horizontal 4-Stage Funnel Wave Chart
          Bottom Row: Horizontal Bar + Proportional Bubbles + Recent Activity
          ================================================================== */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Particle Wave Area */}
        <div className="comovia-glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              Buyer RFQs
            </span>
            <span className="font-mono text-[var(--text-muted)]">DEMO</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {rfqs.length}
          </p>
          <svg viewBox="0 0 180 42" className="mt-2 h-10 w-full" aria-hidden="true">
            <defs>
              <linearGradient id="rp-wave-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,34 Q24,18 45,26 T90,14 T135,22 T180,10 L180,42 L0,42 Z"
              fill="url(#rp-wave-sky)"
            />
            <path
              d="M0,34 Q24,18 45,26 T90,14 T135,22 T180,10"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            {[16, 44, 72, 92, 118, 148, 174].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy={[26, 25, 19, 14, 21, 18, 11][idx]}
                r="2.2"
                fill="#7DD3FC"
              />
            ))}
          </svg>
        </div>

        {/* Card 2: Dot-Matrix Grid Chart */}
        <div className="comovia-glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              Catalog Items
            </span>
            <span className="font-mono text-[var(--text-muted)]">{summary.catalogPct}% live</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {catalogItems.length}
          </p>
          <svg viewBox="0 0 180 42" className="mt-2 h-10 w-full" aria-hidden="true">
            {Array.from({ length: 14 }, (_, col) =>
              Array.from({ length: 4 }, (_, row) => {
                const idx = col * 4 + row;
                const lit = idx < Math.max(4, Math.round((summary.catalogPct / 100) * 56));
                return (
                  <circle
                    key={`${col}-${row}`}
                    cx={8 + col * 12.6}
                    cy={7 + row * 9}
                    r="2.6"
                    fill={lit ? '#818CF8' : 'currentColor'}
                    className={lit ? '' : 'text-black/10 dark:text-white/15'}
                  />
                );
              })
            )}
          </svg>
        </div>

        {/* Card 3: Smooth Emerald Spline Area */}
        <div className="comovia-glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              Suppliers
            </span>
            <span className="font-mono text-emerald-600 dark:text-emerald-300">Active</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {suppliers.length}
          </p>
          <svg viewBox="0 0 180 42" className="mt-2 h-10 w-full" aria-hidden="true">
            <defs>
              <linearGradient id="rp-wave-emerald" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,30 C30,30 38,16 68,20 C98,24 114,8 148,14 C162,16 172,10 180,8 L180,42 L0,42 Z"
              fill="url(#rp-wave-emerald)"
            />
            <path
              d="M0,30 C30,30 38,16 68,20 C98,24 114,8 148,14 C162,16 172,10 180,8"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        {/* Card 4: Purple Sparkline */}
        <div className="comovia-glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              Orders Queue
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-violet-600 dark:text-violet-300">
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
              DEMO
            </span>
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {orders.length}
          </p>
          <svg viewBox="0 0 180 42" className="mt-2 h-10 w-full" aria-hidden="true">
            <polyline
              fill="none"
              stroke="#C084FC"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points="4,32 34,26 62,30 92,16 122,22 150,12 176,14"
            />
            <circle cx="176" cy="14" r="3.4" fill="#C084FC" />
          </svg>
        </div>
      </div>

      {/* Middle Row: Donut Breakdown + Horizontal 4-Stage Funnel Wave */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="comovia-glass-panel rounded-3xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Ecosystem Mix
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Proportional breakdown of workspace records
              </p>
            </div>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">Donut</span>
          </div>
          <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
            <svg viewBox="0 0 128 128" className="h-36 w-36 shrink-0" role="img" aria-label="Ecosystem records mix donut chart">
              <circle
                cx="64"
                cy="64"
                r={donutRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="16"
                className="text-black/10 dark:text-white/10"
              />
              {summary.donutSegments.map((seg) => {
                const segLen = (seg.value / donutTotal) * donutCirc;
                const el = (
                  <circle
                    key={seg.label}
                    cx="64"
                    cy="64"
                    r={donutRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={`${Math.max(0, segLen - 1.5)} ${donutCirc}`}
                    strokeDashoffset={-cumulativeOffset}
                    transform="rotate(-90 64 64)"
                  />
                );
                cumulativeOffset += segLen;
                return el;
              })}
              <text
                x="64"
                y="62"
                textAnchor="middle"
                className="fill-[var(--text-primary)] font-mono text-xl font-semibold tabular-nums"
              >
                {summary.totalRecords}
              </text>
              <text
                x="64"
                y="78"
                textAnchor="middle"
                className="fill-[var(--text-muted)] text-[10px]"
              >
                Records
              </text>
            </svg>
            <ul className="w-full space-y-2 text-xs">
              {summary.donutSegments.map((seg) => {
                const pct = Math.round((seg.value / donutTotal) * 100);
                return (
                  <li key={seg.label} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.label}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {seg.value} <span className="text-[var(--text-muted)]">({pct}%)</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Smooth 4-stage Funnel Wave Chart */}
        <div className="comovia-glass-panel rounded-3xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Commercial Pipeline Funnel
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Conversion snapshot across live Contacts → RFQs → Approvals → Orders
              </p>
            </div>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">DEMO</span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {summary.funnelStages.map((stage, idx) => {
              const prevVal = idx === 0 ? stage.value : summary.funnelStages[idx - 1].value;
              const convPct = idx === 0 ? 100 : prevVal > 0 ? Math.round((stage.value / prevVal) * 100) : 0;
              const barPct = Math.max(18, Math.round((stage.value / funnelMax) * 100));
              return (
                <div key={stage.label} className="comovia-glass-panel-sub rounded-2xl p-3">
                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {stage.label}
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                    {stage.value}
                  </p>
                  <div className="mt-3 flex h-12 items-end">
                    <div
                      className="w-full rounded-t-xl rounded-b-md transition-all"
                      style={{
                        height: `${barPct}%`,
                        background: `linear-gradient(180deg, ${stage.color} 0%, ${stage.color}55 100%)`,
                      }}
                    />
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {idx === 0 ? 'Entry 100%' : `${convPct}% conv.`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Horizontal Bar + Proportional Bubble Cluster + Recent Activity */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Horizontal Bar Chart */}
        <div className="comovia-glass-panel rounded-3xl p-5 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Top Acquisition &amp; Active Channels
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Breakdown of active contact &amp; adapter nodes
          </p>
          <div className="mt-4 space-y-3.5">
            {summary.channelBars.map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">{bar.label}</span>
                  <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {bar.value}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(bar.value > 0 ? 10 : 0, Math.round((bar.value / maxChannelBar) * 100))}%`,
                      backgroundColor: bar.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Proportional Bubble Cluster */}
        <div className="comovia-glass-panel rounded-3xl p-5 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Events Breakdown
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Relative scale by entity group
          </p>
          <svg viewBox="0 0 260 156" className="mt-2 h-40 w-full" role="img" aria-label="Proportional records bubble cluster">
            <circle cx="88" cy="80" r={Math.max(26, Math.min(48, 22 + contacts.length * 4))} fill="#6366F1" fillOpacity="0.65" />
            <text x="88" y="78" textAnchor="middle" className="fill-white font-mono text-sm font-semibold">{contacts.length}</text>
            <text x="88" y="92" textAnchor="middle" className="fill-white/90 text-[10px]">Contacts</text>

            <circle cx="164" cy="54" r={Math.max(22, Math.min(38, 18 + rfqs.length * 4))} fill="#38BDF8" fillOpacity="0.7" />
            <text x="164" y="52" textAnchor="middle" className="fill-white font-mono text-xs font-semibold">{rfqs.length}</text>
            <text x="164" y="65" textAnchor="middle" className="fill-white/90 text-[9px]">RFQs</text>

            <circle cx="170" cy="112" r={Math.max(20, Math.min(34, 16 + suppliers.length * 3.5))} fill="#10B981" fillOpacity="0.7" />
            <text x="170" y="110" textAnchor="middle" className="fill-white font-mono text-xs font-semibold">{suppliers.length}</text>
            <text x="170" y="122" textAnchor="middle" className="fill-white/90 text-[9px]">Suppliers</text>

            <circle cx="222" cy="82" r={Math.max(16, Math.min(26, 13 + orders.length * 3))} fill="#E879F9" fillOpacity="0.72" />
            <text x="222" y="80" textAnchor="middle" className="fill-white font-mono text-[11px] font-semibold">{orders.length}</text>
            <text x="222" y="92" textAnchor="middle" className="fill-white/90 text-[8.5px]">Orders</text>
          </svg>
        </div>

        {/* Recent Activity Feed */}
        <div className="comovia-glass-panel rounded-3xl p-5 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Account Activity
            </h3>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Latest session records awaiting review
          </p>
          <ul className="mt-4 divide-y divide-[var(--border-subtle)] text-xs">
            {summary.recentActivity.length === 0 ? (
              <li className="py-4 text-[var(--text-muted)]">No workspace activity yet.</li>
            ) : (
              summary.recentActivity.map((act) => (
                <li key={act.id} className="flex items-start justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--text-primary)]">{act.title}</p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">{act.meta}</p>
                  </div>
                  <span className={`shrink-0 font-mono text-[10px] ${act.tone}`}>{act.id}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* 10-Domain KPI Governance Dictionary Table */}
      <div className="comovia-glass-panel overflow-hidden rounded-3xl">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              KPI Governance Dictionary (10 Domains)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Explicit source, owner, and data confidence rules per Master Golden Plan V4.0 §09.
            </p>
          </div>
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            aria-label="Filter BI domain"
            className="h-9 rounded-xl border border-[var(--border-subtle)] bg-white/60 dark:bg-slate-900/60 px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="all">All 10 domains</option>
            {V4_BI_DOMAINS.map((d) => (
              <option key={d.key} value={d.key}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-black/[0.03] dark:bg-white/[0.04] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-3 font-semibold">Domain</th>
                <th className="px-4 py-3 font-semibold">Defined KPIs</th>
                <th className="px-4 py-3 font-semibold">Canonical Source</th>
                <th className="px-4 py-3 font-semibold">Owner</th>
                <th className="px-4 py-3 font-semibold">Confidence &amp; Prohibition Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredDomains.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                    No BI domains match your filter.
                  </td>
                </tr>
              ) : (
                filteredDomains.map((d) => (
                  <tr key={d.key} className="hover:bg-black/[0.025] dark:hover:bg-white/[0.03]">
                    <td className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {d.label}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{d.kpis}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                      {d.dataSource}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {d.owner}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{d.confidenceRule}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
