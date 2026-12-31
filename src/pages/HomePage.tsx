import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  CommoditySpec,
  Incoterm,
  PortalAudience,
  PublishedCatalogItem,
  RfqRecord,
} from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { getStoryText } from '../i18n/storyTranslations';
import { isIndonesianLocale } from '../data/storyContent';
import { useRouteSeo } from '../utils/seoMeta';
import { ProductDetailModal } from '../components/ProductDetailModal';
import type { OrderModalTarget } from '../components/OrderModal';
import { StoryNavigation } from '../components/story/StoryNavigation';
import { HeroExperience } from '../components/story/HeroExperience';
import { OriginChapter } from '../components/story/OriginChapter';
import { IdentityChapter } from '../components/story/IdentityChapter';
import { EcosystemChapter } from '../components/story/EcosystemChapter';
import { CommodityPortfolio } from '../components/story/CommodityPortfolio';
import { QualityExplorer } from '../components/story/QualityExplorer';
import { GlobalNetworkScene } from '../components/story/GlobalNetworkScene';
import { BuyerJourney } from '../components/story/BuyerJourney';
import { DigitalEcosystem } from '../components/story/DigitalEcosystem';
import { TrustChapter } from '../components/story/TrustChapter';
import { GrowthRoadmap } from '../components/story/GrowthRoadmap';
import { InquirySection } from '../components/story/InquirySection';
import { WebildDirectorHUD } from '../components/story/webild/WebildDirectorHUD';
import { FullBleedCinemaLayer } from '../components/story/webild/FullBleedCinemaLayer';
import {
  CINEMATIC_SCENE_STOPS,
  type CinematicSceneStop,
} from '../components/story/webild/CinematicAssetConfig';
import { SilentVoiceNarrator } from '../components/story/SilentVoiceNarrator';
import type { SceneAssetMode } from '../components/story/webild/PersistentSceneDirector';

const LazyPersistentSceneDirector = React.lazy(
  () => import('../components/story/webild/PersistentSceneDirector')
);
import {
  WEBILD_STAGES,
  type WebildDisplayMode,
  type WebildStageInfo,
} from '../components/story/webild/WebildTypes';
import { AiConciergeDrawer } from '../components/story/AiConciergeDrawer';
import { Bot } from 'lucide-react';

interface HomePageProps {
  commodities: CommoditySpec[];
  catalogItems: PublishedCatalogItem[];
  onOpenLogin: (audience?: PortalAudience) => void;
  onOpenPortal: () => void;
  onOpenWorkspace: () => void;
  onOpenOrderModal: (target: OrderModalTarget) => void;
  onOpenCostingForCommodity: (commodityId: string) => void;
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
}

