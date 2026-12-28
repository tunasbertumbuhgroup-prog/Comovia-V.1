import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SPECIMEN_DEFINITIONS, type SpecimenDefinition } from '../../data/storyContent';
import { assessWebGLCapabilities } from '../../utils/webglQuality';

interface QualitySpecimen3DProps {
  specimen: SpecimenDefinition;
  zoomLevel: number;
  resetToken: number;
}

function buildSpecimenGroup(spec: SpecimenDefinition, outDisposables: Array<{ dispose: () => void }>): THREE.Group {
  const group = new THREE.Group();

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc5a25d,
    metalness: 0.85,
    roughness: 0.25,
  });
  const basePlateGeo = new THREE.CylinderGeometry(1.18, 1.24, 0.09, 48);
  const basePlateMat = new THREE.MeshStandardMaterial({
    color: 0x161b26,
    metalness: 0.35,
    roughness: 0.55,
  });
  const basePlate = new THREE.Mesh(basePlateGeo, basePlateMat);
  basePlate.position.y = -0.78;
  group.add(basePlate);

  const ringTrimGeo = new THREE.TorusGeometry(1.2, 0.016, 12, 64);
  const ringTrim = new THREE.Mesh(ringTrimGeo, goldTrimMat);
  ringTrim.rotation.x = Math.PI / 2;
  ringTrim.position.y = -0.73;
  group.add(ringTrim);

  outDisposables.push(goldTrimMat, basePlateGeo, basePlateMat, ringTrimGeo);

  if (spec.geometryStyle === 'coffee_bean') {
    const beanMat = new THREE.MeshStandardMaterial({
      color: spec.primaryColorHex,
      roughness: 0.42,
      metalness: 0.08,
    });
    const beanGeo = new THREE.SphereGeometry(0.66, 36, 28);
    beanGeo.scale(1.12, 0.72, 0.84);
    const bean = new THREE.Mesh(beanGeo, beanMat);
    bean.position.y = 0.05;
    bean.rotation.z = 0.14;
    group.add(bean);

    const creaseGeo = new THREE.TorusGeometry(0.56, 0.045, 10, 42, Math.PI * 0.92);
    const creaseMat = new THREE.MeshStandardMaterial({
      color: 0x291a10,
      roughness: 0.8,
      metalness: 0.02,
    });
    const crease = new THREE.Mesh(creaseGeo, creaseMat);
    crease.rotation.x = Math.PI / 2 + 0.12;
    crease.position.y = 0.28;
    group.add(crease);

    const sieveRingGeo = new THREE.TorusGeometry(0.95, 0.012, 8, 56);
    const sieveRing = new THREE.Mesh(sieveRingGeo, goldTrimMat);
    sieveRing.rotation.x = Math.PI / 2 - 0.18;
    group.add(sieveRing);

    outDisposables.push(beanMat, beanGeo, creaseGeo, creaseMat, sieveRingGeo);
  } else if (spec.geometryStyle === 'sugar_crystals') {
    const sugarMat = new THREE.MeshPhysicalMaterial({
      color: spec.primaryColorHex,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    });
    const moundGeo = new THREE.ConeGeometry(0.84, 0.92, 6);
    const mound = new THREE.Mesh(moundGeo, sugarMat);
    mound.position.y = -0.18;
    group.add(mound);

    const grainGeo = new THREE.OctahedronGeometry(0.11, 0);
    const offsets: Array<[number, number, number]> = [
      [0.42, -0.45, 0.38],
      [-0.48, -0.42, 0.25],
      [0.12, 0.35, 0.18],
      [-0.22, -0.35, -0.45],
      [0.52, -0.5, -0.2],
    ];
    offsets.forEach(([x, y, z], i) => {
      const crystal = new THREE.Mesh(grainGeo, i % 2 === 0 ? sugarMat : goldTrimMat);
      crystal.position.set(x, y, z);
      crystal.rotation.set(i * 0.7, i * 1.1, 0.3);
      group.add(crystal);
    });
    outDisposables.push(sugarMat, moundGeo, grainGeo);
  } else if (spec.geometryStyle === 'vco_vessel') {
    const glassGeo = new THREE.CylinderGeometry(0.56, 0.6, 1.15, 36);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f7fa,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.55,
      transparent: true,
      opacity: 0.85,
      ior: 1.48,
      clearcoat: 1,
    });
    const flask = new THREE.Mesh(glassGeo, glassMat);
    flask.position.y = -0.08;
    group.add(flask);

    const coreGeo = new THREE.CylinderGeometry(0.46, 0.49, 0.82, 28);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xfaf6eb,
      roughness: 0.15,
      metalness: 0.08,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.y = -0.18;
    group.add(core);

    const capGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.2, 28);
    const cap = new THREE.Mesh(capGeo, goldTrimMat);
    cap.position.y = 0.58;
    group.add(cap);

    outDisposables.push(glassGeo, glassMat, coreGeo, coreMat, capGeo);
  } else if (spec.geometryStyle === 'briquette_cube') {
    const charcoalMat = new THREE.MeshStandardMaterial({
      color: spec.primaryColorHex,
      roughness: 0.9,
      metalness: 0.06,
    });
    const cubeGeo = new THREE.BoxGeometry(0.52, 0.52, 0.52);
    const placements: Array<[number, number, number, number]> = [
      [-0.3, -0.38, 0.18, 0.15],
      [0.32, -0.38, -0.14, -0.22],
      [0.02, 0.16, 0.02, 0.42],
    ];
    placements.forEach(([x, y, z, rotY]) => {
      const mesh = new THREE.Mesh(cubeGeo, charcoalMat);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      group.add(mesh);
    });

    const caliperGeo = new THREE.TorusGeometry(0.88, 0.014, 8, 48);
    const caliperMat = new THREE.MeshStandardMaterial({
      color: 0x6b1d2f,
      roughness: 0.3,
      metalness: 0.5,
    });
    const caliper = new THREE.Mesh(caliperGeo, caliperMat);
    caliper.rotation.x = Math.PI / 2 - 0.32;
    group.add(caliper);

    outDisposables.push(charcoalMat, cubeGeo, caliperGeo, caliperMat);
  } else {
    // copra_shell
    const outerGeo = new THREE.SphereGeometry(0.7, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x6a492e,
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const outerBowl = new THREE.Mesh(outerGeo, outerMat);
    outerBowl.rotation.x = Math.PI * 0.84;
    outerBowl.position.y = 0.12;
    group.add(outerBowl);

    const kernelGeo = new THREE.SphereGeometry(0.62, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const kernelMat = new THREE.MeshStandardMaterial({
      color: spec.primaryColorHex,
      roughness: 0.52,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const kernel = new THREE.Mesh(kernelGeo, kernelMat);
    kernel.rotation.x = Math.PI * 0.84;
    kernel.position.y = 0.14;
    group.add(kernel);

    outDisposables.push(outerGeo, outerMat, kernelGeo, kernelMat);
  }

  return group;
}

export const QualitySpecimen3D: React.FC<QualitySpecimen3DProps> = ({
  specimen,
  zoomLevel,
  resetToken,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  const zoomRef = useRef(zoomLevel);
  const specimenRef = useRef(specimen);
  const renderTriggerRef = useRef<(() => void) | null>(null);
  const rebuildSpecimenRef = useRef<((spec: SpecimenDefinition) => void) | null>(null);
  const resetRotationRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    zoomRef.current = zoomLevel;
    renderTriggerRef.current?.();
  }, [zoomLevel]);

  useEffect(() => {
    specimenRef.current = specimen;
    rebuildSpecimenRef.current?.(specimen);
  }, [specimen]);

  useEffect(() => {
    if (resetToken > 0) {
      resetRotationRef.current?.();
    }
  }, [resetToken]);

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
    let width = Math.max(container.clientWidth, 280);
    let height = Math.max(container.clientHeight, 280);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1526);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.45, 4.35);
    camera.lookAt(0, -0.1, 0);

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
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(caps.pixelRatio);
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Three-point calibrated laboratory studio lighting
    const key = new THREE.DirectionalLight(0xfff5e4, 2.0);
    key.position.set(3.5, 4.5, 4.0);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xcddbf0, 0.8);
    fill.position.set(-4.0, 2.0, 3.0);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xc5a25d, 0.9);
    rim.position.set(0, 2.5, -4.5);
    scene.add(rim);

    scene.add(new THREE.HemisphereLight(0xfaf9f6, 0x161b26, 0.85));

    const pivot = new THREE.Group();
    pivot.rotation.y = 0.45;
    pivot.rotation.x = 0.16;
    scene.add(pivot);

    let currentDisposables: Array<{ dispose: () => void }> = [];
    let specimenGroup = buildSpecimenGroup(specimenRef.current, currentDisposables);
    pivot.add(specimenGroup);

    let targetRotY = 0.45;
    let targetRotX = 0.16;
    let settledFrames = 0;
    let rafId = 0;

    const renderOnce = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    const stepSettle = () => {
      if (disposed) return;
      const targetZ = THREE.MathUtils.clamp(4.35 / Math.max(0.7, zoomRef.current), 2.7, 5.8);
      camera.position.z += (targetZ - camera.position.z) * 0.22;
      pivot.rotation.y += (targetRotY - pivot.rotation.y) * 0.22;
      pivot.rotation.x += (targetRotX - pivot.rotation.x) * 0.22;
      renderOnce();

      settledFrames++;
      const dist =
        Math.abs(targetRotY - pivot.rotation.y) +
        Math.abs(targetRotX - pivot.rotation.x) +
        Math.abs(targetZ - camera.position.z);

      if (dist > 0.002 && settledFrames < 40) {
        rafId = requestAnimationFrame(stepSettle);
      } else {
        rafId = 0;
      }
    };

    const requestRender = () => {
      settledFrames = 0;
      if (!rafId && !disposed) {
        rafId = requestAnimationFrame(stepSettle);
      }
    };

    renderTriggerRef.current = requestRender;

    resetRotationRef.current = () => {
      targetRotY = 0.45;
      targetRotX = 0.16;
      requestRender();
    };

    rebuildSpecimenRef.current = (nextSpec: SpecimenDefinition) => {
      pivot.remove(specimenGroup);
      currentDisposables.forEach((d) => d.dispose());
      currentDisposables = [];
      specimenGroup = buildSpecimenGroup(nextSpec, currentDisposables);
      pivot.add(specimenGroup);
      targetRotY += 0.35;
      requestRender();
    };

    let dragging = false;
    let prevX = 0;
    let prevY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - prevX) * 0.01;
      targetRotX = THREE.MathUtils.clamp(targetRotX + (e.clientY - prevY) * 0.008, -0.55, 0.8);
      prevX = e.clientX;
      prevY = e.clientY;
      requestRender();
    };
    const onUp = () => {
      dragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const resizeObs = new ResizeObserver(() => {
      if (disposed || !container) return;
      width = Math.max(container.clientWidth, 240);
      height = Math.max(container.clientHeight, 240);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderOnce();
    });
    resizeObs.observe(container);

    // Initial crisp on-demand draw
    renderOnce();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      currentDisposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderTriggerRef.current = null;
      rebuildSpecimenRef.current = null;
      resetRotationRef.current = null;
    };
  }, []);

  if (fallback) {
    const activeIndex = SPECIMEN_DEFINITIONS.findIndex((s) => s.id === specimen.id);
    return (
      <div
        data-testid="quality-specimen-fallback"
        className="flex h-full w-full flex-col items-center justify-center rounded-sm bg-[#0D1526] p-6 text-center text-[#FAF9F6]"
      >
        <div
          className="h-28 w-28 rounded-full border-2 border-[#C5A25D]/70 flex items-center justify-center shadow-inner"
          style={{ backgroundColor: `#${specimen.primaryColorHex.toString(16).padStart(6, '0')}` }}
        >
          <span className="font-mono text-xs text-[#FAF9F6] bg-[#0B1220]/70 px-2 py-0.5 rounded-sm">
            0{Math.max(1, activeIndex + 1)}
          </span>
        </div>
        <p className="mt-4 font-display text-2xl font-semibold">{specimen.name}</p>
        <p className="mt-1 font-mono text-xs text-[#DAC088]">{specimen.gradeLabel}</p>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <div
        ref={mountRef}
        data-testid="quality-specimen-3d"
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D commodity specimen for ${specimen.name}`}
      />
    </div>
  );
};

export default QualitySpecimen3D;
