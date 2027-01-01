import test from 'node:test';
import assert from 'node:assert/strict';
import '../game.js';

const make = () => new globalThis.Game({film:true});
const startAct2 = game => {
  for (let i = 0; i < 3; i += 1) { assert.equal(game.attack(), true); game.update(0.7); }
  assert.equal(game.phase, 'reward');
  game.update(2.7);
  assert.equal(game.act, 2);
};
const startStrike = game => {
  if (game.phase === 'ready') assert.equal(game.attack(), true);
  if (game.cue === 'wait') game.update(0.8 - game.age);
  assert.equal(game.cue, 'strike');
};
const successfulStrike = game => { startStrike(game); assert.equal(game.attack(), true); game.update(1.3); game.update(0.4); };

test('avatar attacks first and later punches win Act 1', () => {
  const g = make();
  assert.equal(g.phase, 'ready');
  assert.equal(g.attack(), true);
  assert.equal(g.hits, 1);
  assert.equal(g.enemy, 2);
  assert.equal(g.attack(), false); // short animation lock
  g.update(0.68); assert.equal(g.attack(), true); g.update(0.68);
  assert.equal(g.attack(), true);
  assert.equal(g.phase, 'reward');
  assert.equal(g.enemy, 0);
  assert.match(g.message, /Software Engineering Skill/);
  g.update(2.7);
  assert.equal(g.act, 2); assert.equal(g.hp, 3); assert.equal(g.enemy, 3);
});

test('movement advances and clamps both scene edges', () => {
  const g = make();
  g.update(10, 1); assert.equal(g.x, 270); assert.equal(g.moving, 1);
  g.update(10, -1); assert.equal(g.x, 40); assert.equal(g.moving, -1);
  g.update(1, 0); assert.equal(g.moving, 0);
});

test('Act 2 allows early feedback, then a valid opening and three-hit victory', () => {
  const g = make(); startAct2(g);
  assert.equal(g.attack(), true); assert.equal(g.cue, 'wait');
  assert.equal(g.attack(), false); assert.match(g.message, /Wait/);
  startStrike(g); assert.equal(g.attack(), true);
  assert.equal(g.enemy, 2); assert.equal(g.hp, 3);
  g.update(1.7); assert.equal(g.cue, 'wait');
  successfulStrike(g); successfulStrike(g);
  assert.equal(g.enemy, 0); assert.equal(g.phase, 'reward');
  g.update(2.7); assert.equal(g.act, 3); assert.equal(g.phase, 'ready');
});

test('one missed opening costs exactly one health and cannot double damage', () => {
  const g = make(); startAct2(g); g.attack();
  g.update(0.8); assert.equal(g.cue, 'strike');
  // Deliberately wait through the opening.
  assert.equal(g.hp, 3);
  g.update(1.3);
  assert.equal(g.hp, 2); assert.equal(g.cue, 'recover');
  g.update(0.4); assert.equal(g.cue, 'wait');
  g.update(1.3); assert.equal(g.hp, 2); // one damage per cycle only
});

test('three missed openings cause death and restart only Act 2 with sword intact', () => {
  const g = make(); startAct2(g); g.attack();
  for (let i = 0; i < 3; i += 1) { g.update(2.1); if (i < 2) g.update(0.4); }
  assert.equal(g.hp, 0); assert.equal(g.phase, 'dead');
  assert.equal(g.act, 2); assert.match(g.message, /Down at Act 2/);
  assert.equal(g.restart(), true);
  assert.equal(g.act, 2); assert.equal(g.phase, 'ready');
  assert.equal(g.hp, 3); assert.equal(g.enemy, 3); assert.equal(g.hits, 0);
  g.update(10); assert.equal(g.hp, 3); // no stale combat timers
});

test('pause freezes time, movement and timed combat', () => {
  const g = make(); startAct2(g); g.attack();
  g.update(0.5, 1); const before = {t:g.t, age:g.age, x:g.x, hp:g.hp};
  assert.equal(g.pause(), true); g.update(20, -1);
  assert.deepEqual({t:g.t, age:g.age, x:g.x, hp:g.hp}, before);
  assert.equal(g.pause(), false); g.update(0.3);
  assert.equal(g.cue, 'strike');
});

test('Act 3 requires one correctly aimed swarm and misses are harmless', () => {
  const g = make(); startAct2(g); successfulStrike(g); successfulStrike(g); successfulStrike(g);
  g.update(2.7); assert.equal(g.act, 3);
  assert.equal(g.aim(100, 90), false); assert.match(g.message, /Aim at the bug/);
  assert.equal(g.hp, 3); assert.equal(g.phase, 'ready');
  assert.equal(g.aim(355, 85), true); assert.equal(g.phase, 'swarm');
  assert.deepEqual(g.target, {x:355,y:85}); assert.equal(g.swarmLaunched, true);
  assert.equal(g.aim(355, 85), false); // one activation only
  g.update(1.6); assert.equal(g.phase, 'won'); assert.equal(g.action, 'dance');
  assert.match(g.message, /City restored/);
});

test('replay is explicit and resets stage, rewards and timers', () => {
  const g = make(); startAct2(g); successfulStrike(g); successfulStrike(g); successfulStrike(g);
  g.update(2.7); g.aim(355, 85); g.update(1.6);
  assert.equal(g.phase, 'won');
  g.update(60); assert.equal(g.phase, 'won'); // no automatic replay
  g.replay(); assert.equal(g.act, 1); assert.equal(g.phase, 'ready');
  assert.equal(g.hp, 3); assert.equal(g.enemy, 3); assert.equal(g.swarmLaunched, false);
});
