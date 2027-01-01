import test from 'node:test';
import assert from 'node:assert/strict';
import '../weather.js';
import '../climate.js';

test('story follows fractional day clock and rain clears at dusk', () => {
  const sky = new globalThis.Sky();
  const date = new Date('2025-04-03T10:20:00');
  const dawn = globalThis.climate(sky, date, { hour: 6.25 }, 'story', 'story');
  const dusk = globalThis.climate(sky, date, { hour: 19.5 }, 'story', 'story');
  assert.equal(dawn.hour, 6.25);
  assert.equal(dawn.day, true);
  assert.equal(dawn.weather, 'rain');
  assert.equal(dusk.day, false);
  assert.equal(dusk.weather, 'clear');
  assert.equal(dawn.dateSeed, 20250403);
});

test('local clock and explicit day/night modes set their own hours', () => {
  const sky = new globalThis.Sky();
  const date = new Date('2025-04-03T21:30:00');
  const local = globalThis.climate(sky, date, {}, 'local', 'cloud');
  const day = globalThis.climate(sky, date, {}, 'day', 'story');
  const night = globalThis.climate(sky, date, {}, 'night', 'story');
  assert.equal(local.hour, 21.5);
  assert.equal(local.day, false);
  assert.equal(day.hour, 12);
  assert.equal(day.day, true);
  assert.equal(day.weather, 'clear');
  assert.equal(night.hour, 0);
  assert.equal(night.day, false);
  assert.equal(night.weather, 'clear');
});

test('city snapshot overrides mode, weather and date', () => {
  const sky = new globalThis.Sky();
  sky.city = { label: 'Osaka, Japan', time: '2024-12-31T06:45', zone: 'Asia/Tokyo', day: true, weather: 'snow' };
  const env = globalThis.climate(sky, new Date('2025-04-03T21:30:00'), { hour: 2 }, 'night', 'storm');
  assert.equal(env.day, true);
  assert.equal(env.hour, 6.75);
  assert.equal(env.weather, 'snow');
  assert.equal(env.dateSeed, 20241231);
  assert.match(env.label, /Osaka, Japan/);
});

test('invalid date and failed Sky state produce deterministic fallback', () => {
  const brokenSky = { note: 'Weather unavailable.', state() { throw Error('offline'); } };
  const env = globalThis.climate(brokenSky, new Date(NaN), { hour: 8.5 }, 'story', 'story');
  assert.equal(env.hour, 8.5);
  assert.equal(env.dateSeed, 19700101);
  assert.equal(env.weather, 'rain');
  assert.match(env.label, /Weather unavailable/);
});
