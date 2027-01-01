import test from 'node:test';
import assert from 'node:assert/strict';
import '../factory.js';

const near = (a, b, epsilon = 1e-8) => assert.ok(Math.abs(a - b) < epsilon, `${a} != ${b}`);

test('six agents use their stations and gather around an open center', () => {
  const home = factoryAt(7, { meeting: 0, production: 'idle' });
  assert.equal(home.agents.length, 6);
  home.agents.forEach((agent, i) => {
    assert.deepEqual(agent, { x: [322, 344, 366, 388, 410, 432][i], y: 117, role: i, busy: false, face: 1 });
  });
  const gathered = factoryAt(12, { meeting: 1, production: 'idle' });
  assert.deepEqual(gathered.agents.map(a => [a.x, a.y]), [
    [239, 98], [253, 98], [287, 98], [239, 126], [253, 126], [287, 126]
  ]);
  assert.ok(gathered.agents.every(a => a.busy && (a.face === -1 || a.face === 1)));
  assert.equal(gathered.agents.some(a => a.x === 263), false);
});

test('meeting movement is interpolated and agents return to their stations', () => {
  const halfway = factoryAt(10, { meeting: 0.5, production: 'build' });
  assert.ok(halfway.agents.some(a => a.x > 239 && a.x < 322));
  assert.ok(halfway.agents.every(a => a.busy));
  const returned = factoryAt(15, { meeting: 0, production: 'build' });
  returned.agents.forEach((a, i) => {
    near(a.x, [322, 344, 366, 388, 410, 432][i]);
    near(a.y, 117);
  });
});

test('production marks faults, clears them during repair, and delivers shipped packages', () => {
  assert.ok(factoryAt(20, { production: 'build' }).packages.every(p => !p.bad));
  assert.equal(factoryAt(20, { production: 'fault' }).packages.filter(p => p.bad).length, 1);
  assert.ok(factoryAt(20, { production: 'repair', progress: 1 }).packages.every(p => !p.bad));
  assert.deepEqual(factoryAt(20, { production: 'ship' }).packages, []);
});

test('belt stays active overnight and output wraps cleanly at 56 seconds', () => {
  const a = factoryAt(0, { production: 'idle' });
  const b = factoryAt(0.25, { production: 'idle' });
  assert.equal(a.packages.length, 5);
  assert.notDeepEqual(a.packages, b.packages);
  assert.ok(a.belt >= 0 && a.belt < 16);
  assert.deepEqual(factoryAt(56, { production: 'idle' }), a);
  assert.deepEqual(factoryAt(-1, { production: 'idle' }), factoryAt(55, { production: 'idle' }));
});