export const HomePage: React.FC<HomePageProps> = ({
  commodities,
  catalogItems,
  onOpenPortal,
  onOpenWorkspace,
  onOpenOrderModal,
  onOpenCostingForCommodity,
  onSubmitRfq,
}) => {
  const navigate = useNavigate();
  const { activeLanguage } = useLanguage();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);
  const isId = isIndonesianLocale(activeLanguage.baseCode);
  const [selectedCommodity, setSelectedCommodity] = useState<CommoditySpec | null>(null);
  const [currentStage, setCurrentStage] = useState<WebildStageInfo>(WEBILD_STAGES[0]);
  const [webildMode, setWebildMode] = useState<WebildDisplayMode>('scroll_sync');
  const [assetMode, setAssetMode] = useState<SceneAssetMode>('procedural_pbr');
  const [activeCinemaStop, setActiveCinemaStop] = useState<CinematicSceneStop>(
    CINEMATIC_SCENE_STOPS[0]
  );
  const [conciergeOpen, setConciergeOpen] = useState(false);

  useRouteSeo(story.seo.title, story.seo.description, '/');

  return (
    <div className="relative min-h-screen bg-[#0A0C12] text-[#F8F4EF]">
      {/* Seamless Full-Bleed 8-Act Cinema Photography with 2.5D Depth Parallax */}
      <FullBleedCinemaLayer
        parallaxEnabled={webildMode !== 'editorial_2d'}
        onActiveStopChange={(stop) => setActiveCinemaStop(stop)}
      />

      {/* Transparent WebGL PBR / Optional .glb 3D Overlay */}
      <React.Suspense fallback={null}>
        <LazyPersistentSceneDirector
          mode={webildMode}
          onStageChange={(stage) => setCurrentStage(stage)}
          onAssetModeChange={(next) => setAssetMode(next)}
        />
      </React.Suspense>

      {/* Soft Editorial Contrast Scrim Between Background Cinema/3D and Foreground Copy */}
      <div
        className="pointer-events-none fixed inset-0 z-[2] bg-gradient-to-r from-[#0A0C12]/72 via-[#0A0C12]/36 to-[#0A0C12]/16"
        aria-hidden="true"
      />

      <StoryNavigation
        chapters={story.chapters}
        ariaLabel={story.chrome.chapterNavLabel}
        progressLabel={story.chrome.scrollProgressLabel}
      />

      {/* Seamless Full-Screen Story Chapters Overlaying Continuous Cinema */}
      <div className="comovia-cinema-stage relative z-10">
        {/* Chapter 01 — The Opening */}
        <HeroExperience copy={story.ch01} />

        {/* Chapter 02 — The Origin */}
        <OriginChapter copy={story.ch02} />

        {/* Chapter 03 — The Identity */}
        <IdentityChapter copy={story.ch03} baseCode={activeLanguage.baseCode} />

        {/* Chapter 04 — The Ecosystem */}
        <EcosystemChapter copy={story.ch04} baseCode={activeLanguage.baseCode} />

        {/* Chapter 05 — The Portfolio */}
        <CommodityPortfolio
          copy={story.ch05}
          commodities={commodities}
          catalogItems={catalogItems}
          onInspectCommodity={(commodity) => setSelectedCommodity(commodity)}
          onOpenOrderModal={onOpenOrderModal}
        />

        {/* Chapter 06 — The Standard */}
        <QualityExplorer copy={story.ch06} isId={isId} />

        {/* Chapter 07 — The Network */}
        <GlobalNetworkScene copy={story.ch07} />

        {/* Chapter 08 — The Buyer Journey */}
        <BuyerJourney copy={story.ch08} isId={isId} />

        {/* Chapter 09 — The Digital Ecosystem */}
        <DigitalEcosystem
          copy={story.ch09}
          onOpenPortal={onOpenPortal}
          onOpenWorkspace={onOpenWorkspace}
        />

        {/* Chapter 10 — The Trust */}
        <TrustChapter copy={story.ch10} isId={isId} />

        {/* Chapter 11 — The Future */}
        <GrowthRoadmap copy={story.ch11} isId={isId} />

        {/* Chapter 12 — The Connection */}
        <InquirySection
          copy={story.ch12}
          commodities={commodities}
          onSubmitRfq={onSubmitRfq}
          onOpenWorkspace={onOpenWorkspace}
        />
      </div>

      {/* Floating Borderless 3D Director Trigger (Bottom Right) */}
      <WebildDirectorHUD
        currentStage={currentStage}
        mode={webildMode}
        assetMode={assetMode}
        onModeChange={(m) => setWebildMode(m)}
        onSelectStage={(s) => setCurrentStage(s)}
        isId={isId}
      />

      {/* Silent-first Voice Narrator + Borderless AI Concierge Link (Bottom Left) */}
      <div className="pointer-events-none fixed bottom-4 left-3 z-40 flex flex-col items-start gap-1.5 sm:bottom-6 sm:left-6 sm:flex-row sm:items-center sm:gap-5 comovia-cinema-text">
        <SilentVoiceNarrator activeStop={activeCinemaStop} isId={isId} />
        <button
          type="button"
          onClick={() => setConciergeOpen(true)}
          className="comovia-link-light pointer-events-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E2C799] hover:text-[#F8F4EF]"
          aria-label={isId ? 'Buka AI Trade Concierge' : 'Open AI Trade Concierge'}
        >
          <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="whitespace-nowrap">AI Concierge</span>
        </button>
      </div>

      {/* Product Detail Modal with 4-Mode Unified Viewer */}
      <ProductDetailModal
        commodity={selectedCommodity}
        onClose={() => setSelectedCommodity(null)}
        onRequestRfq={(id) => navigate(`/contact?commodity=${id}`)}
        onOpenCosting={(id) => onOpenCostingForCommodity(id)}
      />

      {/* AI Trade Concierge Drawer */}
      <AiConciergeDrawer
        isOpen={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        isId={isId}
      />
    </div>
  );
};

