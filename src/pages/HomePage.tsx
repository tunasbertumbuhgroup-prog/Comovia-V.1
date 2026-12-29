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

const LazyPersistentSceneDirector = React.lazy(
  () => import('../components/story/webild/PersistentSceneDirector')
);
import {
  WEBILD_STAGES,
  type WebildDisplayMode,
  type WebildStageInfo,
} from '../components/story/webild/WebildTypes';
import { AiConciergeDrawer } from '../components/story/AiConciergeDrawer';
import { Bot, Sparkles } from 'lucide-react';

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
  const [conciergeOpen, setConciergeOpen] = useState(false);

  useRouteSeo(story.seo.title, story.seo.description, '/');

  return (
    <div className="relative min-h-screen text-[#1C1C1E]">
      {/* Persistent Webild 3D Scene Director in Background */}
      <React.Suspense fallback={null}>
        <LazyPersistentSceneDirector
          mode={webildMode}
          onStageChange={(stage) => setCurrentStage(stage)}
        />
      </React.Suspense>

      <StoryNavigation
        chapters={story.chapters}
        ariaLabel={story.chrome.chapterNavLabel}
        progressLabel={story.chrome.scrollProgressLabel}
      />

      {/* Main Content Sections Overlaying 3D Scene */}
      <div className="relative z-10">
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

      {/* Floating 3D Director HUD (Bottom Right) */}
      <WebildDirectorHUD
        currentStage={currentStage}
        mode={webildMode}
        onModeChange={(m) => setWebildMode(m)}
        onSelectStage={(s) => setCurrentStage(s)}
        isId={isId}
      />

      {/* Floating AI Trade Concierge Launcher (Bottom Left) */}
      <div className="fixed bottom-4 left-3 z-40 sm:bottom-6 sm:left-6">
        <button
          type="button"
          onClick={() => setConciergeOpen(true)}
          className="group inline-flex h-10 items-center gap-2 rounded-sm border border-[#C5A25D]/40 bg-[#0B1220]/90 px-2.5 sm:h-auto sm:gap-2.5 sm:px-3.5 sm:py-2 text-xs font-semibold text-[#FAF9F6] shadow-xl backdrop-blur-md transition-all hover:border-[#DAC088] hover:bg-[#6B1D2F]"
          aria-label={isId ? 'Buka AI Trade Concierge' : 'Open AI Trade Concierge'}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-sm bg-[#6B1D2F] text-white group-hover:bg-[#87263C]">
            <Bot className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[11px] font-semibold text-[#FAF9F6] whitespace-nowrap">
              AI Concierge
            </span>
            <span className="hidden sm:flex text-[9px] font-mono text-[#DAC088] items-center gap-1 whitespace-nowrap">
              <Sparkles className="h-2 w-2" />
              {isId ? 'Konsultasi Perdagangan' : 'Trade Desk'}
            </span>
          </div>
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
