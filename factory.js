(() => {
  const STATIONS = [322, 344, 366, 388, 410, 432];
  // Keep the center of the room open for Aman.
  const MEETING = [
    { x: 239, y: 98 }, { x: 253, y: 98 }, { x: 287, y: 98 },
    { x: 239, y: 126 }, { x: 253, y: 126 }, { x: 287, y: 126 }
  ];
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => { n = clamp(n); return n * n * (3 - 2 * n); };
  const mod = (n, d) => ((n % d) + d) % d;

  globalThis.factoryAt = function factoryAt(t, state = {}) {
    const time = mod(Number.isFinite(t) ? t : 0, 56);
    const meeting = clamp(Number.isFinite(state.meeting) ? state.meeting : 0);
    const production = ['idle', 'build', 'fault', 'repair', 'ship'].includes(state.production)
      ? state.production : 'idle';
    const progress = clamp(Number.isFinite(state.progress) ? state.progress : 0);

    const agents = STATIONS.map((stationX, i) => {
      // A small offset makes the six bots arrive and leave in sequence.
      const travel = smooth(meeting * 1.24 - i * 0.035);
      const target = MEETING[i];
      const x = stationX + (target.x - stationX) * travel;
      const y = 117 + (target.y - 117) * travel + (i<3?-9:5)*Math.sin(Math.PI*travel);
      const dx = (travel > 0.02 ? 263 : stationX + 20) - x;
      const face = dx < 0 ? -1 : 1;
      const busy = meeting > 0.015 || production !== 'idle';
      return { x, y, role: i, busy, face };
    });

    const belt = mod(time * 40 / 7, 16);
    const packages = production === 'ship' ? [] : Array.from({ length: 5 }, (_, i) => {
      const x = 311 + mod(time * 132 / 14 + i * 26.4, 132);
      if(state.release){
        const bad=i===1&&state.release.issues>0||i===2&&state.release.vulnerabilities>0;
        return {x,bad};
      }
      let bad = production === 'fault' && i === 1;
      if (production === 'repair') bad = i === 1 && progress < .65;
      return { x, bad };
    });
    return { agents, packages, belt };
  };
})();
