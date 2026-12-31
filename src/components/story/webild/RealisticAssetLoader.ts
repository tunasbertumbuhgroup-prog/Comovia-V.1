import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface LoadedGlbHandle {
  group: THREE.Group;
  dispose: () => void;
}

export interface SplatAdapterStatus {
  supported: boolean;
  configured: boolean;
  url: string | null;
  reason: string;
}

/**
 * Loads an optional external .glb model with safe normalization, timeout,
 * abort support, and complete GPU resource disposal.
 * Never throws unhandled rejections; returns null if unavailable or unconfigured.
 */
export async function loadOptionalGlbAsset(
  url: string | null,
  options: {
    targetSize?: number;
    signal?: AbortSignal;
    timeoutMs?: number;
  } = {}
): Promise<LoadedGlbHandle | null> {
  if (!url || typeof window === 'undefined') return null;

  const targetSize = options.targetSize ?? 2.4;
  const timeoutMs = options.timeoutMs ?? 12000;

  return new Promise<LoadedGlbHandle | null>((resolve) => {
    let settled = false;
    const loader = new GLTFLoader();

    const finish = (value: LoadedGlbHandle | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      options.signal?.removeEventListener('abort', onAbort);
      resolve(value);
    };

    const onAbort = () => finish(null);
    options.signal?.addEventListener('abort', onAbort);

    const timer = window.setTimeout(() => finish(null), timeoutMs);

    try {
      loader.load(
        url,
        (gltf) => {
          if (settled || options.signal?.aborted) {
            disposeObjectHierarchy(gltf.scene);
            finish(null);
            return;
          }

          const wrapper = new THREE.Group();
          const root = gltf.scene;

          // Normalize scale & center based on bounding box
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
          const scale = targetSize / maxDim;
          root.scale.setScalar(scale);
          root.position.sub(center.multiplyScalar(scale));

          wrapper.add(root);
          finish({
            group: wrapper,
            dispose: () => disposeObjectHierarchy(wrapper),
          });
        },
        undefined,
        () => finish(null)
      );
    } catch {
      finish(null);
    }
  });
}

export function disposeObjectHierarchy(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (!mat) return;
    const materials = Array.isArray(mat) ? mat : [mat];
    for (const m of materials) {
      for (const value of Object.values(m)) {
        if (value && typeof (value as THREE.Texture).dispose === 'function') {
          (value as THREE.Texture).dispose();
        }
      }
      if (typeof m.dispose === 'function') {
        m.dispose();
      }
    }
  });
}

/**
 * Reports whether an external Gaussian Splat (.splat) viewer capture is configured.
 * We intentionally keep this honest until a real company-owned .splat file & decoder are added.
 */
export function inspectSplatAdapterStatus(url: string | null): SplatAdapterStatus {
  if (!url) {
    return {
      supported: true,
      configured: false,
      url: null,
      reason: 'No .splat asset URL configured; using 2.5D depth-parallax photography fallback.',
    };
  }
  return {
    supported: true,
    configured: true,
    url,
    reason: 'Staging .splat descriptor configured; verify CORS & decoder bundle before production enablement.',
  };
}
