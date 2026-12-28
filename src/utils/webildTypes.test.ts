import test from 'node:test';
import assert from 'node:assert/strict';
import { WEBILD_STAGES, interpolatePose, type WebildStageInfo } from '../components/story/webild/WebildTypes';

test('WebildTypes — 5 Connected Stages & Camera Poses', async (t) => {
  await t.test('defines exactly 5 progressive stages covering [0, 1] scroll range', () => {
    assert.equal(WEBILD_STAGES.length, 5);
    assert.equal(WEBILD_STAGES[0].scrollRange[0], 0);
    assert.equal(WEBILD_STAGES[4].scrollRange[1], 1);

    WEBILD_STAGES.forEach((stage, idx) => {
      assert.equal(stage.index, idx + 1);
      assert.ok(stage.code.includes('0' + (idx + 1)));
      assert.ok(stage.titleEn.length > 5);
      assert.ok(stage.titleId.length > 5);
      assert.equal(stage.pose.cameraPos.length, 3);
      assert.equal(stage.pose.cameraTarget.length, 3);
    });
  });

  await t.test('interpolates pose accurately at boundaries and intermediate progress', () => {
    const out = {
      cameraPos: [0, 0, 0] as [number, number, number],
      cameraTarget: [0, 0, 0] as [number, number, number],
      globeRotY: 0,
      globeRotX: 0,
      globeScale: 1,
      specimenOpacity: 0,
      specimenScale: 1,
      corridorOpacity: 0,
      currentStage: WEBILD_STAGES[0],
    };

    // At progress 0 (Start of Stage 1: Global)
    interpolatePose(0, out);
    assert.equal(out.currentStage.id, 'stage-global');
    assert.equal(out.cameraPos[2], 7.8);
    assert.equal(out.specimenOpacity, 0);

    // At progress 0.5 (Stage 3: Specimen Inspection)
    interpolatePose(0.5, out);
    assert.equal(out.currentStage.id, 'stage-specimen');
    assert.ok(out.specimenOpacity >= 0.5);

    // At progress 0.7 (Stage 4: Corridors)
    interpolatePose(0.7, out);
    assert.equal(out.currentStage.id, 'stage-corridors');
    assert.ok(out.corridorOpacity > 0.5);

    // At progress 1.0 (Stage 5: Reveal)
    interpolatePose(1.0, out);
    assert.equal(out.currentStage.id, 'stage-reveal');
    assert.ok(out.cameraPos[0] > 0);
  });
});
