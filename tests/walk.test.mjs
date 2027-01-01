import test from 'node:test';
import assert from 'node:assert/strict';
import '../stops.js';
import '../walk.js';

const finishRoute = walker => { for (let i = 0; i < 100; i += 1) walker.update(0.1); };

test('go reaches every destination and calls onArrive once', () => {
  for (const [key, x] of Object.entries(globalThis.STOPS)) {
    const w = new globalThis.Walker(); let calls = 0;
    w.onArrive = arrived => { assert.equal(arrived, key); calls += 1; };
    assert.equal(w.go(key), true);
    finishRoute(w);
    assert.equal(w.x, x); assert.equal(w.action, key); assert.equal(w.progress, 1);
    assert.equal(calls, 1);
  }
});

test('movement clamps scene edges and held direction cancels a route', () => {
  const w = new globalThis.Walker(200);
  assert.equal(w.go('ship'), true);
  w.update(0.2, -1);
  assert.equal(w._target, null); assert.equal(w.face, -1); assert.equal(w.action, 'walk');
  w.update(20, -1); assert.equal(w.x, 18);
  w.update(20, 1); assert.equal(w.x, 463);
});

test('jump rises and lands while rejecting a second jump in flight', () => {
  const w = new globalThis.Walker();
  assert.equal(w.jump(), true); w.update(0.21);
  assert.ok(w.jumpHeight > 0); assert.equal(w.jump(), false);
  w.update(0.63); assert.equal(w.jumpHeight, 0);
  assert.equal(w.jump(), true);
});

test('interact routes to the nearest destination and invalid keys are ignored', () => {
  const w = new globalThis.Walker(130);
  assert.equal(w.interact(), true); assert.equal(w._target, 'coffee');
  finishRoute(w); assert.equal(w.action, 'coffee');
  assert.equal(w.go('unknown'), false);
});
