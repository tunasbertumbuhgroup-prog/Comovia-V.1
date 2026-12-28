import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveQualityProfile } from './webglQuality';

describe('webglQuality — Adaptive 3D Quality Profiler', () => {
  it('returns LOW static fallback when WebGL is unsupported, reduced motion is preferred, or compact low-core device', () => {
    const noWebgl = resolveQualityProfile({
      webglSupported: false,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      viewportWidth: 1440,
      hardwareConcurrency: 8,
      devicePixelRatio: 2,
    });
    assert.equal(noWebgl.profile, 'LOW');
    assert.equal(noWebgl.enableEnvReflections, false);

    const reducedMotion = resolveQualityProfile({
      webglSupported: true,
      isSoftwareGl: false,
      prefersReducedMotion: true,
      viewportWidth: 1440,
      hardwareConcurrency: 8,
      devicePixelRatio: 2,
    });
    assert.equal(reducedMotion.profile, 'LOW');
    assert.equal(reducedMotion.enableEnvReflections, false);

    const weakMobile = resolveQualityProfile({
      webglSupported: true,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      viewportWidth: 360,
      hardwareConcurrency: 2,
      devicePixelRatio: 2,
    });
    assert.equal(weakMobile.profile, 'LOW');
  });

  it('downgrades software WebGL or compact viewports to BALANCED without reflections', () => {
    const swiftShader = resolveQualityProfile({
      webglSupported: true,
      isSoftwareGl: true,
      prefersReducedMotion: false,
      viewportWidth: 1440,
      hardwareConcurrency: 8,
      devicePixelRatio: 2,
    });
    assert.equal(swiftShader.profile, 'BALANCED');
    assert.equal(swiftShader.pixelRatio, 1);
    assert.equal(swiftShader.enableAntialias, false);
    assert.equal(swiftShader.enableEnvReflections, false);

    const compactMobile = resolveQualityProfile({
      webglSupported: true,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      viewportWidth: 390,
      hardwareConcurrency: 6,
      devicePixelRatio: 3,
    });
    assert.equal(compactMobile.profile, 'BALANCED');
    assert.equal(compactMobile.isCompactViewport, true);
    assert.ok(compactMobile.pixelRatio <= 1.5);
  });

  it('activates HIGH profile with reflections and clamped DPR <= 2 on hardware desktop', () => {
    const desktop = resolveQualityProfile({
      webglSupported: true,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      viewportWidth: 1440,
      hardwareConcurrency: 8,
      devicePixelRatio: 2.5,
    });
    assert.equal(desktop.profile, 'HIGH');
    assert.equal(desktop.pixelRatio, 2);
    assert.equal(desktop.enableAntialias, true);
    assert.equal(desktop.enableEnvReflections, true);
  });
});
