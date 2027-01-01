// Combines the illustrated story clock with an optional explicit Sky snapshot.
(function (root) {
  'use strict';

  const pad = n => String(n).padStart(2, '0');
  const validDate = d => d instanceof Date && Number.isFinite(d.getTime());
  const dateStamp = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const seedFrom = stamp => Number(String(stamp).slice(0, 10).replaceAll('-', '')) || 0;

  function climate(sky, date, state, mode, weather) {
    const now = validDate(date) ? date : new Date(0);
    const selectedMode = ['story', 'local', 'day', 'night'].includes(mode) ? mode : 'story';
    const selectedWeather = typeof weather === 'string' ? weather : 'story';
    const storyHour = Number.isFinite(state && state.hour) ? ((state.hour % 24) + 24) % 24 : 12;
    const localHour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600 + now.getMilliseconds() / 3600000;
    const hour = selectedMode === 'day' ? 12 : selectedMode === 'night' ? 0 : selectedMode === 'story' ? storyHour : localHour;
    const storyDay = storyHour >= 6 && storyHour < 19;
    let result = {
      day: selectedMode === 'day' || (selectedMode === 'local' ? localHour >= 6 && localHour < 18 : selectedMode === 'story' ? storyDay : false),
      dateSeed: seedFrom(dateStamp(now)),
      weather: selectedWeather === 'story' ? (selectedMode === 'story' && storyHour >= 6 && storyHour < 19 ? 'rain' : 'clear') : selectedWeather,
      label: '',
      hour
    };

    // A city object is an explicit user snapshot and takes precedence over the selected mode.
    if (sky && sky.city && typeof sky.city === 'object') {
      const c = sky.city;
      const stamp = typeof c.time === 'string' ? c.time : dateStamp(now) + 'T00:00';
      if (typeof c.day === 'boolean') result.day = c.day;
      if (typeof c.weather === 'string') result.weather = c.weather;
      result.dateSeed = seedFrom(stamp);
      const match = stamp.match(/T(\d\d):(\d\d)/);
      if (match) result.hour = Number(match[1]) + Number(match[2]) / 60;
      result.label = `${c.label || 'City snapshot'} · ${result.weather} · snapshot as of ${stamp.replace('T', ' ')}${c.zone ? ' ' + c.zone : ''}`;
      if (sky.note) result.label = `${sky.note} ${result.label}`;
      return result;
    }

    // Calling Sky.state also preserves its status note after a failed lookup.
    if (sky && typeof sky.state === 'function') {
      try {
        const base = sky.state(now, state && state.act, selectedMode, selectedWeather);
        if (base && typeof base.label === 'string' && sky.note) result.label = `${sky.note} `;
      } catch {
        // The local result above is a complete deterministic fallback.
        if (typeof sky.note === 'string') result.label = sky.note;
      }
    }
    result.label += selectedMode === 'story'
      ? `Story clock ${pad(Math.floor(hour))}:${pad(Math.floor(hour%1*60))} · ${result.day ? 'day' : 'night'} sky · illustrated ${result.weather}`
      : `${selectedMode==='local'?'Device clock':'Preview'} ${dateStamp(now)} ${pad(Math.floor(hour))}:${pad(Math.floor((hour % 1) * 60))} · ${selectedMode} sky · illustrated ${result.weather}`;
    return result;
  }

  root.climate = climate;
})(globalThis);
