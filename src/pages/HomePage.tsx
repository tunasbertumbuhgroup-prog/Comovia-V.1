import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { useSiteConfig } from '../context/SiteConfigContext';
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
import {
  WEBILD_STAGES,
  type WebildDisplayMode,
  type WebildStageInfo,
} from '../components/story/webild/WebildTypes';
import { AiConciergeDrawer } from '../components/story/AiConciergeDrawer';
import { Bot, Pause, Play } from 'lucide-react';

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
  const { config: siteConfig } = useSiteConfig();
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);
  const isId = isIndonesianLocale(activeLanguage.baseCode);
  const [selectedCommodity, setSelectedCommodity] = useState<CommoditySpec | null>(null);
  const [currentStage, setCurrentStage] = useState<WebildStageInfo>(WEBILD_STAGES[0]);
  const [webildMode, setWebildMode] = useState<WebildDisplayMode>('scroll_sync');
  const [activeCinemaStop, setActiveCinemaStop] = useState<CinematicSceneStop>(
    CINEMATIC_SCENE_STOPS[0]
  );
  const [conciergeOpen, setConciergeOpen] = useState(false);

  // Auto lazy-scroll state: starts gently on first visit unless reduced-motion is active.
  // Manual scroll yields cleanly to the user WITHOUT touching independent voice narration.
  const [autoScrolling, setAutoScrolling] = useState(false);
  const [showPauseControl, setShowPauseControl] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const userPausedRef = useRef(false);
  const programmaticScrollRef = useRef(false);

  useRouteSeo(story.seo.title, story.seo.description, '/');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Delay showing the sleek Pause/Resume control so the opening hero stays calm and uncluttered
  useEffect(() => {
    const showTimer = window.setTimeout(() => {
      setShowPauseControl(true);
    }, 1800);

    if (reducedMotion || !siteConfig.autoLazyScrollEnabled) {
      setAutoScrolling(false);
      return () => window.clearTimeout(showTimer);
    }

    const startTimer = window.setTimeout(() => {
      if (!userPausedRef.current && window.scrollY < 160) {
        setAutoScrolling(true);
      }
    }, 900);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(startTimer);
    };
  }, [reducedMotion, siteConfig.autoLazyScrollEnabled]);

  // Smooth RAF auto lazy-scroll loop
  useEffect(() => {
    if (!autoScrolling || reducedMotion) return;

    let rafId = 0;
    let lastTs = performance.now();
    // Gentle editorial reading cadence (~38px/sec)
    const speedPxPerSec = 38;

    const step = (ts: number) => {
      const dt = Math.min(64, ts - lastTs);
      lastTs = ts;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (window.scrollY >= maxScroll - 4) {
        setAutoScrolling(false);
        return;
      }
      programmaticScrollRef.current = true;
      window.scrollBy(0, (speedPxPerSec * dt) / 1000);
      window.requestAnimationFrame(() => {
        programmaticScrollRef.current = false;
      });
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoScrolling, reducedMotion]);

  // Pause auto-scroll cleanly on any manual user scroll input while keeping voice independent
  useEffect(() => {
    const cancelAutoScrollOnUserInput = () => {
      if (programmaticScrollRef.current) return;
      userPausedRef.current = true;
      setAutoScrolling(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === ' '
      ) {
        cancelAutoScrollOnUserInput();
      }
    };

    window.addEventListener('wheel', cancelAutoScrollOnUserInput, { passive: true });
    window.addEventListener('touchmove', cancelAutoScrollOnUserInput, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelAutoScrollOnUserInput);
      window.removeEventListener('touchmove', cancelAutoScrollOnUserInput);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleToggleAutoScroll = () => {
    if (autoScrolling) {
      userPausedRef.current = true;
      setAutoScrolling(false);
    } else {
      userPausedRef.current = false;
      setAutoScrolling(true);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0A0C12] text-[#F8F4EF]">
      {/* Seamless Full-Bleed 8-Act Cinema Photography with 2.5D Depth Parallax (No 3D Earth Globe) */}
      <FullBleedCinemaLayer
        parallaxEnabled={webildMode !== 'editorial_2d'}
        onActiveStopChange={(stop) => setActiveCinemaStop(stop)}
      />

      {/* Soft Editorial Contrast Scrim Between Full-Bleed Cinema and Foreground Copy */}
      <div
        className="pointer-events-none fixed inset-0 z-[2] bg-gradient-to-r from-[#0A0C12]/72 via-[#0A0C12]/36 to-[#0A0C12]/16"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[2] h-32 bg-gradient-to-t from-[#0A0C12]/88 via-[#0A0C12]/48 to-transparent"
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

      {/* Floating Borderless Cinema Chapter Controls (Bottom Right) */}
      <WebildDirectorHUD
        currentStage={currentStage}
        mode={webildMode}
        onModeChange={(m) => setWebildMode(m)}
        onSelectStage={(s) => {
          userPausedRef.current = true;
          setAutoScrolling(false);
          setCurrentStage(s);
        }}
        isId={isId}
      />

      {/* Silent-first Independent Voice Narrator + Auto-Scroll Pause/Resume + Borderless AI Concierge */}
      <div className="pointer-events-none fixed bottom-4 left-3 z-40 flex flex-col items-start gap-1.5 sm:bottom-6 sm:left-6 sm:flex-row sm:items-center sm:gap-5 comovia-cinema-text">
        <SilentVoiceNarrator activeStop={activeCinemaStop} isId={isId} />

        <div className="flex items-center gap-4">
          {showPauseControl && !reducedMotion && siteConfig.autoLazyScrollEnabled && (
            <button
              type="button"
              data-testid="auto-scroll-toggle"
              onClick={handleToggleAutoScroll}
              aria-pressed={autoScrolling}
              className={`comovia-link-light pointer-events-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-[#F8F4EF]/90 hover:text-[#E2C799] transition-opacity duration-700 ${
                showPauseControl ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {autoScrolling ? (
                <Pause className="h-3.5 w-3.5 text-[#E2C799]" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#E2C799]" aria-hidden="true" />
              )}
              <span className="whitespace-nowrap">
                {autoScrolling
                  ? isId
                    ? 'Jeda Scroll'
                    : 'Pause Scroll'
                  : isId
                  ? 'Lanjut Scroll'
                  : 'Auto Scroll'}
              </span>
            </button>
          )}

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
