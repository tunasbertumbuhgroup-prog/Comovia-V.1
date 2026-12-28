import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { assessWebGLCapabilities, scheduleSoftwareFrame } from '../../utils/webglQuality';

interface OpeningGlobeScene3DProps {
  className?: string;
}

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

function createLuxuryDarkWorldTexture(isCompactOrSoftware: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = isCompactOrSoftware ? 512 : 1024;
  canvas.height = isCompactOrSoftware ? 256 : 512;
  const ctx = canvas.getContext('2d')!;

  // Deep obsidian graphite ocean surface
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#0D1526');
  bgGrad.addColorStop(0.5, '#0B1220');
  bgGrad.addColorStop(1, '#080E1A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine champagne graticule grid
  ctx.strokeStyle = 'rgba(218, 192, 136, 0.08)';
  ctx.lineWidth = isCompactOrSoftware ? 0.7 : 1;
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
    // Indonesian Archipelago (index 6)
    [[-5, 95], [2, 118], [0, 129], [-6, 139], [-9, 124], [-8, 114], [-7, 105]],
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
    ctx.fillStyle = isIndonesia ? 'rgba(197, 162, 93, 0.52)' : 'rgba(216, 212, 200, 0.14)';
    ctx.fill();
    ctx.strokeStyle = isIndonesia ? 'rgba(218, 192, 136, 0.95)' : 'rgba(218, 192, 136, 0.25)';
    ctx.lineWidth = isIndonesia ? 2.1 : 1.0;
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (isCompactOrSoftware) {
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
  }
  tex.needsUpdate = true;
  return tex;
}

import { OpeningStaticBackdrop } from './StoryFallbacks';

export const OpeningGlobeScene3D: React.FC<OpeningGlobeScene3DProps> = ({ className = '' }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle');

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const container = mountRef.current;
    if (!wrapper || !container || typeof window === 'undefined') return;

    const caps = assessWebGLCapabilities(wrapper.clientWidth || window.innerWidth);
    if (!caps.webglSupported || caps.profile === 'LOW') {
      setMode('fallback');
      return;
    }

    let unmounted = false;
    let started = false;
    let idleHandle = 0;
    let timerHandle = 0;
    let rafHandle = 0;
    let cleanupScene: (() => void) | null = null;

    const cancelPending = () => {
      if (idleHandle && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
        idleHandle = 0;
      }
      if (timerHandle) {
        window.clearTimeout(timerHandle);
        timerHandle = 0;
      }
      if (rafHandle) {
        cancelAnimationFrame(rafHandle);
        rafHandle = 0;
      }
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        cancelPending();
        cleanupScene?.();
        cleanupScene = null;
        if (!unmounted) setMode('fallback');
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    const startScene = () => {
      if (unmounted || started) return;
      started = true;
      setMode('loading');

      rafHandle = requestAnimationFrame(() => {
        rafHandle = 0;
        if (unmounted || !container) return;

        let width = Math.max(container.clientWidth, 300);
        let height = Math.max(container.clientHeight, 300);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0b1220, 0.045);

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
        camera.position.set(0, 0.12, width < 520 ? 8.9 : 7.8);

        let renderer: THREE.WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: caps.enableAntialias,
            alpha: true,
            powerPreference: 'default',
          });
        } catch {
          setMode('fallback');
          return;
        }

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.setPixelRatio(caps.pixelRatio);
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = false;
        container.appendChild(renderer.domElement);

        let envTarget: THREE.WebGLRenderTarget | null = null;
        if (caps.enableEnvReflections) {
          const pmrem = new THREE.PMREMGenerator(renderer);
          const roomEnv = new RoomEnvironment();
          envTarget = pmrem.fromScene(roomEnv, 0.04);
          scene.environment = envTarget.texture;
          roomEnv.dispose();
          pmrem.dispose();
        }

        const onContextLost = (e: Event) => {
          e.preventDefault();
          if (!unmounted) setMode('fallback');
        };
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);

        // Soft warm luxury three-point lighting
        const keyLight = new THREE.DirectionalLight(0xf6e6c4, 1.9);
        keyLight.position.set(4.8, 4.2, 5.2);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0x9fb5d9, 0.65);
        fillLight.position.set(-4.5, 1.8, 3.2);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0x87263c, 1.1);
        rimLight.position.set(-3.5, -2.5, -4.5);
        scene.add(rimLight);

        scene.add(new THREE.HemisphereLight(0xdac088, 0x0b1220, 0.85));

        const root = new THREE.Group();
        root.rotation.y = -3.45;
        root.rotation.x = 0.14;
        scene.add(root);

        const GLOBE_R = 2.02;
        const worldTex = createLuxuryDarkWorldTexture(caps.isSoftwareGl || caps.isCompactViewport);
        const globeGeo = new THREE.SphereGeometry(GLOBE_R, caps.sphereSegments, Math.round(caps.sphereSegments * 0.72));
        const globeMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: worldTex,
          roughness: 0.72,
          metalness: 0.16,
          envMapIntensity: caps.enableEnvReflections ? 0.65 : 0,
        });
        root.add(new THREE.Mesh(globeGeo, globeMat));

        // Subtle outer atmospheric rim ring
        const goldRingGeo = new THREE.TorusGeometry(GLOBE_R + 0.34, 0.0085, 8, caps.isSoftwareGl ? 56 : 96);
        const goldRingMat = new THREE.MeshStandardMaterial({
          color: 0xc5a25d,
          metalness: 0.85,
          roughness: 0.24,
          transparent: true,
          opacity: 0.72,
        });
        const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
        goldRing.rotation.x = Math.PI / 2 - 0.24;
        root.add(goldRing);

        const burgundyRingGeo = new THREE.TorusGeometry(GLOBE_R + 0.21, 0.007, 8, caps.isSoftwareGl ? 56 : 96);
        const burgundyRingMat = new THREE.MeshStandardMaterial({
          color: 0x87263c,
          metalness: 0.6,
          roughness: 0.35,
          transparent: true,
          opacity: 0.65,
        });
        const burgundyRing = new THREE.Mesh(burgundyRingGeo, burgundyRingMat);
        burgundyRing.rotation.y = Math.PI / 5;
        burgundyRing.rotation.x = 0.56;
        root.add(burgundyRing);

        // Origin Beacons in Indonesia (Java + Sulawesi)
        const beaconGeo = new THREE.SphereGeometry(0.055, 14, 14);
        const beaconMat = new THREE.MeshStandardMaterial({
          color: 0xdac088,
          emissive: 0xc5a25d,
          emissiveIntensity: 0.6,
          roughness: 0.2,
          metalness: 0.4,
        });
        const originJava = latLonToVec3(-6.96, 110.42, GLOBE_R + 0.02, new THREE.Vector3());
        const originSulawesi = latLonToVec3(1.44, 125.19, GLOBE_R + 0.02, new THREE.Vector3());

        const javaMesh = new THREE.Mesh(beaconGeo, beaconMat);
        javaMesh.position.copy(originJava);
        root.add(javaMesh);

        const sulawesiMesh = new THREE.Mesh(beaconGeo, beaconMat);
        sulawesiMesh.position.copy(originSulawesi);
        sulawesiMesh.scale.setScalar(0.75);
        root.add(sulawesiMesh);

        // Subtle curved gold orbital arcs
        const targets: Array<[number, number]> = [
          [51.92, 4.48],
          [25.01, 55.06],
          [35.44, 139.64],
          [1.29, 103.85],
          [40.71, -74.0],
        ];
        const disposables: Array<{ dispose: () => void }> = [];
        const arcMat = new THREE.MeshBasicMaterial({
          color: 0xc5a25d,
          transparent: true,
          opacity: 0.48,
        });
        disposables.push(arcMat);
        const pulseGeo = new THREE.SphereGeometry(0.026, 10, 10);
        const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfaf9f6 });
        disposables.push(pulseGeo, pulseMat);

        interface PulseRunner {
          curve: THREE.QuadraticBezierCurve3;
          mesh: THREE.Mesh;
          phase: number;
          speed: number;
        }
        const pulses: PulseRunner[] = [];
        const _dest = new THREE.Vector3();
        const _mid = new THREE.Vector3();

        targets.forEach(([lat, lon], idx) => {
          latLonToVec3(lat, lon, GLOBE_R + 0.015, _dest);
          _mid.addVectors(originJava, _dest).multiplyScalar(0.5);
          const dist = originJava.distanceTo(_dest);
          _mid.normalize().multiplyScalar(GLOBE_R + 0.25 + dist * 0.22);
          const curve = new THREE.QuadraticBezierCurve3(originJava.clone(), _mid.clone(), _dest.clone());
          const tubeGeo = new THREE.TubeGeometry(curve, caps.isSoftwareGl ? 22 : 34, 0.007, 6, false);
          disposables.push(tubeGeo);
          root.add(new THREE.Mesh(tubeGeo, arcMat));

          const dot = new THREE.Mesh(pulseGeo, pulseMat);
          root.add(dot);
          pulses.push({ curve, mesh: dot, phase: idx * 0.19, speed: 0.12 + (idx % 3) * 0.02 });
        });

        let dragging = false;
        let prevX = 0;
        let baseRotY = root.rotation.y;
        let baseRotX = root.rotation.x;
        let hoverOffsetX = 0;
        let hoverOffsetY = 0;

        const onPointerDown = (e: PointerEvent) => {
          dragging = true;
          prevX = e.clientX;
        };
        const onPointerMove = (e: PointerEvent) => {
          const rect = container.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            hoverOffsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.24;
            hoverOffsetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.12;
          }
          if (dragging) {
            baseRotY += (e.clientX - prevX) * 0.005;
            prevX = e.clientX;
          }
        };
        const onPointerLeave = () => {
          hoverOffsetX = 0;
          hoverOffsetY = 0;
        };
        const onPointerUp = () => {
          dragging = false;
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        container.addEventListener('pointermove', onPointerMove);
        container.addEventListener('pointerleave', onPointerLeave);
        window.addEventListener('pointerup', onPointerUp);

        const onResize = () => {
          if (!container || disposed) return;
          width = Math.max(container.clientWidth, 280);
          height = Math.max(container.clientHeight, 280);
          camera.aspect = width / height;
          camera.position.z = width < 520 ? 8.9 : 7.8;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height);
        };
        const resizeObs = new ResizeObserver(onResize);
        resizeObs.observe(container);

        let disposed = false;
        let inViewport = true;
        let pageVisible = !document.hidden;
        let loopScheduled = false;
        let activeTimer = 0;
        let activeRaf = 0;
        let firstPainted = false;
        let lastTs = performance.now();
        const _pos = new THREE.Vector3();

        const scheduleNext = () => {
          if (disposed || !inViewport || !pageVisible) {
            loopScheduled = false;
            return;
          }
          loopScheduled = true;
          if (caps.isSoftwareGl) {
            scheduleSoftwareFrame(
              renderer.getContext(),
              () => disposed,
              tick,
              (id) => {
                activeTimer = id;
              },
              85
            );
          } else {
            activeRaf = requestAnimationFrame(tick);
          }
        };

        function tick() {
          if (disposed || !inViewport || !pageVisible) {
            loopScheduled = false;
            return;
          }
          const now = performance.now();
          const dt = Math.min((now - lastTs) / 1000, 0.1);
          lastTs = now;

          if (!dragging) {
            baseRotY += dt * 0.055;
          }
          const damp = 1 - Math.exp(-5 * dt);
          root.rotation.y += (baseRotY + hoverOffsetX - root.rotation.y) * damp;
          root.rotation.x += (baseRotX + hoverOffsetY - root.rotation.x) * damp;
          burgundyRing.rotation.z += dt * 0.035;

          for (let i = 0; i < pulses.length; i++) {
            const p = pulses[i];
            p.phase = (p.phase + dt * p.speed) % 1;
            p.curve.getPoint(p.phase, _pos);
            p.mesh.position.copy(_pos);
          }

          renderer.render(scene, camera);
          if (!firstPainted) {
            firstPainted = true;
            if (!unmounted) setMode('ready');
          }
          scheduleNext();
        }

        const resumeIfActive = () => {
          if (!disposed && inViewport && pageVisible && !loopScheduled) {
            lastTs = performance.now();
            tick();
          }
        };

        const visObs = new IntersectionObserver(
          (entries) => {
            inViewport = Boolean(entries[0]?.isIntersecting);
            if (inViewport) resumeIfActive();
          },
          { threshold: 0.05 }
        );
        visObs.observe(wrapper);

        const onVisChange = () => {
          pageVisible = !document.hidden;
          if (pageVisible) resumeIfActive();
        };
        document.addEventListener('visibilitychange', onVisChange);

        if (!caps.isSoftwareGl) {
          renderer.compile(scene, camera);
        }
        tick();

        cleanupScene = () => {
          disposed = true;
          cancelAnimationFrame(activeRaf);
          clearTimeout(activeTimer);
          resizeObs.disconnect();
          visObs.disconnect();
          document.removeEventListener('visibilitychange', onVisChange);
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
          container.removeEventListener('pointermove', onPointerMove);
          container.removeEventListener('pointerleave', onPointerLeave);
          window.removeEventListener('pointerup', onPointerUp);
          globeGeo.dispose();
          globeMat.dispose();
          worldTex.dispose();
          goldRingGeo.dispose();
          goldRingMat.dispose();
          burgundyRingGeo.dispose();
          burgundyRingMat.dispose();
          beaconGeo.dispose();
          beaconMat.dispose();
          disposables.forEach((d) => d.dispose());
          envTarget?.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        };
      });
    };

    const bootObs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          bootObs.disconnect();
          if (typeof window.requestIdleCallback === 'function') {
            idleHandle = window.requestIdleCallback(() => startScene(), { timeout: 500 });
          } else {
            timerHandle = window.setTimeout(() => startScene(), 100);
          }
        }
      },
      { threshold: 0.01 }
    );
    bootObs.observe(wrapper);

    return () => {
      unmounted = true;
      bootObs.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
      cancelPending();
      cleanupScene?.();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      data-testid="opening-globe-wrapper"
      data-scene-mode={mode}
      className={`relative h-full w-full ${className}`}
    >
      {mode !== 'ready' && (
        <div
          className={
            mode === 'fallback'
              ? 'h-full w-full'
              : 'pointer-events-none absolute inset-0 z-10'
          }
        >
          <OpeningStaticBackdrop />
        </div>
      )}

      {mode !== 'fallback' && (
        <div
          ref={mountRef}
          data-testid="opening-globe-3d"
          className={`h-full w-full cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
            mode === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label="Interactive dark-luxury 3D globe illustrating Indonesian commodity origins connected to global corridors"
        />
      )}
    </div>
  );
};

export default OpeningGlobeScene3D;
