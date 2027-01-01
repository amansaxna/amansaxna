import '../pixels.js';
import '../assets/poses.js';
import '../city.js';
import '../stops.js';
import '../day.js';
import '../factory.js';
import '../weather.js';
import '../climate.js';
import '../loft.js';
import { encodeGif, encodePng } from './gif.mjs';
import { writeFileSync } from 'node:fs';

const FPS = 10;
const SECONDS = 56;
const WIDTH = 960;
const HEIGHT = 320;
const date = new Date(2025,5,21,12);
const sky = new Sky();
const p = new Pixels();
const frames = [];

for (let i = 0; i < FPS * SECONDS; i++) {
  const t = i / FPS;
  const state = dayAt(t);
  const env = climate(sky, date, state, 'story', 'story');
  drawLoft(p, t, state, env);
  frames.push(p.data.slice());
}

writeFileSync('assets/workday.png', encodePng(frames[0], WIDTH, HEIGHT));
writeFileSync('assets/workday.gif', encodeGif(frames, WIDTH, HEIGHT, 10));
console.log(`Wrote ${frames.length} frames (${SECONDS}s) to assets/workday.gif`);
