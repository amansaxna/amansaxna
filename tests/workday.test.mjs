import test from 'node:test';
import assert from 'node:assert/strict';
import '../stops.js';
import '../day.js';
import '../factory.js';
import '../walk.js';

const { STOPS, dayAt, factoryAt, Walker } = globalThis;

test('shared stops and day state expose the contracts used by the factory and walker', () => {
  assert.deepEqual(Object.keys(STOPS), [
    'sleep', 'read', 'coffee', 'board', 'work', 'meeting', 'review', 'fix', 'ship', 'arcade'
  ]);
  for (let t = 0; t < 56; t += 0.2) {
    const state = dayAt(t);
    assert.ok(Number.isFinite(state.x));
    assert.ok(['walk', ...Object.keys(STOPS)].includes(state.action));
    assert.ok([-1, 1].includes(state.face));
    assert.ok(state.progress >= 0 && state.progress <= 1);
    assert.ok(state.hour >= 0 && state.hour < 24);
    assert.ok(state.meeting >= 0 && state.meeting <= 1);
    assert.ok(['idle', 'build', 'fault', 'repair', 'ship'].includes(state.production));
    assert.ok(state.lights >= 0 && state.lights <= 1);
    const shop = factoryAt(t, state);
    assert.equal(shop.agents.length, 6);
    assert.ok(shop.agents.every((a, i) => a.role === i && [-1, 1].includes(a.face)));
    assert.ok(shop.packages.every(p => p.x >= 311 && p.x < 443 && typeof p.bad === 'boolean'));
    assert.ok(shop.belt >= 0 && shop.belt < 16);
  }
});

test('day state and factory motion remain continuous at beat and cycle boundaries', () => {
  const boundaries = [0, 1.5, 4, 6.5, 8.8, 12.2, 15.2, 20.2, 23.2, 24.8, 27.2, 31.4, 34, 37, 39.5, 41.5, 44.5, 56];
  for (const t of boundaries) {
    const before = dayAt(t - 0.001), after = dayAt(t + 0.001);
    assert.ok(Math.abs(before.x - after.x) < 1, `day position jumps at ${t}`);
    const a = factoryAt(t - 0.001, before), b = factoryAt(t + 0.001, after);
    for (let i = 0; i < a.agents.length; i++) {
      assert.ok(Math.abs(a.agents[i].x - b.agents[i].x) < 1, `agent ${i} jumps at ${t}`);
      assert.ok(Math.abs(a.agents[i].y - b.agents[i].y) < 1, `agent ${i} jumps at ${t}`);
    }
  }
  for (const key of ['x', 'hour', 'lights']) assert.equal(dayAt(0)[key], dayAt(56)[key]);
});

test('factory keeps producing overnight and clears packages when shipping', () => {
  for (const t of [44.5, 48, 51, 55.9]) {
    const state = dayAt(t);
    assert.equal(state.production, 'build');
    const factory = factoryAt(t, state);
    assert.equal(factory.packages.length, 5);
    assert.ok(factory.agents.every(a => a.busy));
  }
  assert.deepEqual(factoryAt(41, dayAt(41)).packages, []);
});

test('walker can route to every shared destination and held movement cancels routing', () => {
  for (const [key, x] of Object.entries(STOPS)) {
    const walker = new Walker();
    let arrivals = 0;
    walker.onArrive = arrived => { assert.equal(arrived, key); arrivals++; };
    assert.equal(walker.go(key), true);
    for (let i = 0; i < 60; i++) walker.update(0.1);
    assert.equal(walker.x, x);
    assert.equal(walker.action, key);
    assert.equal(arrivals, 1);
  }
  const walker = new Walker(200);
  assert.equal(walker.go('ship'), true);
  walker.update(0.25, -1);
  assert.equal(walker._target, null);
  assert.equal(walker.face, -1);
  assert.ok(walker.x < 200);
  assert.equal(walker.go('missing'), false);
});
