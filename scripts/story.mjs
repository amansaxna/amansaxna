import '../pixels.js';
import '../city.js';
import '../assets/poses.js';
import '../actors.js';
import '../game.js';
import { encodeGif, encodePng } from './gif.mjs';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Record the playable rules and art directly, at 10 frames per second.
const g = new Game(), frames = [], p = new Pixels();
let dodged = false, bossWait = 0, wonTime = 0;
for (let i = 0; i < 520; i++) {
  g.update(.1, i >= 5 && i < 12 ? .5 : 0);
  if (g.act === 1 && g.phase === 'ready') g.attack();
  if (g.act === 2) {
    if (g.phase === 'ready') g.attack();
    else if (g.phase === 'fight' && g.cue === 'strike') {
      // Demonstrate a jump dodge on the first charge.
      if (!dodged) {
        if (g.age >= .8 && !g.airborne) { g.jump(); dodged = true; }
      } else if (!g.cycleHit || (g.chain < 2 && g.elapsed >= .44)) g.attack();
    }
  }
  if (g.act === 3 && g.phase === 'ready') {
    bossWait += .1;
    if (bossWait >= .8) {
      const { bx, by } = g.positions();
      assert.ok(g.aim(bx, by));
    }
  }
  scene(p, g, { t: i / 10, day: wonTime >= 1, dateSeed: 5,
    weather: g.act === 1 ? 'rain' : g.act === 2 ? 'snow' : 'clear' });
  frames.push(p.data.slice());
  if (g.phase === 'won') {
    wonTime += .1;
    if (wonTime >= 2.5) break;
  }
  assert.notEqual(g.phase, 'dead', 'Recording must survive the duel');
}
assert.equal(g.phase, 'won', 'Recording must complete all three acts');
assert.ok(dodged, 'Recording must include the dodge');
const first = frames[0];
for (let i = 0; i <= 18; i++) {
  const radius = Math.abs(i - 9) * 30;
  const frame = i >= 9 ? first.slice() : frames.at(-1).slice();
  for (let y = 0; y < 320; y++) for (let x = 0; x < 960; x++)
    if (Math.abs(x / 2 - 240) + Math.abs(y / 2 - 80) * .65 > radius)
      frame[y * 960 + x] = 0x100e28;
  frames.push(frame);
}
frames.push(first.slice());
writeFileSync('assets/night-shift-gameplay.png', encodePng(first, 960, 320));
const film = encodeGif(frames, 960, 320);
writeFileSync('assets/night-shift-gameplay.gif', film);
console.log(frames.length, 'frames,', film.length, 'bytes');
