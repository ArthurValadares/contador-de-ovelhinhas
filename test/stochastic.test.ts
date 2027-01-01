import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODEL } from '../src/config.ts';
import { SheepSeries } from '../src/stochastic.ts';

test('passos em [0, M], perto da reta e determinísticos', () => {
  const s = new SheepSeries(MODEL);
  for (let n = 1; n <= 20_000; n++) {
    const step = s.total(n) - s.total(n - 1);
    assert.ok(Number.isInteger(step) && step >= 0 && step <= MODEL.M);
    assert.ok(Math.abs(s.total(n) - (MODEL.a * n + MODEL.b)) <= 3 * MODEL.M);
  }
  assert.equal(new SheepSeries(MODEL).total(20_000), s.total(20_000));
});
