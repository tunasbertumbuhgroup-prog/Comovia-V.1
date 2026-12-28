import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { TRADE_HUBS } from '../data/tradeHubs';
import { HeroArcVector2D } from './HeroArcVector2D';

interface Props {
  activeHubId?: string;
}

export type HeroGlobeState = 'idle' | 'loading' | 'ready' | 'fallback';

const GLOBE_RADIUS = 2.02;

function latLonToVec3(lat: number, lon: number, radius: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

function createWarmArchitecturalWorldTexture(isSoftwareGl: boolean, isCompact: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = isSoftwareGl || isCompact ? 512 : 1024;
  canvas.height = isSoftwareGl || isCompact ? 256 : 512;
  const ctx = canvas.getContext('2d')!;

  // Soft warm alabaster mineral ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  oceanGrad.addColorStop(0, '#F5F2EB');
  oceanGrad.addColorStop(0.5, '#EDE9DF');
  oceanGrad.addColorStop(1, '#E5E0D4');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle architectural hairline graticules
  ctx.strokeStyle = 'rgba(28, 28, 30, 0.08)';
  ctx.lineWidth = isSoftwareGl || isCompact ? 0.75 : 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * canvas.height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * canvas.width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  const continents: Array<Array<[number, number]>> = [
    [[70, -162], [71, -110], [60, -68], [46, -62], [30, -82], [18, -88], [10, -84], [20, -104], [36, -122], [58, -138]],
    [[11, -74], [4, -52], [-8, -36], [-23, -43], [-38, -58], [-54, -70], [-42, -74], [-18, -72], [-4, -81]],
    [[70, -8], [71, 30], [56, 40], [42, 30], [36, -8], [48, -6], [58, -5]],
    [[35, -6], [32, 32], [12, 50], [-4, 41], [-26, 34], [-34, 19], [-18, 12], [5, -6], [18, -16]],
    [[72, 32], [74, 108], [66, 170], [46, 142], [32, 122], [18, 108], [8, 102], [22, 88], [8, 76], [24, 60], [30, 34], [42, 28]],
    [[44, 142], [36, 140], [31, 131], [35, 134]],
    // Indonesia Archipelago (index 6)
    [[-5, 96], [2, 118], [0, 128], [-6, 138], [-9, 124], [-8, 114], [-7, 105]],
    [[-12, 130], [-14, 146], [-28, 154], [-38, 146], [-34, 116], [-20, 114]],
    [[82, -55], [81, -20], [66, -34], [61, -48], [72, -56]],
  ];

  const drawPoly = (pts: Array<[number, number]>) => {
    ctx.beginPath();
    pts.forEach(([lat, lon], idx) => {
      const x = ((lon + 180) / 360) * canvas.width;
      const y = ((90 - lat) / 180) * canvas.height;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  };

  continents.forEach((poly, idx) => {
    drawPoly(poly);
    const isIndonesia = idx === 6;
    ctx.fillStyle = isIndonesia ? 'rgba(107, 29, 47, 0.28)' : '#D5CFC3';
    ctx.fill();
    ctx.strokeStyle = isIndonesia ? 'rgba(107, 29, 47, 0.72)' : 'rgba(90, 90, 96, 0.25)';
    ctx.lineWidth = isIndonesia ? 1.8 : 1.0;
    ctx.stroke();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (isSoftwareGl) {
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
  }
  texture.needsUpdate = true;
  return texture;
}

export const HeroArcGlobe3D: React.FC<Props> = ({ activeHubId }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [globeState, setGlobeState] = useState<HeroGlobeState>('idle');

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const container = mountRef.current;
    if (!wrapper || !container || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isLowPowerMobile =
      window.innerWidth < 480 &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2;

    if (motionQuery.matches || isLowPowerMobile) {
      setGlobeState('fallback');
      return;
    }

    let unmounted = false;
    let started = false;
    let idleHandle = 0;
    let fallbackTimer = 0;
    let initRaf = 0;
    let cleanupScene: (() => void) | null = null;

    const cancelPendingSchedule = () => {
      if (idleHandle && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
        idleHandle = 0;
      }
      if (fallbackTimer) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = 0;
      }
      if (initRaf) {
        cancelAnimationFrame(initRaf);
        initRaf = 0;
      }
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        cancelPendingSchedule();
        cleanupScene?.();
        cleanupScene = null;
        if (!unmounted) setGlobeState('fallback');
      }
    };
    motionQuery.addEventListener('change', onReducedMotionChange);

    const startWebGLSetup = () => {
      if (unmounted || started) return;
      started = true;
      setGlobeState('loading');

      initRaf = requestAnimationFrame(() => {
        initRaf = 0;
        if (unmounted || !container) return;

        // Detect software WebGL strictly for rendering cost tuning (pixel ratio, antialiasing, mipmaps)
        let isSoftwareGl = false;
        try {
          const probeCanvas = document.createElement('canvas');
          const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
          if (!gl) {
            setGlobeState('fallback');
            return;
          }
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param));
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          setGlobeState('fallback');
          return;
        }

        let width = Math.max(container.clientWidth, 300);
        let height = Math.max(container.clientHeight, 300);
        const isCompact = width < 520;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf4f2ed);

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
        camera.position.set(0, 0.08, isCompact ? 8.85 : 8.15);

        let renderer: THREE.WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: !isSoftwareGl,
            powerPreference: 'default',
          });
        } catch {
          setGlobeState('fallback');
          return;
        }

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        const maxDpr = isCompact ? 1.5 : 2;
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = false;
        container.appendChild(renderer.domElement);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          if (!unmounted) setGlobeState('fallback');
        };
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);

        // Soft daylight gallery lighting rig (avoids synchronous PMREM cube-map stalls on boot)
        const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.9);
        keyLight.position.set(4.5, 4.5, 5.5);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xfaf9f6, 0.75);
        fillLight.position.set(-4.0, 2.0, 3.5);
        scene.add(fillLight);

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8d3c9, 1.25);
        scene.add(hemiLight);

        const rimLight = new THREE.DirectionalLight(0x6b1d2f, 0.5);
        rimLight.position.set(-5, -1, -4);
        scene.add(rimLight);

        // Composite Architectural Sculpture
        const globeGroup = new THREE.Group();
        globeGroup.rotation.y = -3.38;
        globeGroup.rotation.x = 0.12;
        scene.add(globeGroup);

        const worldTex = createWarmArchitecturalWorldTexture(isSoftwareGl, isCompact);
        worldTex.anisotropy = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

        const sphereW = isSoftwareGl ? 32 : isCompact ? 40 : 48;
        const sphereH = isSoftwareGl ? 20 : isCompact ? 28 : 36;
        const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, sphereW, sphereH);
        const earthMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: worldTex,
          roughness: 0.88,
          metalness: 0.04,
        });
        globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

        const outerRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS + 0.34, 0.0085, 8, isSoftwareGl ? 64 : 96);
        const outerRingMat = new THREE.MeshStandardMaterial({
          color: 0x6b1d2f,
          metalness: 0.55,
          roughness: 0.35,
          transparent: true,
          opacity: 0.68,
        });
        const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
        outerRing.rotation.x = Math.PI / 2 - 0.22;
        globeGroup.add(outerRing);

        const meridianRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS + 0.22, 0.0065, 8, isSoftwareGl ? 64 : 96);
        const meridianRingMat = new THREE.MeshStandardMaterial({
          color: 0x5a5a60,
          metalness: 0.72,
          roughness: 0.28,
          transparent: true,
          opacity: 0.38,
        });
        const meridianRing = new THREE.Mesh(meridianRingGeo, meridianRingMat);
        meridianRing.rotation.y = Math.PI / 5;
        meridianRing.rotation.x = 0.58;
        globeGroup.add(meridianRing);

        const _vA = new THREE.Vector3();
        const _vB = new THREE.Vector3();
        const _mid = new THREE.Vector3();

        const originHub = TRADE_HUBS[0];
        const originPos = latLonToVec3(originHub.lat, originHub.lon, GLOBE_RADIUS + 0.02, new THREE.Vector3());

        const originBeaconGeo = new THREE.SphereGeometry(0.062, 16, 16);
        const originBeaconMat = new THREE.MeshStandardMaterial({
          color: 0x6b1d2f,
          emissive: 0x521422,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.15,
        });
        const originBeacon = new THREE.Mesh(originBeaconGeo, originBeaconMat);
        originBeacon.position.copy(originPos);
        globeGroup.add(originBeacon);

        const haloGeo = new THREE.RingGeometry(0.088, 0.125, 32);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0x6b1d2f,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
        });
        const haloMesh = new THREE.Mesh(haloGeo, haloMat);
        haloMesh.position.copy(originPos).multiplyScalar(1.01);
        haloMesh.lookAt(originPos.clone().multiplyScalar(2));
        globeGroup.add(haloMesh);

        const hubGeo = new THREE.SphereGeometry(0.036, 12, 12);
        const hubMat = new THREE.MeshStandardMaterial({
          color: 0x1c1c1e,
          roughness: 0.35,
          metalness: 0.65,
        });
        const pulseGeo = new THREE.SphereGeometry(0.028, 10, 10);
        const pulseMat = new THREE.MeshBasicMaterial({ color: 0x6b1d2f });

        interface ArcTracker {
          curve: THREE.QuadraticBezierCurve3;
          pulse: THREE.Mesh;
          phase: number;
          speed: number;
        }
        const arcTrackers: ArcTracker[] = [];
        const disposableArcs: Array<{ dispose: () => void }> = [];

        TRADE_HUBS.slice(1).forEach((hub, idx) => {
          latLonToVec3(hub.lat, hub.lon, GLOBE_RADIUS + 0.015, _vB);
          const marker = new THREE.Mesh(hubGeo, hubMat);
          marker.position.copy(_vB);
          globeGroup.add(marker);

          if (!hub.isOrigin) {
            _vA.copy(originPos);
            _mid.addVectors(_vA, _vB).multiplyScalar(0.5);
            const dist = _vA.distanceTo(_vB);
            _mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.24 + dist * 0.24);

            const curve = new THREE.QuadraticBezierCurve3(_vA.clone(), _mid.clone(), _vB.clone());
            const isHighlighted = activeHubId === hub.id;
            const tubeGeo = new THREE.TubeGeometry(curve, isSoftwareGl ? 24 : 36, isHighlighted ? 0.012 : 0.0075, 6, false);
            const tubeMat = new THREE.MeshBasicMaterial({
              color: isHighlighted ? 0x6b1d2f : 0x521422,
              transparent: true,
              opacity: isHighlighted ? 0.92 : 0.56,
            });
            globeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
            disposableArcs.push(tubeGeo, tubeMat);

            const pulse = new THREE.Mesh(pulseGeo, pulseMat);
            globeGroup.add(pulse);
            arcTrackers.push({
              curve,
              pulse,
              phase: idx * 0.16,
              speed: 0.13 + (idx % 3) * 0.025,
            });
          }
        });

        let isDragging = false;
        let prevX = 0;
        let prevY = 0;
        let baseRotY = globeGroup.rotation.y;
        let baseRotX = globeGroup.rotation.x;
        let pointerOffsetX = 0;
        let pointerOffsetY = 0;

        const onPointerDown = (e: PointerEvent) => {
          isDragging = true;
          prevX = e.clientX;
          prevY = e.clientY;
        };
        const onPointerMoveContainer = (e: PointerEvent) => {
          const rect = container.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            pointerOffsetX = nx * 0.14;
            pointerOffsetY = ny * 0.08;
          }
          if (!isDragging) return;
          const dx = e.clientX - prevX;
          const dy = e.clientY - prevY;
          prevX = e.clientX;
          prevY = e.clientY;
          baseRotY += dx * 0.0055;
          baseRotX = THREE.MathUtils.clamp(baseRotX + dy * 0.0035, -0.48, 0.65);
        };
        const onPointerLeave = () => {
          pointerOffsetX = 0;
          pointerOffsetY = 0;
        };
        const onPointerUp = () => {
          isDragging = false;
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        container.addEventListener('pointermove', onPointerMoveContainer);
        container.addEventListener('pointerleave', onPointerLeave);
        window.addEventListener('pointerup', onPointerUp);

        const onResize = () => {
          if (!container || disposed) return;
          width = Math.max(container.clientWidth, 280);
          height = Math.max(container.clientHeight, 280);
          camera.aspect = width / height;
          camera.position.z = width < 520 ? 8.85 : 8.15;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height);
        };
        const resizeObserver = new ResizeObserver(onResize);
        resizeObserver.observe(container);

        let isVisibleInViewport = true;
        let isPageVisible = !document.hidden;
        let isLoopScheduled = false;
        let frameId = 0;
        let disposed = false;
        let firstFrameReported = false;
        let lastTime = performance.now();
        const _pulsePos = new THREE.Vector3();

        function afterDraw(cb: () => void) {
          if (disposed) return;
          const gl = renderer.getContext() as WebGL2RenderingContext;
          const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 10);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 10);
        }

        const scheduleNext = () => {
          if (disposed || !isVisibleInViewport || !isPageVisible) {
            isLoopScheduled = false;
            return;
          }
          isLoopScheduled = true;
          if (isSoftwareGl) {
            afterDraw(tick);
          } else {
            frameId = requestAnimationFrame(tick);
          }
        };

        function tick() {
          if (disposed || !isVisibleInViewport || !isPageVisible) {
            isLoopScheduled = false;
            return;
          }
          const now = performance.now();
          const dt = Math.min((now - lastTime) / 1000, 0.1);
          lastTime = now;

          if (!isDragging) {
            baseRotY += dt * 0.065;
          }

          const targetY = baseRotY + pointerOffsetX;
          const targetX = baseRotX + pointerOffsetY;
          const damp = 1 - Math.exp(-5.5 * dt);
          globeGroup.rotation.y += (targetY - globeGroup.rotation.y) * damp;
          globeGroup.rotation.x += (targetX - globeGroup.rotation.x) * damp;
          meridianRing.rotation.z += dt * 0.04;

          for (let i = 0; i < arcTrackers.length; i++) {
            const tracker = arcTrackers[i];
            tracker.phase = (tracker.phase + dt * tracker.speed) % 1;
            tracker.curve.getPoint(tracker.phase, _pulsePos);
            tracker.pulse.position.copy(_pulsePos);
          }

          renderer.render(scene, camera);
          if (!firstFrameReported) {
            firstFrameReported = true;
            if (!unmounted) setGlobeState('ready');
          }
          scheduleNext();
        }

        const resumeIfNeeded = () => {
          if (!disposed && isVisibleInViewport && isPageVisible && !isLoopScheduled) {
            lastTime = performance.now();
            tick();
          }
        };

        const intersectionObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            isVisibleInViewport = Boolean(entry?.isIntersecting);
            if (isVisibleInViewport) {
              resumeIfNeeded();
            }
          },
          { threshold: 0.05 }
        );
        intersectionObserver.observe(wrapper);

        const onVisibilityChange = () => {
          isPageVisible = !document.hidden;
          if (isPageVisible) {
            resumeIfNeeded();
          }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }
        tick();

        cleanupScene = () => {
          disposed = true;
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          document.removeEventListener('visibilitychange', onVisibilityChange);
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
          container.removeEventListener('pointermove', onPointerMoveContainer);
          container.removeEventListener('pointerleave', onPointerLeave);
          window.removeEventListener('pointerup', onPointerUp);

          earthGeo.dispose();
          earthMat.dispose();
          worldTex.dispose();
          outerRingGeo.dispose();
          outerRingMat.dispose();
          meridianRingGeo.dispose();
          meridianRingMat.dispose();
          originBeaconGeo.dispose();
          originBeaconMat.dispose();
          haloGeo.dispose();
          haloMat.dispose();
          hubGeo.dispose();
          hubMat.dispose();
          pulseGeo.dispose();
          pulseMat.dispose();
          disposableArcs.forEach((d) => d.dispose());
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        };
      });
    };

    const scheduleDeferredStart = () => {
      if (unmounted || started) return;
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(() => startWebGLSetup(), { timeout: 600 });
      } else {
        fallbackTimer = window.setTimeout(() => startWebGLSetup(), 120);
      }
    };

    // Wait until hero container is intersecting so offscreen tabs/viewports do not eagerly allocate WebGL
    const bootObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          bootObserver.disconnect();
          scheduleDeferredStart();
        }
      },
      { threshold: 0.01 }
    );
    bootObserver.observe(wrapper);

    return () => {
      unmounted = true;
      bootObserver.disconnect();
      motionQuery.removeEventListener('change', onReducedMotionChange);
      cancelPendingSchedule();
      cleanupScene?.();
    };
  }, [activeHubId]);

  return (
    <div
      ref={wrapperRef}
      data-testid="hero-globe-wrapper"
      data-globe-state={globeState}
      className="relative h-full w-full"
    >
      {globeState !== 'ready' && (
        <div
          className={
            globeState === 'fallback'
              ? 'h-full w-full'
              : 'pointer-events-none absolute inset-0 z-10'
          }
        >
          <HeroArcVector2D activeCorridorId={activeHubId} />
          {globeState === 'loading' && (
            <span className="sr-only" role="status" aria-live="polite">
              Initializing interactive 3D global network visualization
            </span>
          )}
        </div>
      )}

      {globeState !== 'fallback' && (
        <div
          ref={mountRef}
          data-testid="hero-arc-globe-3d"
          className={`h-full w-full cursor-grab active:cursor-grabbing transition-opacity duration-300 ${
            globeState === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label="Interactive 3D global arc sculpture illustrating trajectories from Indonesia"
        />
      )}
    </div>
  );
};

export default HeroArcGlobe3D;
