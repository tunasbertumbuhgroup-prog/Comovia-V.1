import test from 'node:test';
import assert from 'node:assert/strict';
import { isRtlLanguage, resolveMotherTongue } from './resolver';

test('maps Melayu, Jawa, Sunda, Bali, and Nusantara dialects to Bahasa Indonesia', () => {
  for (const code of ['ms', 'jv', 'su', 'ban', 'mad', 'min', 'bug', 'btk', 'jav', 'msa']) {
    const resolved = resolveMotherTongue(code);
    assert.equal(resolved.baseCode, 'id', `Expected ${code} to resolve to id`);
    assert.equal(resolved.isRegionalBridge, true);
  }
});

test('maps Chinese dialects to zh and regional South/West Asian languages accurately', () => {
  assert.equal(resolveMotherTongue('yue').baseCode, 'zh');
  assert.equal(resolveMotherTongue('zh-HK').baseCode, 'zh');
  assert.equal(resolveMotherTongue('ur').baseCode, 'hi');
  assert.equal(resolveMotherTongue('fa').baseCode, 'ar');
  assert.equal(resolveMotherTongue('nl-NL').baseCode, 'en');
});

test('detects RTL exclusively for Arabic anchor language', () => {
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('id'), false);
  assert.equal(isRtlLanguage('en'), false);
});
