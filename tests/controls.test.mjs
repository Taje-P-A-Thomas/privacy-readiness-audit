import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTROLS, CATS, score, answered, gaps, band, tone, pct } from '../lib/controls.js';

/** @typedef {import('../lib/types.js').Answers} Answers */
/** @param {import('../lib/types.js').Answer} v @returns {Answers} */
const all = (v) => Object.fromEntries(CONTROLS.map((c) => [c.id, v]));

test('the control catalogue is complete and well formed', () => {
  assert.equal(CONTROLS.length, 23);
  for (const c of CONTROLS) {
    assert.ok(CATS.includes(c.cat), `unknown category ${c.cat}`);
    assert.ok([1, 2, 3].includes(c.w), `weight for ${c.q}`);
    assert.ok(['both', 'dpa', 'gdpr'].includes(c.scope));
    assert.ok(c.fix.length > 10);
  }
  assert.deepEqual(
    CONTROLS.map((c) => c.id),
    [...Array(23).keys()],
  );
});

test('score is the weighted share of controls met', () => {
  assert.equal(score(all(1), 'dpa'), 1);
  assert.equal(score(all(0), 'gdpr'), 0);
  assert.equal(score({}, 'dpa'), null);
  assert.equal(score(all('na'), 'dpa'), null);
  // Control 0 (weight 3) is Jamaica-only; control 1 (weight 3) applies to both laws.
  const a = { 0: 1, 1: 0.5 };
  assert.equal(score(a, 'dpa'), 0.75); // (3 x 1 + 3 x 0.5) / 6
  assert.equal(score(a, 'gdpr'), 0.5); // only control 1 counts
});

test('score can be limited to one category', () => {
  const a = all(1);
  for (const c of CONTROLS.filter((x) => x.cat === 'Data subject rights')) a[c.id] = 0;
  assert.equal(
    score(a, 'dpa', (c) => c.cat === 'Data subject rights'),
    0,
  );
  assert.ok(Number(score(a, 'dpa')) > 0.8);
});

test('gaps lists unmet controls, biggest weighted gap first', () => {
  /** @type {Answers} */
  const a = { 0: 0.5, 2: 0, 4: 0, 9: 1, 12: 'na' };
  const g = gaps(a, false);
  assert.deepEqual(
    g.map((c) => c.id),
    [2, 0],
  ); // weight 2 x gap 1 beats weight 3 x gap 0.5; control 4 is EU-only
  assert.deepEqual(
    gaps(a, true).map((c) => c.id),
    [2, 0, 4],
  );
  assert.equal(answered(a), 5);
});

test('bands, tones and percentages', () => {
  assert.equal(band(null), 'Not started');
  assert.equal(band(0.9), 'Strong');
  assert.equal(band(0.7), 'Developing');
  assert.equal(band(0.5), 'At risk');
  assert.equal(band(0.1), 'Critical gaps');
  assert.equal(tone(0.8), 'ok');
  assert.equal(tone(0.6), 'warn');
  assert.equal(tone(0.2), 'bad');
  assert.equal(pct(0.756), '76%');
  assert.equal(pct(null), '–');
});
