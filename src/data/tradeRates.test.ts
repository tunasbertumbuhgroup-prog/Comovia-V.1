import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateCarrierEstimate,
  convertCurrency,
  DEFAULT_FX_RATES_PER_USD,
  VERIFIED_CARRIERS,
} from './tradeRates.ts';

test('convertCurrency converts accurately between IDR, USD, EUR, and JPY', () => {
  const usdToIdr = convertCurrency(100, 'USD', 'IDR', DEFAULT_FX_RATES_PER_USD);
  assert.equal(usdToIdr, 1620000);

  const idrToUsd = convertCurrency(162000, 'IDR', 'USD', DEFAULT_FX_RATES_PER_USD);
  assert.ok(Math.abs(idrToUsd - 10) < 0.001);

  const eurToSgd = convertCurrency(92, 'EUR', 'SGD', DEFAULT_FX_RATES_PER_USD);
  assert.ok(Math.abs(eurToSgd - 135) < 0.01);
});

test('calculateCarrierEstimate handles domestic cargo, air express, and sea FCL formulas', () => {
  const jne = VERIFIED_CARRIERS.find((c) => c.id === 'jne-jtr')!;
  const dhl = VERIFIED_CARRIERS.find((c) => c.id === 'dhl-express')!;
  const maersk = VERIFIED_CARRIERS.find((c) => c.id === 'maersk-sea')!;

  const jneEst = calculateCarrierEstimate(jne, 2);
  assert.equal(jneEst.estimatedTotalUsd, 194.5);
  assert.equal(jneEst.estimatedPerMtUsd, 97.25);

  const dhlEst = calculateCarrierEstimate(dhl, 0.05); // 50 kg sample
  assert.equal(dhlEst.estimatedTotalUsd, 528);

  const seaEst = calculateCarrierEstimate(maersk, 18);
  assert.equal(seaEst.estimatedTotalUsd, 3230);
});
