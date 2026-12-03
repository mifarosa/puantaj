// Scoring and clock rules; run with `node --test "tests/*.test.mjs"`.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { currentServer, setWinner, periodMs, elapsedBefore } = await import('../js/sports.js');

const MIN = 60 * 1000;
const tt = (a, b, extra = {}) => ({ sport: 'tt', score: [a, b], set: 1, bestOf: 5, firstServer: 0, ...extra });
const timed = (sport, period, minutes) => ({ sport, period, minutes });

test('table tennis: two serves each, one each from 10–10', () => {
  assert.deepEqual([[0, 0], [1, 0], [1, 1], [2, 1]].map(([a, b]) => currentServer(tt(a, b))), [0, 0, 1, 1]);
  assert.equal(currentServer(tt(10, 10)), 0);
  assert.equal(currentServer(tt(11, 10)), 1);
  assert.equal(currentServer(tt(11, 11)), 0);
  // The other player opens the second set.
  assert.equal(currentServer(tt(0, 0, { set: 2 })), 1);
});

test('sets need two clear points; the volleyball decider goes to 15', () => {
  assert.equal(setWinner(tt(11, 10)), -1);
  assert.equal(setWinner(tt(12, 10)), 0);
  const vb = (a, b, set) => ({ sport: 'vb', score: [a, b], set, bestOf: 5, server: 0 });
  assert.equal(setWinner(vb(15, 13, 4)), -1);
  assert.equal(setWinner(vb(15, 13, 5)), 0);
});

test('football extra time is 15 minutes and the clock counts on from 90', () => {
  assert.equal(periodMs(timed('fb', 2, 45)), 45 * MIN);
  assert.equal(periodMs(timed('fb', 3, 45)), 15 * MIN);
  assert.equal(elapsedBefore(timed('fb', 2, 45)), 45 * MIN);
  assert.equal(elapsedBefore(timed('fb', 3, 45)), 90 * MIN);
  assert.equal(elapsedBefore(timed('fb', 4, 45)), 105 * MIN);
  // Short youth halves: extra time is never longer than a half.
  assert.equal(periodMs(timed('fb', 3, 10)), 10 * MIN);
});

test('basketball overtime is 5 minutes', () => {
  assert.equal(periodMs(timed('bb', 4, 10)), 10 * MIN);
  assert.equal(periodMs(timed('bb', 5, 10)), 5 * MIN);
  assert.equal(elapsedBefore(timed('bb', 5, 10)), 40 * MIN);
});
