import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile,access } from 'node:fs/promises';
import '../game.js';
import '../pixels.js';
import '../assets/poses.js';
import '../city.js';
import '../actors.js';
import '../weather.js';

const env={weather:'rain',dateSeed:20261231,day:false,t:0};
function frame(g,overrides={}){
  const p=new Pixels();
  scene(p,g,{...env,...overrides});
  return p.data;
}
function differences(a,b){
  let n=0;
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;
  return n;
}
test('both directions change the rendered character position, pause freezes combat and cues',()=>{
  const g=new Game({film:true}), a=frame(g);
  g.update(.4,1);assert.ok(differences(a,frame(g))>500);
  g.update(.4,-1);assert.equal(g.x,105);
  g.update(0);assert.equal(g.moving,0);
  g.pause();g.update(1,1);g.pause();assert.equal(g.message,'Click Aman to fight');
});
test('date and hour change the skyline without picking a location',()=>{
  const sky=new Sky(),g=new Game({film:true});
  const evening=sky.state(new Date(2026,9,4,22),1);
  const next=sky.state(new Date(2026,9,5,0),1);
  const noon=sky.state(new Date(2026,9,5,12),1);
  assert.ok(!evening.day&&!next.day&&noon.day);
  assert.ok(differences(frame(g,evening),frame(g,next))>100);
  assert.ok(differences(frame(g,next),frame(g,noon))>2000);
});
test('rain and snow move independently, low motion freezes the illustrated skyline',()=>{
  const g=new Game({film:true});
  for(const weather of ['rain','snow']){
    assert.ok(differences(frame(g,{weather}),frame(g,{weather,t:.7}))>200);
    assert.deepEqual(frame(g,{weather,low:true}),frame(g,{weather,low:true,t:10}));
  }
});
test('explicit city overrides device date and daylight, clear and failures restore presets',async()=>{
  const sky=new Sky(),d=new Date(2026,1,5,12);
  const replies=[{results:[{name:'Reykjavík',latitude:64,longitude:-22}]},
    {current:{weather_code:71,is_day:0,time:'2026-02-04T22:45'},timezone:'Atlantic/Reykjavik'}];
  const urls=[];
  await sky.request('Reykjavík',async url=>{urls.push(url);return {ok:true,json:async()=>replies.shift()};});
  const v=sky.state(d,1);
  assert.equal(urls.length,2);assert.equal(v.day,false);assert.equal(v.dateSeed,20260204);assert.equal(v.weather,'snow');
  assert.match(v.label,/22:45 Atlantic/);
  sky.clear();assert.equal(sky.state(d,1).day,true);
  await sky.request('Demo',async()=>{throw Error()});assert.match(sky.state(d,1).label,/unavailable/);
  assert.deepEqual([0,3,63,85,95].map(Sky.map),['clear','cloud','rain','snow','storm']);
});
test('clearing a request discards its late response',async()=>{
  const sky=new Sky();
  const req=sky.request('Demo',async()=>({ok:true,json:async()=>({results:[]})}));
  sky.clear();await req;assert.equal(sky.city,null);assert.equal(sky.note,'');
});
test('avatar alone wins with assist, including a late strike and one missed opening',()=>{
  const g=new Game({film:true});g.assist=true;
  for(let i=0;i<3;i++){g.attack();g.update(.7);}
  g.update(3);g.attack();g.update(5.2);assert.equal(g.hp,2);
  for(let i=0;i<3;i++){
    g.update(4.79);assert.equal(g.cue,'strike');assert.ok(g.attack());assert.ok(!g.attack());
    g.update(.41);
  }
  g.update(3);assert.equal(g.act,3);
  const {bx,by}=g.positions();
  assert.ok(g.attack());assert.deepEqual(g.target,{x:bx,y:by});
  assert.equal(g.attack(),false);g.update(2);assert.equal(g.phase,'won');assert.equal(g.hp,2);
  assert.ok(differences(frame(g,{t:.14}),frame(g,{t:.5}))>100);
});
test('README and playable page use local, resolvable media',async()=>{
  for(const file of ['README.md','index.html','watch.html','preview.html']){
    const text=await readFile(file,'utf8');
    for(const [,path] of text.matchAll(/(?:src|srcset)="([^"]+)"/g))await access(path);
    if(file==='README.md'){assert.doesNotMatch(text,/<script/i);assert.match(text,/workday\.gif/);assert.match(text,/https:\/\/amansaxna.github.io\/amansaxna\/preview.html/);await access('assets/workday.png');}
  }
});
