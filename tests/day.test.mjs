import test from 'node:test';
import assert from 'node:assert/strict';
import '../day.js';

const state = (t) => globalThis.dayAt(t);

test('day beats occur in the requested order with a sustained meeting', () => {
  const moments = [1, 2.6, 5, 7.3, 12, 16, 21, 24, 26, 30, 32.8, 35, 38, 40.8, 44, 50];
  const actions = moments.map((t) => state(t).action);
  assert.deepEqual(actions, ['sleep', 'coffee', 'read', 'board', 'meeting', 'meeting', 'work', 'coffee', 'read', 'review', 'fix', 'work', 'review', 'ship', 'read', 'sleep']);
  assert.equal(state(18).meeting, 1);
  assert.ok(state(19.8).meeting < 0.5);
  assert.equal(state(39).lights < 0.3, true);
  assert.equal(state(45).lights, 1);
});

test('all fields are bounded and positions stay continuous at beat boundaries', () => {
  for (let t = 0; t < 56; t += 0.05) {
    const s = state(t);
    assert.ok(Number.isFinite(s.x));
    assert.ok(s.progress >= 0 && s.progress <= 1);
    assert.ok(s.hour >= 0 && s.hour < 24);
    assert.ok(s.meeting >= 0 && s.meeting <= 1);
    assert.ok(s.lights >= 0 && s.lights <= 1);
    assert.ok([-1, 1].includes(s.face));
    assert.ok(['idle', 'build', 'fault', 'repair', 'ship'].includes(s.production));
    assert.ok(Math.abs(state(t + 0.001).x - s.x) < 1);
  }
  assert.equal(state(0).x, state(56).x);
  assert.equal(state(0).hour, state(56).hour);
  assert.equal(state(0).lights, state(56).lights);
  assert.equal(state(0).action, 'sleep');
  assert.equal(state(55).production, 'build');
});

test('travel is interpolated and stop overrides are honored', () => {
  globalThis.STOPS = { sleep: 40, coffee: 100, read: 150, board: 170, work: 220, meeting: 270, review: 340, fix: 380, ship: 420, arcade: 460 };
  const start = state(1.5), middle = state(1.65), end = state(2.4);
  assert.equal(start.x, 40);
  assert.equal(start.action, 'walk');
  assert.ok(middle.x > 40 && middle.x < 100);
  assert.equal(end.x, 100);
  delete globalThis.STOPS;
});

test('design precedes production, both findings reopen work and rechecks precede release',()=>{
  const report=t=>state(t).release;
  assert.equal(state(9).action,'board');
  assert.deepEqual([9,14,23,30,33,35,39,41].map(t=>report(t).stage),
    ['plan','design','build','fault','repair','retest','ready','released']);
  assert.deepEqual([12.4,14,15.6,17.3].map(t=>state(t).talk[0]),['Aman','Architect','Tester','Architect']);
  assert.equal(report(27).done,6);
  assert.equal(report(30).done,4);
  assert.equal(report(30).issues,1);
  assert.equal(report(30).vulnerabilities,1);
  assert.equal(report(33.3).issues,0);
  assert.equal(report(33.3).vulnerabilities,1);
  assert.equal(report(35).vulnerabilities,0);
  assert.equal(report(41).done,6);
});
