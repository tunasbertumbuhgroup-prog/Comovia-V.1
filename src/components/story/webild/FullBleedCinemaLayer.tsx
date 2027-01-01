import React, { useEffect, useRef, useState } from 'react';
import {
  CINEMATIC_SCENE_STOPS,
  type CinemaScrimTone,
  type CinematicSceneStop,
} from './CinematicAssetConfig';
import { useSiteConfig } from '../../../context/SiteConfigContext';
import { resolveSafeMediaUrl } from '../../../utils/partnerHub/documentAccess';

interface FullBleedCinemaLayerProps {
  /** Scroll sync keeps depth-parallax active; editorial_2d uses calm static crossfade */
  parallaxEnabled?: boolean;
  onActiveStopChange?: (stop: CinematicSceneStop) => void;
}

const SCRIM_GRADIENTS: Record<CinemaScrimTone, string> = {
  obsidian:
    'linear-gradient(180deg, rgba(10,12,18,0.68) 0%, rgba(12,13,18,0.44) 45%, rgba(10,11,16,0.78) 100%)',
  'burgundy-dark':
    'linear-gradient(180deg, rgba(18,8,14,0.72) 0%, rgba(90,21,39,0.34) 46%, rgba(12,10,15,0.82) 100%)',
  'slate-dark':
    'linear-gradient(180deg, rgba(12,15,22,0.72) 0%, rgba(16,20,28,0.52) 48%, rgba(10,12,18,0.82) 100%)',
  'maritime-deep':
    'linear-gradient(180deg, rgba(7,14,26,0.70) 0%, rgba(10,20,34,0.44) 46%, rgba(7,12,22,0.82) 100%)',
};

function computeSceneWeight(progress: number, start: number, end: number): number {
  const fadeMargin = 0.055;
  if (progress < start - fadeMargin || progress > end + fadeMargin) return 0;
  if (progress >= start && progress <= end) return 1;
  if (progress < start) {
    const t = (progress - (start - fadeMargin)) / fadeMargin;
    return t * t * (3 - 2 * t);
  }
  const t = 1 - (progress - end) / fadeMargin;
  return t * t * (3 - 2 * t);
}

/**
 * Seamless Full-Bleed Cinema Backdrop with 2.5D Depth Parallax
 * Zero borders, zero box frames, zero seams — transitions smoothly across
 * the entire viewport according to scroll timeline progress.
 */
export const FullBleedCinemaLayer: React.FC<FullBleedCinemaLayerProps> = ({
  parallaxEnabled = true,
  onActiveStopChange,
}) => {
  const { config: siteConfig } = useSiteConfig();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const lastStopIdRef = useRef<string>('');
  const callbackRef = useRef(onActiveStopChange);
  callbackRef.current = onActiveStopChange;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);
    return () => mq.removeEventListener('change', onMqChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raf = 0;

    const updateScroll = () => {
      raf = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const next = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(next);

      const active =
        CINEMATIC_SCENE_STOPS.find((s) => next >= s.scrollRange[0] && next <= s.scrollRange[1]) ??
        CINEMATIC_SCENE_STOPS[CINEMATIC_SCENE_STOPS.length - 1];

      if (active.id !== lastStopIdRef.current) {
        lastStopIdRef.current = active.id;
        callbackRef.current?.(active);
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!parallaxEnabled || reducedMotion || typeof window === 'undefined') {
      setPointer({ x: 0, y: 0 });
      return;
    }

    let raf = 0;
    let targetX = 0;
    let targetY = 0;

    const onMove = (e: MouseEvent) => {
      targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          setPointer({ x: targetX, y: targetY });
        });
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, [parallaxEnabled, reducedMotion]);

  const activeStop =
    CINEMATIC_SCENE_STOPS.find(
      (s) => scrollProgress >= s.scrollRange[0] && scrollProgress <= s.scrollRange[1]
    ) ?? CINEMATIC_SCENE_STOPS[0];

  const enableDepth = parallaxEnabled && !reducedMotion;

  return (
    <div
      data-testid="full-bleed-cinema-layer"
      data-active-act={activeStop.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden bg-[#0A0C12]"
    >
      {/* Full-bleed crossfading cinema plates with 2.5D perspective parallax */}
      {CINEMATIC_SCENE_STOPS.map((stop, idx) => {
        const [start, end] = stop.scrollRange;
        const weight = computeSceneWeight(scrollProgress, start, end);
        const isFirst = idx === 0 && scrollProgress < 0.04;
        const effectiveWeight = isFirst ? 1 : weight;
        if (effectiveWeight <= 0.01) return null;

        const span = Math.max(0.01, end - start);
        const localT = Math.max(0, Math.min(1, (scrollProgress - start) / span));

        const scale = enableDepth
          ? stop.scaleRange[0] + (stop.scaleRange[1] - stop.scaleRange[0]) * localT
          : 1.02;
        const shiftY = enableDepth
          ? stop.parallaxYRange[0] + (stop.parallaxYRange[1] - stop.parallaxYRange[0]) * localT
          : 0;
        const tiltX = enableDepth ? -pointer.y * 1.6 : 0;
        const tiltY = enableDepth ? pointer.x * 2.0 : 0;
        const panX = enableDepth ? -pointer.x * 12 : 0;
        const panY = enableDepth ? -pointer.y * 8 : 0;

        const resolvedSrc = resolveSafeMediaUrl(siteConfig.cinemaImages[stop.id], stop.imageUrl);
        return (
          <img
            key={stop.id}
            src={resolvedSrc}
            alt=""
            decoding="async"
            loading={idx === 0 ? 'eager' : 'lazy'}
            style={{
              opacity: effectiveWeight * stop.photoOpacity,
              objectPosition: stop.objectPosition,
              transform: `perspective(1200px) translate3d(${panX.toFixed(1)}px, ${(shiftY + panY).toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`,
              willChange: enableDepth ? 'transform, opacity' : 'opacity',
            }}
            className="absolute inset-[-4%] h-[108%] w-[108%] max-w-none object-cover transition-opacity duration-500 ease-out"
          />
        );
      })}

      {/* Seamless adaptive atmospheric scrim — NO hard frame edges */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: SCRIM_GRADIENTS[activeStop.scrimTone] }}
      />

      {/* Subtle peripheral vignette + warm burgundy brand glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 72% at 50% 42%, transparent 28%, rgba(8,9,14,0.72) 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 55% 42% at 18% 82%, rgba(90,21,39,0.42), transparent 72%), radial-gradient(ellipse 46% 36% at 86% 18%, rgba(182,138,90,0.20), transparent 70%)',
        }}
      />
    </div>
  );
};
