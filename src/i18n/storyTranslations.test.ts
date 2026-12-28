import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ANCHOR_LANGUAGES } from './resolver';
import { getStoryText, STORY_TRANSLATIONS } from './storyTranslations';
import {
  ARCHIPELAGO_ORIGINS,
  BUYER_JOURNEY_STAGES,
  ECOSYSTEM_PILLARS,
  IDENTITY_CASCADE,
  NETWORK_CORRIDORS,
  QUALITY_DIMENSIONS,
  SPECIMEN_DEFINITIONS,
  STRATEGIC_ROADMAP,
  TRUST_PRINCIPLES,
} from '../data/storyContent';

describe('storyTranslations — 12 Anchor Languages & Story Content', () => {
  it('provides complete localized story packs for every anchor language', () => {
    assert.equal(ANCHOR_LANGUAGES.length, 12);

    for (const lang of ANCHOR_LANGUAGES) {
      const pack = STORY_TRANSLATIONS[lang.baseCode];
      assert.ok(pack, `Missing story pack for ${lang.baseCode}`);
      assert.ok(pack.seo.title.includes('COMOVIA'), `SEO title missing COMOVIA for ${lang.baseCode}`);
      assert.ok(pack.chrome.home.length > 0);
      assert.ok(pack.chrome.commodities.length > 0);
      assert.equal(pack.chapters.length, 12, `Expected 12 chapter entries for ${lang.baseCode}`);
      assert.ok(pack.ch01.headline.length > 0);
      assert.ok(pack.ch12.headline.length > 0);
      assert.ok(pack.ch12.ctaQuote.length > 0);
    }

    assert.notEqual(getStoryText('id').chrome.home, getStoryText('en').chrome.home);
    assert.notEqual(getStoryText('ar').chrome.home, getStoryText('en').chrome.home);
    assert.notEqual(getStoryText('zh').chrome.home, getStoryText('en').chrome.home);
  });

  it('maintains Master Golden story structure invariants without fabricated dates', () => {
    assert.equal(ARCHIPELAGO_ORIGINS.length, 5);
    assert.equal(IDENTITY_CASCADE.length, 8);
    assert.equal(ECOSYSTEM_PILLARS.length, 4);
    assert.equal(QUALITY_DIMENSIONS.length, 9);
    assert.equal(SPECIMEN_DEFINITIONS.length, 5);
    assert.equal(BUYER_JOURNEY_STAGES.length, 8);
    assert.equal(TRUST_PRINCIPLES.length, 5);
    assert.equal(STRATEGIC_ROADMAP.length, 5);

    const international = NETWORK_CORRIDORS.filter((c) => c.scope === 'international');
    const domestic = NETWORK_CORRIDORS.filter((c) => c.scope === 'domestic');
    assert.ok(international.length >= 4);
    assert.ok(domestic.length >= 3);
  });
});
