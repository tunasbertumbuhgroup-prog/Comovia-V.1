import React, { useState, useMemo } from 'react';
import {
  Boxes,
  RotateCw,
  Image as ImageIcon,
  Compass,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import type { CommoditySpec } from '../../types/domain';
import { SPECIMEN_DEFINITIONS, type SpecimenDefinition } from '../../data/storyContent';
import { EDITORIAL_IMAGES } from '../../data/editorialStoryData';
import { CommodityImage } from '../CommodityImage';

const LazyQualitySpecimen3D = React.lazy(() => import('../story/QualitySpecimen3D'));

export type CatalogInspectionMode = 'MODEL_3D' | 'IMAGE_360' | 'IMAGE_GALLERY' | 'COMMODITY_SCENE';

interface UnifiedCommodityViewerProps {
  commodity: CommoditySpec;
  initialMode?: CatalogInspectionMode;
  isId?: boolean;
}

export const UnifiedCommodityViewer: React.FC<UnifiedCommodityViewerProps> = ({
  commodity,
  initialMode = 'MODEL_3D',
  isId = false,
}) => {
  const [activeMode, setActiveMode] = useState<CatalogInspectionMode>(initialMode);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [resetToken, setResetToken] = useState(0);

  // 360 Turntable Drag State
  const [angleDeg, setAngleDeg] = useState(0);
  const [isDragging360, setIsDragging360] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [autoRotate360, setAutoRotate360] = useState(false);

  // Gallery Active Image
  const [galleryIndex, setGalleryIndex] = useState(0);

  // Supply Journey Active Step
  const [journeyStep, setJourneyStep] = useState(0);

  // Find matching specimen definition for 3D
  const matchedSpecimen: SpecimenDefinition = useMemo(() => {
    const idLower = commodity.id.toLowerCase();
    if (idLower.includes('coffee')) return SPECIMEN_DEFINITIONS[0];
    if (idLower.includes('sugar')) return SPECIMEN_DEFINITIONS[1];
    if (idLower.includes('oil') || idLower.includes('vco')) return SPECIMEN_DEFINITIONS[2];
    if (idLower.includes('briquette') || idLower.includes('charcoal')) return SPECIMEN_DEFINITIONS[3];
    if (idLower.includes('copra')) return SPECIMEN_DEFINITIONS[4];
    return SPECIMEN_DEFINITIONS[0];
  }, [commodity.id]);

  // Gallery items for this commodity
  const galleryItems = useMemo(() => {
    return [
      {
        title: isId ? 'Tampilan Utama Produk' : 'Primary Specimen Presentation',
        src: commodity.imageUrl,
        subtitle: `${commodity.name} · ${commodity.origin}`,
      },
      {
        title: isId ? 'Sentra Panen & Budidaya' : 'Harvest Origin & Agricultural Estate',
        src: EDITORIAL_IMAGES.originHarvest,
        subtitle: isId ? 'Bermitra dengan petani & koperasi daerah' : 'Vetted smallholder cooperative harvests',
      },
      {
        title: isId ? 'Laboratorium & Kalibrasi Mutu' : 'Quality Laboratory & Grading Calibration',
        src: EDITORIAL_IMAGES.qualityLab,
        subtitle: isId ? 'Pengujian kadar air, mesh, dan kemurnian' : 'Rigorous moisture, screen & purity testing',
      },
      {
        title: isId ? 'Terminal Maritim & Pengapalan Kontainer' : 'Maritime Terminal Dispatch',
        src: EDITORIAL_IMAGES.maritimePort,
        subtitle: `${commodity.loadingPort} · FCL Container Loading`,
      },
    ];
  }, [commodity, isId]);

  // Supply journey milestones
  const journeyMilestones = useMemo(() => {
    return [
      {
        stage: '01',
        titleEn: 'Regional Origin Sourcing',
        titleId: 'Pengadaan Sentra Daerah',
        location: commodity.origin,
        descriptionEn: `Direct procurement alignment with vetted cooperatives. Selective harvesting and initial sorting at source.`,
        descriptionId: `Penyelarasan pengadaan langsung bersama koperasi daerah. Panen selektif dan sortasi awal di sumber.`,
        metric: `MOQ ${commodity.moqMt} MT`,
      },
      {
        stage: '02',
        titleEn: 'Standard Grading & Moisture Check',
        titleId: 'Grading Standar & Kalibrasi Kadar Air',
        location: 'Laboratory Facility',
        descriptionEn: `Multi-stage brass sieves, magnetic separation, and digital moisture measurement ensuring export tolerance compliance.`,
        descriptionId: `Ayakan bertingkat, pemisah magnetik, dan uji kadar air digital memastikan kepatuhan spesifikasi kontrak ekspor.`,
        metric: commodity.specs[0]?.value || 'Graded Lot',
      },
      {
        stage: '03',
        titleEn: 'Export Packaging & Hermetic Sealing',
        titleId: 'Pengemasan Ekspor & Penyegelan Kedap',
        location: 'Consolidation Center',
        descriptionEn: `Packaged in ${commodity.packagingOptions.join(', ')} with inner moisture barrier liners.`,
        descriptionId: `Dikemas dalam ${commodity.packagingOptions.join(', ')} dengan pelindung kelembapan standar ekspor.`,
        metric: commodity.leadTimeDays,
      },
      {
        stage: '04',
        titleEn: 'Maritime Port Loading & Customs Release',
        titleId: 'Pemuatan Pelabuhan & Kliring Bea Cukai',
        location: commodity.loadingPort,
        descriptionEn: `Container stuffing, phytosanitary clearance, Certificate of Origin (COO), and bill of lading dispatch.`,
        descriptionId: `Pemuatan kontainer, sertifikat fitosanitari, Surat Keterangan Asal (SKA/COO), dan konosemen (B/L).`,
        metric: `HS ${commodity.hsCodeReference}`,
      },
    ];
  }, [commodity]);

  // 360 Handlers
  const handlePointerDown360 = (e: React.PointerEvent) => {
    setIsDragging360(true);
    setDragStartX(e.clientX);
    setAutoRotate360(false);
  };

  const handlePointerMove360 = (e: React.PointerEvent) => {
    if (!isDragging360) return;
    const delta = e.clientX - dragStartX;
    setAngleDeg((prev) => (prev + delta * 0.75 + 360) % 360);
    setDragStartX(e.clientX);
  };

  const handlePointerUp360 = () => {
    setIsDragging360(false);
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-sm border border-[#E5E2DC] bg-[#0B1220] text-[#FAF9F6] shadow-xl">
      {/* Top Inspection Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between border-b border-white/10 bg-[#070C16] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[#DAC088]">
            {commodity.recordId}
          </span>
          <span className="h-3 w-px bg-white/20" aria-hidden="true" />
          <span className="text-xs font-medium text-[#CBD5E1] truncate max-w-[180px] sm:max-w-none">
            {commodity.name}
          </span>
        </div>

        {/* 4 Mode Buttons */}
        <div className="flex items-center gap-1" role="tablist" aria-label="Inspection Modes">
          {[
            { id: 'MODEL_3D' as const, icon: Boxes, labelEn: '3D Specimen', labelId: '3D Spesimen' },
            { id: 'IMAGE_360' as const, icon: RotateCw, labelEn: '360° View', labelId: '360° Turntable' },
            { id: 'IMAGE_GALLERY' as const, icon: ImageIcon, labelEn: 'Gallery', labelId: 'Galeri Foto' },
            { id: 'COMMODITY_SCENE' as const, icon: Compass, labelEn: 'Supply Journey', labelId: 'Alur Pasok' },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveMode(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#6B1D2F] text-[#FAF9F6] shadow-sm'
                    : 'text-[#A1A1AA] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{isId ? tab.labelId : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Inspection Viewport Area */}
      <div className="relative min-h-[380px] sm:min-h-[440px] w-full overflow-hidden bg-[#070C16]">
        {/* MODE 1: MODEL_3D */}
        {activeMode === 'MODEL_3D' && (
          <div className="relative h-[380px] sm:h-[440px] w-full">
            <React.Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[#0D1526] text-xs text-[#DAC088]">
                  <span>Loading 3D Specimen...</span>
                </div>
              }
            >
              <LazyQualitySpecimen3D
                specimen={matchedSpecimen}
                zoomLevel={zoomLevel}
                resetToken={resetToken}
              />
            </React.Suspense>

            {/* 3D Viewport Floating Controls */}
            <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1 rounded-sm border border-white/15 bg-[#0B1220]/80 p-1 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(1.6, z + 0.15))}
                title="Zoom In"
                aria-label="Zoom In"
                className="rounded-sm p-1.5 text-[#CBD5E1] hover:bg-white/10 hover:text-white"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.15))}
                title="Zoom Out"
                aria-label="Zoom Out"
                className="rounded-sm p-1.5 text-[#CBD5E1] hover:bg-white/10 hover:text-white"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomLevel(1);
                  setResetToken((t) => t + 1);
                }}
                title="Reset Rotation & Zoom"
                aria-label="Reset Rotation & Zoom"
                className="rounded-sm p-1.5 text-[#CBD5E1] hover:bg-white/10 hover:text-white"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>

            {/* Specimen Layer Specs Overlay */}
            <div className="absolute top-4 right-4 z-10 hidden max-w-xs sm:block rounded-sm border border-white/10 bg-[#0B1220]/85 p-3 backdrop-blur-md">
              <span className="font-mono text-[10px] tracking-widest uppercase text-[#DAC088]">
                {isId ? 'TOLERANSI SPESIFIKASI' : 'CALIBRATED TOLERANCES'}
              </span>
              <ul className="mt-2 space-y-1.5 text-xs">
                {matchedSpecimen.layers.map((l) => (
                  <li key={l.param} className="flex justify-between gap-3">
                    <span className="text-[#A1A1AA]">{l.param}:</span>
                    <span className="font-mono font-semibold text-[#FAF9F6]">{l.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* MODE 2: IMAGE_360 (Turntable Rotation) */}
        {activeMode === 'IMAGE_360' && (
          <div
            className="relative flex h-[380px] sm:h-[440px] w-full cursor-grab active:cursor-grabbing select-none items-center justify-center p-6"
            onPointerDown={handlePointerDown360}
            onPointerMove={handlePointerMove360}
            onPointerUp={handlePointerUp360}
          >
            {/* Ambient Circular Platform */}
            <div className="relative flex aspect-square h-[280px] sm:h-[340px] items-center justify-center">
              {/* Circular Degrees Ring */}
              <div
                className="absolute inset-0 rounded-full border border-[#C5A25D]/40 transition-transform"
                style={{ transform: `rotate(${angleDeg}deg)` }}
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1.5 h-3 w-3 rounded-full bg-[#DAC088] shadow-[0_0_10px_#DAC088]" />
              </div>

              {/* Product Visual with Perspective Transform */}
              <div
                className="relative h-56 w-56 overflow-hidden rounded-full border-4 border-white/10 shadow-2xl transition-transform"
                style={{
                  transform: `perspective(600px) rotateY(${Math.sin((angleDeg * Math.PI) / 180) * 28}deg) scale(${
                    0.95 + Math.cos((angleDeg * Math.PI) / 180) * 0.05
                  })`,
                }}
              >
                <CommodityImage
                  src={commodity.imageUrl}
                  alt={commodity.name}
                  title={commodity.name}
                  className="h-full w-full object-cover pointer-events-none"
                />
              </div>
            </div>

            {/* Angle Readout & Instructions */}
            <div className="absolute bottom-4 inset-x-4 flex items-center justify-between">
              <span className="rounded-sm border border-white/10 bg-[#0B1220]/80 px-2.5 py-1 font-mono text-xs text-[#DAC088] backdrop-blur-sm">
                TURNTABLE: {Math.round(angleDeg)}°
              </span>
              <span className="text-xs text-[#CBD5E1] bg-[#0B1220]/80 px-2.5 py-1 rounded-sm border border-white/10 backdrop-blur-sm">
                {isId ? 'Geser horizontal untuk memutar 360°' : 'Drag horizontally for 360° rotation'}
              </span>
            </div>
          </div>
        )}

        {/* MODE 3: IMAGE_GALLERY */}
        {activeMode === 'IMAGE_GALLERY' && (
          <div className="relative flex h-[380px] sm:h-[440px] w-full flex-col justify-between">
            {/* Primary Featured Image */}
            <div className="relative flex-1 overflow-hidden bg-black/40">
              <CommodityImage
                src={galleryItems[galleryIndex].src}
                alt={galleryItems[galleryIndex].title}
                title={galleryItems[galleryIndex].title}
                className="h-full w-full object-contain"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070C16] via-[#070C16]/60 to-transparent p-4">
                <p className="font-display text-base font-semibold text-[#FAF9F6]">
                  {galleryItems[galleryIndex].title}
                </p>
                <p className="text-xs text-[#CBD5E1]">{galleryItems[galleryIndex].subtitle}</p>
              </div>

              {/* Prev / Next Arrows */}
              <button
                type="button"
                onClick={() =>
                  setGalleryIndex((idx) => (idx - 1 + galleryItems.length) % galleryItems.length)
                }
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-sm bg-[#0B1220]/80 p-2 text-white hover:bg-[#6B1D2F] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setGalleryIndex((idx) => (idx + 1) % galleryItems.length)}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm bg-[#0B1220]/80 p-2 text-white hover:bg-[#6B1D2F] transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex gap-2 border-t border-white/10 bg-[#0B1220] p-2.5 overflow-x-auto">
              {galleryItems.map((item, idx) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setGalleryIndex(idx)}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-sm border-2 transition-all ${
                    idx === galleryIndex
                      ? 'border-[#DAC088] ring-1 ring-[#DAC088]'
                      : 'border-white/15 opacity-60 hover:opacity-100'
                  }`}
                >
                  <CommodityImage
                    src={item.src}
                    alt={item.title}
                    title={item.title}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MODE 4: COMMODITY_SCENE (Supply Journey Scrubber) */}
        {activeMode === 'COMMODITY_SCENE' && (
          <div className="relative flex h-[380px] sm:h-[440px] w-full flex-col justify-between p-4 sm:p-6">
            {/* Active Milestone Card */}
            <div className="relative z-10 flex-1 rounded-sm border border-white/15 bg-[#0B1220]/80 p-5 sm:p-6 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono text-xs font-semibold tracking-wider text-[#DAC088]">
                  STAGE {journeyMilestones[journeyStep].stage} / 04
                </span>
                <span className="rounded-sm bg-[#6B1D2F]/80 px-2.5 py-0.5 font-mono text-[11px] text-[#FAF9F6]">
                  {journeyMilestones[journeyStep].metric}
                </span>
              </div>

              <h4 className="mt-3 font-display text-xl sm:text-2xl font-semibold text-[#FAF9F6]">
                {isId
                  ? journeyMilestones[journeyStep].titleId
                  : journeyMilestones[journeyStep].titleEn}
              </h4>
              <p className="mt-1 text-xs font-medium text-[#DAC088]">
                {journeyMilestones[journeyStep].location}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                {isId
                  ? journeyMilestones[journeyStep].descriptionId
                  : journeyMilestones[journeyStep].descriptionEn}
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs text-[#CBD5E1]">
                <ShieldCheck className="h-4 w-4 text-[#DAC088]" aria-hidden="true" />
                <span>
                  {isId
                    ? 'Verifikasi kepatuhan inspeksi dan dokumen ekspor resmi'
                    : 'Verified physical batch inspection & export compliance documentation'}
                </span>
              </div>
            </div>

            {/* Stepper Timeline Navigation */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              {journeyMilestones.map((step, idx) => (
                <button
                  key={step.stage}
                  type="button"
                  onClick={() => setJourneyStep(idx)}
                  className={`flex flex-col items-center justify-center rounded-sm border p-2 text-center transition-all ${
                    idx === journeyStep
                      ? 'border-[#DAC088] bg-[#6B1D2F] text-white shadow-md'
                      : 'border-white/10 bg-[#0B1220] text-[#A1A1AA] hover:bg-white/10'
                  }`}
                >
                  <span className="font-mono text-[10px]">STAGE {step.stage}</span>
                  <span className="truncate text-[11px] font-medium max-w-full">
                    {isId ? step.titleId.split(' ')[0] : step.titleEn.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Specs Quick Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-white/10 border-t border-white/10 bg-[#070C16] p-3 text-xs">
        <div className="px-3 py-1">
          <span className="text-[#A1A1AA] block text-[11px]">Origin:</span>
          <span className="font-medium text-[#FAF9F6] truncate block">{commodity.origin}</span>
        </div>
        <div className="px-3 py-1">
          <span className="text-[#A1A1AA] block text-[11px]">MOQ:</span>
          <span className="font-mono font-medium text-[#DAC088]">{commodity.moqMt} MT</span>
        </div>
        <div className="px-3 py-1">
          <span className="text-[#A1A1AA] block text-[11px]">Loading Port:</span>
          <span className="font-medium text-[#FAF9F6] truncate block">{commodity.loadingPort}</span>
        </div>
        <div className="px-3 py-1">
          <span className="text-[#A1A1AA] block text-[11px]">HS Code:</span>
          <span className="font-mono text-[#CBD5E1] truncate block">{commodity.hsCodeReference}</span>
        </div>
      </div>
    </div>
  );
};
