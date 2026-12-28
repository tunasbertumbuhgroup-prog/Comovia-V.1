import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { NETWORK_CORRIDORS, type NetworkCorridorNode } from '../../data/storyContent';
import { assessWebGLCapabilities, scheduleSoftwareFrame } from '../../utils/webglQuality';

interface GlobalNetworkScene3DProps {
  scope: 'international' | 'domestic';
  selectedCorridorId?: string;
  scrollProgress: number;
}

const RADIUS = 2.04;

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

function createNetworkEarthTexture(isLowRes: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = isLowRes ? 512 : 1024;
  canvas.height = isLowRes ? 256 : 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0C1524');
  grad.addColorStop(0.5, '#09111E');
  grad.addColorStop(1, '#070D18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(218, 192, 136, 0.1)';
  ctx.lineWidth = isLowRes ? 0.6 : 0.9;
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

  const polys: Array<Array<[number, number]>> = [
    [[70, -162], [71, -110], [60, -68], [46, -62], [30, -82], [18, -88], [10, -84], [20, -104], [36, -122], [58, -138]],
    [[11, -74], [4, -52], [-8, -36], [-23, -43], [-38, -58], [-54, -70], [-42, -74], [-18, -72], [-4, -81]],
    [[70, -8], [71, 30], [56, 40], [42, 30], [36, -8], [48, -6], [58, -5]],
    [[35, -6], [32, 32], [12, 50], [-4, 41], [-26, 34], [-34, 19], [-18, 12], [5, -6], [18, -16]],
    [[72, 32], [74, 108], [66, 170], [46, 142], [32, 122], [18, 108], [8, 102], [22, 88], [8, 76], [24, 60], [30, 34], [42, 28]],
    [[44, 142], [36, 140], [31, 131], [35, 134]],
    // Indonesia Highlight
    [[-5, 95], [2, 118], [0, 129], [-6, 139], [-9, 124], [-8, 114], [-7, 105]],
    [[-12, 130], [-14, 146], [-28, 154], [-38, 146], [-34, 116], [-20, 114]],
  ];

  polys.forEach((poly, i) => {
    ctx.beginPath();
    poly.forEach(([lat, lon], idx) => {
      const x = ((lon + 180) / 360) * canvas.width;
      const y = ((90 - lat) / 180) * canvas.height;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    const isIndo = i === 6;
    ctx.fillStyle = isIndo ? 'rgba(135, 38, 60, 0.58)' : 'rgba(220, 214, 200, 0.16)';
    ctx.fill();
    ctx.strokeStyle = isIndo ? 'rgba(218, 192, 136, 0.98)' : 'rgba(218, 192, 136, 0.25)';
    ctx.lineWidth = isIndo ? 2.2 : 0.9;
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (isLowRes) {
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
  }
  tex.needsUpdate = true;
  return tex;
}

import { NetworkStaticFallback } from './StoryFallbacks';

export const GlobalNetworkScene3D: React.FC<GlobalNetworkScene3DProps> = ({
  scope,
  selectedCorridorId,
  scrollProgress,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  const scopeRef = useRef(scope);
  const selectedRef = useRef(selectedCorridorId);
  const scrollRef = useRef(scrollProgress);
  const rebuildArcsRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    scopeRef.current = scope;
    selectedRef.current = selectedCorridorId;
    rebuildArcsRef.current?.();
  }, [scope, selectedCorridorId]);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const container = mountRef.current;
    if (!wrapper || !container || typeof window === 'undefined') return;

    const caps = assessWebGLCapabilities(wrapper.clientWidth || window.innerWidth);
    if (!caps.webglSupported || caps.profile === 'LOW') {
      setFallback(true);
      return;
    }

    let disposed = false;
    let started = false;
    let idleId = 0;
    let timerId = 0;
    let rafBoot = 0;
    let cleanup: (() => void) | null = null;

    const startNetwork = () => {
      if (disposed || started) return;
      started = true;

      rafBoot = requestAnimationFrame(() => {
        if (disposed || !container) return;
        let width = Math.max(container.clientWidth, 300);
        let height = Math.max(container.clientHeight, 300);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x070c16);

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
        camera.position.set(0, 0.25, width < 520 ? 8.8 : 7.6);

        let renderer: THREE.WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: caps.enableAntialias,
            powerPreference: 'default',
          });
        } catch {
          setFallback(true);
          return;
        }

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;
        renderer.setPixelRatio(caps.pixelRatio);
        renderer.setSize(width, height);
        container.appendChild(renderer.domElement);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          if (!disposed) setFallback(true);
        };
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);

        const keyLight = new THREE.DirectionalLight(0xf6e6c4, 1.9);
        keyLight.position.set(5, 4, 5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x87263c, 1.1);
        rimLight.position.set(-4, -2, -5);
        scene.add(rimLight);

        scene.add(new THREE.HemisphereLight(0xdac088, 0x070c16, 0.9));

        const globeGroup = new THREE.Group();
        globeGroup.rotation.y = -3.45;
        globeGroup.rotation.x = 0.22;
        scene.add(globeGroup);

        const worldTex = createNetworkEarthTexture(caps.isSoftwareGl || caps.isCompactViewport);
        const earthGeo = new THREE.SphereGeometry(
          RADIUS,
          caps.sphereSegments,
          Math.round(caps.sphereSegments * 0.72)
        );
        const earthMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: worldTex,
          roughness: 0.72,
          metalness: 0.14,
        });
        globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

        const ringGeo = new THREE.TorusGeometry(RADIUS + 0.3, 0.008, 8, caps.isSoftwareGl ? 56 : 96);
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0xc5a25d,
          metalness: 0.85,
          roughness: 0.25,
          transparent: true,
          opacity: 0.52,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2 - 0.2;
        globeGroup.add(ring);

        const arcsGroup = new THREE.Group();
        globeGroup.add(arcsGroup);

        interface PulseTrack {
          curve: THREE.QuadraticBezierCurve3;
          dot: THREE.Mesh;
          phase: number;
          speed: number;
        }
        let pulseTracks: PulseTrack[] = [];
        let arcDisposables: Array<{ dispose: () => void }> = [];

        const nodeGeo = new THREE.SphereGeometry(0.045, 12, 12);
        const destMat = new THREE.MeshStandardMaterial({
          color: 0xfaf9f6,
          emissive: 0xc5a25d,
          emissiveIntensity: 0.4,
        });
        const originMat = new THREE.MeshStandardMaterial({
          color: 0xdac088,
          emissive: 0x87263c,
          emissiveIntensity: 0.85,
        });
        const dotGeo = new THREE.SphereGeometry(0.032, 10, 10);
        const dotMat = new THREE.MeshBasicMaterial({ color: 0xfaf9f6 });

        const rebuildArcs = () => {
          arcsGroup.clear();
          arcDisposables.forEach((d) => d.dispose());
          arcDisposables = [];
          pulseTracks = [];

          const list = NETWORK_CORRIDORS.filter((c) => c.scope === scopeRef.current);
          const _orig = new THREE.Vector3();
          const _dest = new THREE.Vector3();
          const _mid = new THREE.Vector3();

          list.forEach((c, idx) => {
            latLonToVec3(c.originLatLon[0], c.originLatLon[1], RADIUS + 0.018, _orig);
            latLonToVec3(c.destLatLon[0], c.destLatLon[1], RADIUS + 0.018, _dest);

            const originPin = new THREE.Mesh(nodeGeo, originMat);
            originPin.position.copy(_orig);
            arcsGroup.add(originPin);

            const destPin = new THREE.Mesh(nodeGeo, destMat);
            destPin.position.copy(_dest);
            arcsGroup.add(destPin);

            _mid.addVectors(_orig, _dest).multiplyScalar(0.5);
            const dist = _orig.distanceTo(_dest);
            const arcLift = scopeRef.current === 'domestic' ? 0.14 + dist * 0.18 : 0.25 + dist * 0.25;
            _mid.normalize().multiplyScalar(RADIUS + arcLift);

            const curve = new THREE.QuadraticBezierCurve3(_orig.clone(), _mid.clone(), _dest.clone());
            const highlighted = selectedRef.current === c.id;
            const tubeGeo = new THREE.TubeGeometry(
              curve,
              caps.isSoftwareGl ? 22 : 34,
              highlighted ? 0.014 : 0.008,
              6,
              false
            );
            const tubeMat = new THREE.MeshBasicMaterial({
              color: highlighted ? 0xdac088 : 0x87263c,
              transparent: true,
              opacity: highlighted ? 0.98 : 0.65,
            });
            arcDisposables.push(tubeGeo, tubeMat);
            arcsGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

            const pulse = new THREE.Mesh(dotGeo, dotMat);
            arcsGroup.add(pulse);
            pulseTracks.push({
              curve,
              dot: pulse,
              phase: idx * 0.22,
              speed: 0.18 + (idx % 3) * 0.03,
            });
          });
        };

        rebuildArcsRef.current = rebuildArcs;
        rebuildArcs();

        let dragging = false;
        let prevX = 0;
        let dragOffsetY = 0;

        const onDown = (e: PointerEvent) => {
          dragging = true;
          prevX = e.clientX;
        };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          dragOffsetY += (e.clientX - prevX) * 0.005;
          prevX = e.clientX;
        };
        const onUp = () => {
          dragging = false;
        };

        renderer.domElement.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);

        const resizeObs = new ResizeObserver(() => {
          if (disposed || !container) return;
          width = Math.max(container.clientWidth, 260);
          height = Math.max(container.clientHeight, 260);
          camera.aspect = width / height;
          camera.position.z = width < 520 ? 8.8 : 7.6;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height);
        });
        resizeObs.observe(container);

        let inViewport = true;
        let pageVisible = !document.hidden;
        let loopScheduled = false;
        let activeTimer = 0;
        let activeRaf = 0;
        let lastTs = performance.now();
        let spinY = 0;
        const _p = new THREE.Vector3();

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

          if (!dragging) spinY += dt * 0.05;
          const scrollAngle = (scrollRef.current - 0.5) * 0.7;
          const baseFocal = scopeRef.current === 'domestic' ? -3.55 : -3.32;
          const targetY = baseFocal + dragOffsetY + spinY + scrollAngle;
          globeGroup.rotation.y += (targetY - globeGroup.rotation.y) * Math.min(1, dt * 4);
          globeGroup.rotation.x += ((scopeRef.current === 'domestic' ? 0.14 : 0.24) - globeGroup.rotation.x) * Math.min(1, dt * 4);

          for (let i = 0; i < pulseTracks.length; i++) {
            const track = pulseTracks[i];
            track.phase = (track.phase + dt * track.speed) % 1;
            track.curve.getPoint(track.phase, _p);
            track.dot.position.copy(_p);
          }

          renderer.render(scene, camera);
          scheduleNext();
        }

        const resume = () => {
          if (!disposed && inViewport && pageVisible && !loopScheduled) {
            lastTs = performance.now();
            tick();
          }
        };

        const visObs = new IntersectionObserver(
          (entries) => {
            inViewport = Boolean(entries[0]?.isIntersecting);
            if (inViewport) resume();
          },
          { threshold: 0.05 }
        );
        visObs.observe(wrapper);

        const onVis = () => {
          pageVisible = !document.hidden;
          if (pageVisible) resume();
        };
        document.addEventListener('visibilitychange', onVis);

        tick();

        cleanup = () => {
          disposed = true;
          cancelAnimationFrame(activeRaf);
          clearTimeout(activeTimer);
          resizeObs.disconnect();
          visObs.disconnect();
          document.removeEventListener('visibilitychange', onVis);
          renderer.domElement.removeEventListener('pointerdown', onDown);
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          earthGeo.dispose();
          earthMat.dispose();
          worldTex.dispose();
          ringGeo.dispose();
          ringMat.dispose();
          nodeGeo.dispose();
          originMat.dispose();
          destMat.dispose();
          dotGeo.dispose();
          dotMat.dispose();
          arcDisposables.forEach((d) => d.dispose());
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
            idleId = window.requestIdleCallback(() => startNetwork(), { timeout: 400 });
          } else {
            timerId = window.setTimeout(() => startNetwork(), 80);
          }
        }
      },
      { threshold: 0.01 }
    );
    bootObs.observe(wrapper);

    return () => {
      disposed = true;
      bootObs.disconnect();
      if (idleId && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
      clearTimeout(timerId);
      cancelAnimationFrame(rafBoot);
      cleanup?.();
      rebuildArcsRef.current = null;
    };
  }, []);

  const currentCorridors = NETWORK_CORRIDORS.filter((c) => c.scope === scope);

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      {fallback ? (
        <NetworkStaticFallback corridors={currentCorridors} />
      ) : (
        <div
          ref={mountRef}
          data-testid="global-network-3d"
          className="h-full w-full cursor-grab active:cursor-grabbing"
          aria-label="Scroll-driven 3D global logistics network visualization originating in Indonesia"
        />
      )}
    </div>
  );
};

export default GlobalNetworkScene3D;
