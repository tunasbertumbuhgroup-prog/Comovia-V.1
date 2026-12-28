export type WebGLQualityProfile = 'HIGH' | 'BALANCED' | 'LOW';

export interface WebGLCapabilityAssessment {
  webglSupported: boolean;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
  isCompactViewport: boolean;
  profile: WebGLQualityProfile;
  pixelRatio: number;
  sphereSegments: number;
  enableAntialias: boolean;
  enableEnvReflections: boolean;
}

let cachedGpuCheck: { supported: boolean; isSoftware: boolean } | null = null;

export function probeWebGLCapability(): { supported: boolean; isSoftware: boolean } {
  if (cachedGpuCheck) return cachedGpuCheck;
  if (typeof document === 'undefined') {
    return { supported: false, isSoftware: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedGpuCheck = { supported: false, isSoftware: false };
      return cachedGpuCheck;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererString = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString);
    cachedGpuCheck = { supported: true, isSoftware };
    return cachedGpuCheck;
  } catch {
    cachedGpuCheck = { supported: false, isSoftware: false };
    return cachedGpuCheck;
  }
}

export function resolveQualityProfile(input: {
  webglSupported: boolean;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
  viewportWidth: number;
  hardwareConcurrency?: number;
  devicePixelRatio?: number;
}): WebGLCapabilityAssessment {
  const isCompactViewport = input.viewportWidth < 640;
  const cores = input.hardwareConcurrency ?? 4;
  const rawDpr = input.devicePixelRatio ?? 1;

  if (!input.webglSupported || input.prefersReducedMotion || (isCompactViewport && cores <= 2)) {
    return {
      webglSupported: input.webglSupported,
      isSoftwareGl: input.isSoftwareGl,
      prefersReducedMotion: input.prefersReducedMotion,
      isCompactViewport,
      profile: 'LOW',
      pixelRatio: 1,
      sphereSegments: 24,
      enableAntialias: false,
      enableEnvReflections: false,
    };
  }

  if (input.isSoftwareGl || isCompactViewport || cores <= 4) {
    return {
      webglSupported: true,
      isSoftwareGl: input.isSoftwareGl,
      prefersReducedMotion: false,
      isCompactViewport,
      profile: 'BALANCED',
      pixelRatio: input.isSoftwareGl ? 1 : Math.min(rawDpr, 1.5),
      sphereSegments: input.isSoftwareGl ? 28 : 36,
      enableAntialias: !input.isSoftwareGl,
      enableEnvReflections: false,
    };
  }

  return {
    webglSupported: true,
    isSoftwareGl: false,
    prefersReducedMotion: false,
    isCompactViewport: false,
    profile: 'HIGH',
    pixelRatio: Math.min(rawDpr, 2),
    sphereSegments: 52,
    enableAntialias: true,
    enableEnvReflections: true,
  };
}

export function assessWebGLCapabilities(containerWidth?: number): WebGLCapabilityAssessment {
  if (typeof window === 'undefined') {
    return resolveQualityProfile({
      webglSupported: false,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      viewportWidth: 1280,
    });
  }
  const probe = probeWebGLCapability();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return resolveQualityProfile({
    webglSupported: probe.supported,
    isSoftwareGl: probe.isSoftware,
    prefersReducedMotion,
    viewportWidth: containerWidth ?? window.innerWidth,
    hardwareConcurrency:
      typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4,
    devicePixelRatio: window.devicePixelRatio || 1,
  });
}

/**
 * Software-WebGL-friendly frame pacing (sync fence poll + short idle backoff)
 * prevents SwiftShader command buffer buildup inside headless containers.
 */
export function scheduleSoftwareFrame(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  isDisposed: () => boolean,
  onReady: () => void,
  registerTimer: (id: number) => void,
  delayMs = 80
): void {
  if (isDisposed()) return;
  const gl2 = gl as WebGL2RenderingContext;
  const sync = typeof gl2.fenceSync === 'function' ? gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
  gl.flush();

  const poll = () => {
    if (isDisposed()) {
      if (sync && typeof gl2.deleteSync === 'function') gl2.deleteSync(sync);
      return;
    }
    const status = sync && typeof gl2.getSyncParameter === 'function' ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS) : null;
    if (sync && status === gl2.UNSIGNALED) {
      registerTimer(window.setTimeout(poll, 10));
    } else {
      if (sync && typeof gl2.deleteSync === 'function') gl2.deleteSync(sync);
      registerTimer(window.setTimeout(onReady, delayMs));
    }
  };
  registerTimer(window.setTimeout(poll, 10));
}
