(function (root) {
  const fallback = { sleep: 34, read: 87, coffee: 124, board: 166, work: 210, meeting: 263, review: 334, fix: 375, ship: 418, arcade: 458 };
  const beats = [
    [0, 1.5, 'sleep', 0], [1.5, 4, 'coffee', .8], [4, 6.5, 'read', .48],
    [6.5, 10.5, 'board', .7], [10.5, 20.2, 'meeting', 1.3], [20.2, 23.2, 'work', .6], [23.2, 24.8, 'coffee', .78],
    [24.8, 27.2, 'read', .4], [27.2, 31.4, 'review', 2.2], [31.4, 34, 'fix', .8],
    [34, 37, 'work', .8], [37, 39.5, 'review', 1], [39.5, 41.5, 'ship', 1],
    [41.5, 44.5, 'read', 2.2], [44.5, 56, 'sleep', 2.2]
  ];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const point = (key) => (root.STOPS && Number.isFinite(root.STOPS[key])) ? root.STOPS[key] : fallback[key];

  function dayAt(t) {
    if (!Number.isFinite(t)) t = 0;
    const time = ((t % 56) + 56) % 56;
    let i = beats.findIndex((b) => time < b[1]);
    if (i < 0) i = beats.length - 1;
    const [start, end, key] = beats[i];
    const prevKey = beats[(i + beats.length - 1) % beats.length][2];
    const span = end - start;
    const beatProgress = (time - start) / span;
    const travel = Math.min(span, beats[i][3]);
    const travelFraction = travel / span;
    const moving = i > 0 && beatProgress < travelFraction && point(prevKey) !== point(key);
    const moveProgress = moving ? beatProgress / travelFraction : 1;
    const x = moving
      ? point(prevKey) + (point(key) - point(prevKey)) * smooth(moveProgress)
      : point(key);
    const face = i > 0 && point(key) !== point(prevKey) ? (point(key) > point(prevKey) ? 1 : -1) : 1;
    const action = moving ? 'walk' : key;
    const progress = moving ? moveProgress : clamp((beatProgress - travelFraction) / (1 - travelFraction || 1), 0, 1);
    const meeting = smooth((time-10.5)/1.8)*(1-smooth((time-18.6)/1.6));

    let production = 'build';
    if (key === 'meeting') production = 'idle';
    if (time >= 27.2 && time < 32.2) production = 'fault';
    if (time >= 32.2 && time < 34) production = 'repair';
    if (time >= 40.5 && time < 41.5) production = 'ship';

    // Clock checkpoints keep dusk aligned with the shipping beat and close the loop overnight.
    const clock = [[0, 5.5], [8.8, 9], [15.2, 12], [20.2, 14], [27.2, 17], [39.5, 19], [44.5, 21], [51, 24], [56, 29.5]];
    let c = 0;
    while (c < clock.length - 1 && time > clock[c + 1][0]) c++;
    const [ta, ha] = clock[c], [tb, hb] = clock[c + 1];
    const hour = ((ha + (hb - ha) * (time - ta) / (tb - ta)) % 24 + 24) % 24;
    const lightPoints = [[0, 1], [4, .5], [8.8, .18], [20.2, .08], [27.2, .12], [39.5, .2], [41.5, .2], [44.5, 1], [56, 1]];
    let l = 0;
    while (l < lightPoints.length - 1 && time > lightPoints[l + 1][0]) l++;
    const [la, va] = lightPoints[l], [lb, vb] = lightPoints[l + 1];
    const lights = va + (vb - va) * smooth((time - la) / (lb - la));
    const stage=time<.8||time>=40.5?'released':time<10.5?'plan':time<20.2?'design':
      time<27.2?'build':time<32.2?'fault':time<34?'repair':time<38?'retest':'ready';
    const release=releaseState(stage,stage==='build'?(time-20.2)/7:stage==='repair'?(time-32.2)/1.8:0);
    const talk=meetingLine(time-12.3);
    return { release,talk,waking:time>=.8&&time<1.5, x, action, face, progress, hour, meeting, production, lights };
  }

  // Each finding reopens one item until the agents patch and recheck it.
  root.releaseState=(stage,progress=0)=>{
    const returned=stage==='fault'||stage==='repair';
    const done=stage==='plan'||stage==='design'?0:stage==='build'?Math.min(6,Math.floor(progress*7)):
      returned?4:6;
    const issues=returned&&(stage==='fault'||progress<.48)?1:0;
    const vulnerabilities=returned&&(stage==='fault'||progress<.94)?1:0;
    return {stage,done,issues,vulnerabilities,progress};
  };
  root.meetingLine=seconds=>[
    ['Aman','Can we keep every block lit?'],
    ['Architect','Give each district a controller.'],
    ['Tester','What if one fails?'],
    ['Architect','A neighbor can take over.']
  ][Math.min(3,Math.floor(Math.max(0,seconds)/1.6))];
  root.dayAt = dayAt;
})(globalThis);
