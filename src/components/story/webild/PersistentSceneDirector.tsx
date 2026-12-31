import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { assessWebGLCapabilities, scheduleSoftwareFrame } from '../../../utils/webglQuality';
import {
  WEBILD_STAGES,
  interpolatePose,
  type WebildDisplayMode,
  type WebildStageInfo,
} from './WebildTypes';
import { OPTIONAL_REALISTIC_3D_ASSETS } from './CinematicAssetConfig';
import { loadOptionalGlbAsset, type LoadedGlbHandle } from './RealisticAssetLoader';

export type SceneAssetMode = 'procedural_pbr' | 'glb_loaded' | 'cinema_25d';

interface PersistentSceneDirectorProps {
  mode?: WebildDisplayMode;
  onStageChange?: (stage: WebildStageInfo) => void;
  onAssetModeChange?: (assetMode: SceneAssetMode) => void;
  activeSpecimenIndex?: number;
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

  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#0D1526');
  bgGrad.addColorStop(0.5, '#0B1220');
  bgGrad.addColorStop(1, '#080E1A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Champagne graticule lines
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
    // Indonesian Archipelago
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
    ctx.fillStyle = isIndonesia ? 'rgba(197, 162, 93, 0.58)' : 'rgba(216, 212, 200, 0.14)';
    ctx.fill();
    ctx.strokeStyle = isIndonesia ? 'rgba(218, 192, 136, 0.95)' : 'rgba(218, 192, 136, 0.25)';
    ctx.lineWidth = isIndonesia ? 2.2 : 1.0;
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

export const PersistentSceneDirector: React.FC<PersistentSceneDirectorProps> = ({
  mode = 'scroll_sync',
  onStageChange,
  onAssetModeChange,
  activeSpecimenIndex = 0,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [isLowQuality, setIsLowQuality] = useState(false);
  const stageCallbackRef = useRef(onStageChange);
  stageCallbackRef.current = onStageChange;
  const assetModeCallbackRef = useRef(onAssetModeChange);
  assetModeCallbackRef.current = onAssetModeChange;

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const activeSpecimenIndexRef = useRef(activeSpecimenIndex);
  activeSpecimenIndexRef.current = activeSpecimenIndex;

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;

    if (mode === 'editorial_2d') {
      setIsLowQuality(true);
      assetModeCallbackRef.current?.('cinema_25d');
      return;
    }

    const caps = assessWebGLCapabilities(window.innerWidth);
    if (!caps.webglSupported || caps.profile === 'LOW') {
      setIsLowQuality(true);
      assetModeCallbackRef.current?.('cinema_25d');
      return;
    }

    setIsLowQuality(false);
    assetModeCallbackRef.current?.('procedural_pbr');

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 70);
    camera.position.set(0, 0.35, 7.8);
    const cameraTarget = new THREE.Vector3(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: caps.enableAntialias,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setIsLowQuality(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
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

    // Studio Lighting
    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.1);
    keyLight.position.set(5.0, 4.5, 5.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9fb5d9, 0.7);
    fillLight.position.set(-4.5, 2.0, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x87263c, 1.25);
    rimLight.position.set(-3.5, -2.5, -4.5);
    scene.add(rimLight);

    const hemiLight = new THREE.HemisphereLight(0xdac088, 0x0b1220, 0.9);
    scene.add(hemiLight);

    // Root Globe Group
    const globeRoot = new THREE.Group();
    globeRoot.rotation.y = -3.45;
    globeRoot.rotation.x = 0.14;
    scene.add(globeRoot);

    const GLOBE_R = 2.02;
    const worldTex = createLuxuryDarkWorldTexture(caps.isSoftwareGl || caps.isCompactViewport);
    const globeGeo = new THREE.SphereGeometry(GLOBE_R, caps.sphereSegments, Math.round(caps.sphereSegments * 0.72));
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: worldTex,
      roughness: 0.72,
      metalness: 0.16,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      envMapIntensity: caps.enableEnvReflections ? 0.5 : 0,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeRoot.add(globeMesh);

    // Subtle Atmosphere rings
    const goldRingGeo = new THREE.TorusGeometry(GLOBE_R + 0.32, 0.006, 8, caps.isSoftwareGl ? 56 : 96);
    const goldRingMat = new THREE.MeshStandardMaterial({
      color: 0xe2c799,
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.36,
    });
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing.rotation.x = Math.PI / 2 - 0.24;
    globeRoot.add(goldRing);

    const burgundyRingGeo = new THREE.TorusGeometry(GLOBE_R + 0.22, 0.005, 8, caps.isSoftwareGl ? 56 : 96);
    const burgundyRingMat = new THREE.MeshStandardMaterial({
      color: 0x7a243c,
      metalness: 0.6,
      roughness: 0.35,
      transparent: true,
      opacity: 0.34,
    });
    const burgundyRing = new THREE.Mesh(burgundyRingGeo, burgundyRingMat);
    burgundyRing.rotation.y = Math.PI / 5;
    burgundyRing.rotation.x = 0.56;
    globeRoot.add(burgundyRing);

    // Origin Beacons (Muria, Banyumas, Bitung, Makassar)
    const beaconGeo = new THREE.SphereGeometry(0.032, 12, 12);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xe2c799,
      emissive: 0xc5a25d,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      opacity: 0.58,
    });

    const originJava = latLonToVec3(-6.96, 110.42, GLOBE_R + 0.02, new THREE.Vector3());
    const originBanyumas = latLonToVec3(-7.53, 109.28, GLOBE_R + 0.02, new THREE.Vector3());
    const originSulawesi = latLonToVec3(1.44, 125.19, GLOBE_R + 0.02, new THREE.Vector3());
    const originMakassar = latLonToVec3(-5.14, 119.43, GLOBE_R + 0.02, new THREE.Vector3());

    const beaconsGroup = new THREE.Group();
    [originJava, originBanyumas, originSulawesi, originMakassar].forEach((pos, idx) => {
      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.copy(pos);
      if (idx > 0) b.scale.setScalar(0.8);
      beaconsGroup.add(b);

      const pulseRingGeo = new THREE.RingGeometry(0.04, 0.055, 24);
      const pulseRingMat = new THREE.MeshBasicMaterial({
        color: 0xe2c799,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.32,
      });
      const ringMesh = new THREE.Mesh(pulseRingGeo, pulseRingMat);
      ringMesh.position.copy(pos).multiplyScalar(1.002);
      ringMesh.lookAt(pos.clone().multiplyScalar(2));
      beaconsGroup.add(ringMesh);
    });
    globeRoot.add(beaconsGroup);

    // Trade Corridors Tubes & Light Pulses
    const corridorsGroup = new THREE.Group();
    globeRoot.add(corridorsGroup);

    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xe2c799,
      transparent: true,
      opacity: 0.28,
    });
    const pulseGeo = new THREE.SphereGeometry(0.02, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xf8f4ef, transparent: true, opacity: 0.65 });

    interface PulseRunner {
      curve: THREE.QuadraticBezierCurve3;
      mesh: THREE.Mesh;
      phase: number;
      speed: number;
    }
    const pulses: PulseRunner[] = [];
    const corridorDisposables: Array<{ dispose: () => void }> = [arcMat, pulseGeo, pulseMat];

    const targets: Array<[number, number]> = [
      [51.92, 4.48],   // Rotterdam
      [25.01, 55.06],  // Dubai
      [35.44, 139.64], // Tokyo
      [1.29, 103.85],  // Singapore
      [40.71, -74.0],  // New York
    ];

    const _dest = new THREE.Vector3();
    const _mid = new THREE.Vector3();

    targets.forEach(([lat, lon], idx) => {
      latLonToVec3(lat, lon, GLOBE_R + 0.015, _dest);
      _mid.addVectors(originJava, _dest).multiplyScalar(0.5);
      const dist = originJava.distanceTo(_dest);
      _mid.normalize().multiplyScalar(GLOBE_R + 0.28 + dist * 0.2);
      const curve = new THREE.QuadraticBezierCurve3(originJava.clone(), _mid.clone(), _dest.clone());
      const tubeGeo = new THREE.TubeGeometry(curve, caps.isSoftwareGl ? 20 : 32, 0.0075, 6, false);
      corridorDisposables.push(tubeGeo);
      const tubeMesh = new THREE.Mesh(tubeGeo, arcMat);
      corridorsGroup.add(tubeMesh);

      const dot = new THREE.Mesh(pulseGeo, pulseMat);
      corridorsGroup.add(dot);
      pulses.push({ curve, mesh: dot, phase: idx * 0.2, speed: 0.12 + (idx % 3) * 0.02 });
    });

    // Tactile Specimen Group (Stage 3 Inspection)
    const specimenRoot = new THREE.Group();
    specimenRoot.position.set(1.4, 0.1, 0.2);
    specimenRoot.scale.setScalar(0.001); // starts hidden
    scene.add(specimenRoot);

    const specBaseGeo = new THREE.CylinderGeometry(0.85, 0.92, 0.06, 36);
    const specBaseMat = new THREE.MeshStandardMaterial({
      color: 0x161b26,
      metalness: 0.4,
      roughness: 0.5,
      transparent: true,
      opacity: 0.9,
    });
    const specBase = new THREE.Mesh(specBaseGeo, specBaseMat);
    specBase.position.y = -0.6;
    specimenRoot.add(specBase);

    // Roasted Coffee Bean PBR Specimen
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x4b3526,
      roughness: 0.42,
      metalness: 0.08,
      transparent: true,
      opacity: 0.95,
    });
    const beanGeo = new THREE.SphereGeometry(0.52, 32, 24);
    beanGeo.scale(1.15, 0.72, 0.85);
    const bean = new THREE.Mesh(beanGeo, beanMat);
    bean.position.y = -0.05;
    bean.rotation.z = 0.15;
    specimenRoot.add(bean);

    const creaseGeo = new THREE.TorusGeometry(0.44, 0.035, 10, 36, Math.PI * 0.9);
    const creaseMat = new THREE.MeshStandardMaterial({
      color: 0x22150d,
      roughness: 0.8,
      metalness: 0.02,
    });
    const crease = new THREE.Mesh(creaseGeo, creaseMat);
    crease.rotation.x = Math.PI / 2 + 0.12;
    crease.position.y = 0.14;
    specimenRoot.add(crease);

    // Caliper Ring
    const caliperRingGeo = new THREE.TorusGeometry(0.72, 0.009, 8, 48);
    const caliperRingMat = new THREE.MeshStandardMaterial({
      color: 0xc5a25d,
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.75,
    });
    const caliperRing = new THREE.Mesh(caliperRingGeo, caliperRingMat);
    caliperRing.rotation.x = Math.PI / 2 - 0.2;
    specimenRoot.add(caliperRing);

    const specimenDisposables: Array<{ dispose: () => void }> = [
      specBaseGeo, specBaseMat, beanMat, beanGeo, creaseGeo, creaseMat, caliperRingGeo, caliperRingMat
    ];

    // Optional real .glb asset upgrades (gracefully fall back to procedural PBR when unconfigured)
    const abortCtrl = new AbortController();
    let loadedHeroGlb: LoadedGlbHandle | null = null;
    let loadedSpecimenGlb: LoadedGlbHandle | null = null;

    const heroGlbSlot = OPTIONAL_REALISTIC_3D_ASSETS.find((a) => a.id === 'hero-globe');
    const specimenGlbSlot = OPTIONAL_REALISTIC_3D_ASSETS.find((a) => a.id === 'specimen-coffee');

    if (heroGlbSlot?.url) {
      void loadOptionalGlbAsset(heroGlbSlot.url, {
        targetSize: GLOBE_R * 2.05,
        signal: abortCtrl.signal,
      }).then((handle) => {
        if (!handle || disposed) {
          handle?.dispose();
          return;
        }
        loadedHeroGlb = handle;
        globeMesh.visible = false;
        globeRoot.add(handle.group);
        assetModeCallbackRef.current?.('glb_loaded');
      });
    }

    if (specimenGlbSlot?.url) {
      void loadOptionalGlbAsset(specimenGlbSlot.url, {
        targetSize: 1.25,
        signal: abortCtrl.signal,
      }).then((handle) => {
        if (!handle || disposed) {
          handle?.dispose();
          return;
        }
        loadedSpecimenGlb = handle;
        bean.visible = false;
        crease.visible = false;
        specimenRoot.add(handle.group);
        assetModeCallbackRef.current?.('glb_loaded');
      });
    }

    // Mouse Parallax & Orbit State
    let mouseX = 0;
    let mouseY = 0;
    let dragging = false;
    let prevDragX = 0;
    let prevDragY = 0;
    let manualRotY = globeRoot.rotation.y;
    let manualRotX = globeRoot.rotation.x;

    const onPointerMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

      if (dragging && modeRef.current === 'free_orbit') {
        const dx = e.clientX - prevDragX;
        const dy = e.clientY - prevDragY;
        manualRotY += dx * 0.006;
        manualRotX = THREE.MathUtils.clamp(manualRotX + dy * 0.005, -0.6, 0.8);
        prevDragX = e.clientX;
        prevDragY = e.clientY;
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      if (modeRef.current === 'free_orbit') {
        dragging = true;
        prevDragX = e.clientX;
        prevDragY = e.clientY;
      }
    };

    const onPointerUp = () => {
      dragging = false;
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mouseup', onPointerUp);

    // Resize Handler
    const onResize = () => {
      if (disposed || !container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', onResize);

    // Animation & Pacing Loop
    let disposed = false;
    let pageVisible = !document.hidden;
    let lastTs = performance.now();
    let lastAnnouncedStageId = '';

    const interpolated = {
      cameraPos: [0, 0, 7.8] as [number, number, number],
      cameraTarget: [0, 0, 0] as [number, number, number],
      globeRotY: -3.45,
      globeRotX: 0.14,
      globeScale: 1.0,
      specimenOpacity: 0.0,
      specimenScale: 0.2,
      corridorOpacity: 0.25,
      currentStage: WEBILD_STAGES[0],
    };

    const _pulsePos = new THREE.Vector3();

    const tick = () => {
      if (disposed || !pageVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;

      // Scroll Progress Calculation
      const scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollProgress = Math.max(0, Math.min(1, window.scrollY / scrollMax));

      interpolatePose(scrollProgress, interpolated);

      // Announce stage changes to parent component
      if (interpolated.currentStage.id !== lastAnnouncedStageId) {
        lastAnnouncedStageId = interpolated.currentStage.id;
        stageCallbackRef.current?.(interpolated.currentStage);
      }

      const isOrbit = modeRef.current === 'free_orbit';

      // Camera Movement
      const targetCamX = interpolated.cameraPos[0] + (isOrbit ? 0 : mouseX * 0.35);
      const targetCamY = interpolated.cameraPos[1] - (isOrbit ? 0 : mouseY * 0.2);
      const targetCamZ = interpolated.cameraPos[2];

      const dampSpeed = 4.5 * dt;
      camera.position.x += (targetCamX - camera.position.x) * dampSpeed;
      camera.position.y += (targetCamY - camera.position.y) * dampSpeed;
      camera.position.z += (targetCamZ - camera.position.z) * dampSpeed;

      cameraTarget.x += (interpolated.cameraTarget[0] - cameraTarget.x) * dampSpeed;
      cameraTarget.y += (interpolated.cameraTarget[1] - cameraTarget.y) * dampSpeed;
      cameraTarget.z += (interpolated.cameraTarget[2] - cameraTarget.z) * dampSpeed;
      camera.lookAt(cameraTarget);

      // Globe Rotation
      if (isOrbit) {
        globeRoot.rotation.y += (manualRotY - globeRoot.rotation.y) * dampSpeed;
        globeRoot.rotation.x += (manualRotX - globeRoot.rotation.x) * dampSpeed;
      } else {
        const drift = (now * 0.00012) % (Math.PI * 2);
        const targetRotY = interpolated.globeRotY - drift;
        globeRoot.rotation.y += (targetRotY - globeRoot.rotation.y) * dampSpeed;
        globeRoot.rotation.x += (interpolated.globeRotX - globeRoot.rotation.x) * dampSpeed;
      }

      const targetGlobeX = isOrbit ? 0 : width >= 1024 ? 1.55 : width >= 640 ? 0.85 : 0;
      globeRoot.position.x += (targetGlobeX - globeRoot.position.x) * dampSpeed;
      globeRoot.scale.setScalar(interpolated.globeScale * (width < 640 ? 0.72 : 0.94));
      burgundyRing.rotation.z += dt * 0.03;

      // Specimen Group Animation (Stage 3 Inspection)
      specimenRoot.scale.setScalar(interpolated.specimenScale);
      specimenRoot.rotation.y += dt * 0.25;
      specimenRoot.rotation.x = 0.18 + Math.sin(now * 0.001) * 0.04;
      beanMat.opacity = THREE.MathUtils.lerp(beanMat.opacity, interpolated.specimenOpacity, dampSpeed);

      // Trade Corridors Arcs & Pulses
      arcMat.opacity = THREE.MathUtils.lerp(arcMat.opacity, interpolated.corridorOpacity * 0.25, dampSpeed);

      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        p.phase = (p.phase + dt * p.speed) % 1;
        p.curve.getPoint(p.phase, _pulsePos);
        p.mesh.position.copy(_pulsePos);
      }

      renderer.render(scene, camera);

      if (!disposed && pageVisible) {
        if (caps.isSoftwareGl) {
          scheduleSoftwareFrame(
            renderer.getContext(),
            () => disposed,
            tick,
            (id) => {
              // software timer
            },
            75
          );
        } else {
          requestAnimationFrame(tick);
        }
      }
    };

    const onVisChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible && !disposed) {
        lastTs = performance.now();
        requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    setSceneReady(true);
    requestAnimationFrame(tick);

    return () => {
      disposed = true;
      abortCtrl.abort();
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('resize', onResize);

      loadedHeroGlb?.dispose();
      loadedSpecimenGlb?.dispose();
      globeGeo.dispose();
      globeMat.dispose();
      worldTex.dispose();
      goldRingGeo.dispose();
      goldRingMat.dispose();
      burgundyRingGeo.dispose();
      burgundyRingMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      corridorDisposables.forEach((d) => d.dispose());
      specimenDisposables.forEach((d) => d.dispose());
      envTarget?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  if (isLowQuality || mode === 'editorial_2d') {
    return null;
  }

  return (
    <div
      data-testid="webild-persistent-scene"
      className={`fixed inset-0 z-[1] overflow-hidden transition-opacity duration-700 ${
        sceneReady ? 'opacity-30 sm:opacity-65' : 'opacity-0'
      } ${mode === 'free_orbit' ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'}`}
      aria-hidden="true"
    >
      <div ref={mountRef} className="h-full w-full" />
    </div>
  );
};

export default PersistentSceneDirector;
