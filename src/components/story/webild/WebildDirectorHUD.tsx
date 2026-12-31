import React, { useState } from 'react';
import { Compass, Eye, Move3d, Layers, ChevronDown, ChevronUp } from 'lucide-react';
import {
  WEBILD_STAGES,
  type WebildDisplayMode,
  type WebildStageInfo,
} from './WebildTypes';
import type { SceneAssetMode } from './PersistentSceneDirector';

interface WebildDirectorHUDProps {
  currentStage: WebildStageInfo;
  mode: WebildDisplayMode;
  assetMode?: SceneAssetMode;
  onModeChange: (mode: WebildDisplayMode) => void;
  onSelectStage: (stage: WebildStageInfo) => void;
  isId?: boolean;
}

export const WebildDirectorHUD: React.FC<WebildDirectorHUDProps> = ({
  currentStage,
  mode,
  assetMode = 'procedural_pbr',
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

  const engineLabel =
    mode === 'editorial_2d' || assetMode === 'cinema_25d'
      ? '2.5D Cinema'
      : assetMode === 'glb_loaded'
      ? 'GLB Active'
      : 'WebGL PBR · 2.5D';

  return (
    <aside
      aria-label="3D Experience Director Controls"
      className="fixed bottom-4 right-3 z-40 max-w-[calc(100vw-1.5rem)] select-none sm:bottom-6 sm:right-6"
    >
      <div
        className={
          collapsed
            ? 'text-[#F8F4EF]'
            : 'overflow-hidden rounded-sm bg-[#0B1018]/78 text-[#F8F4EF] shadow-2xl backdrop-blur-xl'
        }
      >
        {/* Borderless Trigger Header */}
        <div
          className={`flex items-center justify-end gap-2.5 ${
            collapsed ? 'px-1 py-1' : 'border-b border-white/10 px-3.5 py-2.5 justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand 3D Director' : 'Collapse 3D Director'}
            aria-expanded={!collapsed}
            className="comovia-link-light inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#E2C799] comovia-cinema-text"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E2C799] shadow-[0_0_8px_#E2C799]" />
            <span>
              <span className="hidden sm:inline">3D · </span>
              ACT 0{currentStage.index}/05
            </span>
            {collapsed ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>

          {!collapsed && (
            <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#D6D1C7]/85">
              {engineLabel}
            </span>
          )}
        </div>

        {!collapsed && (
          <div className="p-3.5 w-[272px] sm:w-[300px]">
            {/* Active Stage Heading & Coordinates */}
            <div className="mb-3 border-b border-white/10 pb-2.5">
              <p className="font-display text-base font-medium text-[#F8F4EF] tracking-tight">
                {isId ? currentStage.titleId : currentStage.titleEn}
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-[10px] font-mono text-[#E2C799]">
                <Compass className="h-3 w-3 shrink-0 text-[#E2C799]" aria-hidden="true" />
                <span className="truncate">{currentStage.pose.coordinates}</span>
              </div>
            </div>

            {/* 5-Stage Borderless Linked Step Indicators */}
            <div className="mb-3.5">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#D6D1C7]/75">
                {isId ? 'Navigasi Babak' : 'Cinematic Chapters'}
              </span>
              <div className="mt-2 flex items-center justify-between gap-2" role="tablist">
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
                      className={`comovia-link-light flex flex-col items-center py-1 font-mono text-[11px] transition-colors ${
                        isActive ? 'text-[#E2C799] font-semibold' : 'text-[#D6D1C7]/75 hover:text-[#F8F4EF]'
                      }`}
                    >
                      <span>0{stage.index}</span>
                      <span
                        className={`mt-1 h-[2px] w-4 transition-all ${
                          isActive ? 'bg-[#E2C799]' : 'bg-white/20'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Borderless Mode Links */}
            <div>
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#D6D1C7]/75">
                {isId ? 'Mode Tampilan' : 'Viewport Mode'}
              </span>
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => onModeChange('scroll_sync')}
                  className={`comovia-link-light inline-flex items-center gap-1 font-medium ${
                    mode === 'scroll_sync' ? 'text-[#E2C799]' : 'text-[#D6D1C7]/80 hover:text-[#F8F4EF]'
                  }`}
                >
                  <Eye className="h-3 w-3" aria-hidden="true" />
                  <span>{isId ? 'Scroll' : 'Scroll'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onModeChange('free_orbit')}
                  className={`comovia-link-light inline-flex items-center gap-1 font-medium ${
                    mode === 'free_orbit' ? 'text-[#E2C799]' : 'text-[#D6D1C7]/80 hover:text-[#F8F4EF]'
                  }`}
                >
                  <Move3d className="h-3 w-3" aria-hidden="true" />
                  <span>{isId ? 'Orbit' : 'Orbit'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onModeChange('editorial_2d')}
                  className={`comovia-link-light inline-flex items-center gap-1 font-medium ${
                    mode === 'editorial_2d' ? 'text-[#E2C799]' : 'text-[#D6D1C7]/80 hover:text-[#F8F4EF]'
                  }`}
                >
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  <span>{isId ? '2.5D' : '2.5D'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

