import React, { useState } from 'react';
import { Compass, Eye, Move3d, Layers, ChevronDown, ChevronUp } from 'lucide-react';
import {
  WEBILD_STAGES,
  type WebildDisplayMode,
  type WebildStageInfo,
} from './WebildTypes';

interface WebildDirectorHUDProps {
  currentStage: WebildStageInfo;
  mode: WebildDisplayMode;
  onModeChange: (mode: WebildDisplayMode) => void;
  onSelectStage: (stage: WebildStageInfo) => void;
  isId?: boolean;
}

export const WebildDirectorHUD: React.FC<WebildDirectorHUDProps> = ({
  currentStage,
  mode,
  onModeChange,
  onSelectStage,
  isId = false,
}) => {
  const [collapsed, setCollapsed] = useState(true);

  const scrollToStage = (stage: WebildStageInfo) => {
    onSelectStage(stage);
    const scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = stage.scrollRange[0] * scrollMax + 20;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <aside
      aria-label="3D Experience Director Controls"
      className="fixed bottom-4 right-3 z-40 max-w-[calc(100vw-1.5rem)] select-none sm:bottom-6 sm:right-6"
    >
      <div className="overflow-hidden rounded-sm border border-[#C5A25D]/30 bg-[#0B1220]/90 text-[#FAF9F6] shadow-2xl backdrop-blur-md">
        {/* Header Bar */}
        <div
          className={`flex items-center justify-between gap-2.5 px-3 py-2 ${
            collapsed ? '' : 'border-b border-white/10'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#DAC088] shadow-[0_0_8px_#DAC088]" />
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#DAC088]">
              <span className="hidden sm:inline">COMOVIA </span>3D DIRECTOR
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline font-mono text-[10px] text-[#A1A1AA]">
              ACT 0{currentStage.index}/05
            </span>
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? 'Expand 3D Director' : 'Collapse 3D Director'}
              aria-expanded={!collapsed}
              className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-[#A1A1AA] hover:bg-white/10 hover:text-white transition-colors"
            >
              {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="p-3 sm:p-3.5">
            {/* Active Stage Heading & Coordinates */}
            <div className="mb-3 border-b border-white/10 pb-2.5">
              <p className="font-display text-sm font-semibold text-[#FAF9F6] tracking-tight">
                {isId ? currentStage.titleId : currentStage.titleEn}
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono text-[#DAC088]">
                <Compass className="h-3 w-3 shrink-0 text-[#DAC088]" aria-hidden="true" />
                <span className="truncate">{currentStage.pose.coordinates}</span>
              </div>
            </div>

            {/* 5-Stage Step Indicators */}
            <div className="mb-3">
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                {isId ? 'Navigasi Babak' : 'Cinematic Chapters'}
              </span>
              <div className="mt-1.5 grid grid-cols-5 gap-1" role="tablist">
                {WEBILD_STAGES.map((stage) => {
                  const isActive = currentStage.index === stage.index;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => scrollToStage(stage)}
                      title={isId ? stage.titleId : stage.titleEn}
                      className={`group flex flex-col items-center justify-center rounded-sm py-1.5 transition-colors ${
                        isActive
                          ? 'bg-[#6B1D2F] text-[#FAF9F6] font-semibold ring-1 ring-[#DAC088]/60'
                          : 'bg-white/[0.04] text-[#A1A1AA] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="font-mono text-[10px]">0{stage.index}</span>
                      <span
                        className={`mt-0.5 h-1 w-3 rounded-full transition-colors ${
                          isActive ? 'bg-[#DAC088]' : 'bg-white/20 group-hover:bg-white/40'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mode Selector Buttons */}
            <div>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                {isId ? 'Mode Tampilan' : 'Viewport Mode'}
              </span>
              <div className="mt-1.5 flex gap-1">
                <button
                  type="button"
                  onClick={() => onModeChange('scroll_sync')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-[11px] font-medium transition-colors ${
                    mode === 'scroll_sync'
                      ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                      : 'border border-white/10 bg-white/[0.04] text-[#CBD5E1] hover:bg-white/10'
                  }`}
                >
                  <Eye className="h-3 w-3" aria-hidden="true" />
                  <span>{isId ? 'Scrollytelling' : 'Scroll Sync'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onModeChange('free_orbit')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-[11px] font-medium transition-colors ${
                    mode === 'free_orbit'
                      ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                      : 'border border-white/10 bg-white/[0.04] text-[#CBD5E1] hover:bg-white/10'
                  }`}
                >
                  <Move3d className="h-3 w-3" aria-hidden="true" />
                  <span>{isId ? 'Orbit Bebas' : 'Free 3D'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onModeChange('editorial_2d')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-[11px] font-medium transition-colors ${
                    mode === 'editorial_2d'
                      ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                      : 'border border-white/10 bg-white/[0.04] text-[#CBD5E1] hover:bg-white/10'
                  }`}
                >
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  <span>{isId ? 'Editorial 2D' : '2D Pure'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
