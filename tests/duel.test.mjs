import test from 'node:test';
import assert from 'node:assert/strict';
import '../game.js';
import '../pixels.js';
import '../assets/poses.js';
import '../city.js';
import '../actors.js';

function duel() {
  const g=new Game({film:true});
  for(let i=0;i<3;i++){g.attack();g.update(.7);}
  g.update(2.1);
  return g;
}
function boss(){
  const g=duel();
  g.attack();
  for(let i=0;i<3;i++){
    g.update(.8);g.attack();g.update(1.7);
  }
  g.update(1.1);
  return g;
}
function bars(g){
  const p=new Pixels();
  scene(p,g,{t:g.t,low:g.low,weather:'clear',dateSeed:1});
  const row=p.data.slice(24*960,25*960);
  return [row.filter(c=>c===0x23bfaf).length,row.filter(c=>c===0xed4872).length];
}
test('fractional movement keeps Aman visible through the swarm and dance',()=>{
  const g=boss();
  g.update(.037,1);
  assert.equal(g.act,3);
  assert.ok(!Number.isInteger(g.x));
  const ink=new Set(poses.flat().filter(c=>c>=0));
  function check(){
    const p=new Pixels();
    const {x,lift}=scene(p,g,{t:g.t,low:g.low,weather:'clear',dateSeed:1});
    let pixels=0;
    for(let y=2*(80-lift);y<2*(139-lift);y++){
      for(let i=-20;i<=20;i++)if(ink.has(p.data[y*960+Math.round(x*2)+i]))pixels++;
    }
    assert.ok(pixels>900,g.phase+' has only '+pixels+' avatar pixels');
    assert.equal(x,Math.round(g.x));
  }
  check();
  g.update(.034,-1);g.update(.02);check();
  g.low=true;check();g.low=false;
  g.jump();g.update(.3);check();
  g.attack();g.update(.7);check();
  g.update(1);assert.equal(g.phase,'won');check();
});
test('each enemy moves visibly on both axes and freezes during pause or reduced motion',()=>{
  for(const g of [new Game({film:true}),duel(),boss()]){
    const samples=Array.from({length:40},()=>{g.update(.1);return g.positions();});
    const spread=values=>Math.max(...values)-Math.min(...values);
    assert.ok(spread(samples.map(p=>p.bx))>=40);
    assert.ok(spread(samples.map(p=>p.by))>=4);
    g.pause();const frozen=g.positions();g.update(1);assert.deepEqual(g.positions(),frozen);
    g.pause();g.low=true;const still=g.positions();g.update(.9);assert.deepEqual(g.positions(),still);
  }
});
test('both bars track damage, reset on retry and empty on a finishing hit',()=>{
  const g=new Game({film:true});
  const [full,opponent]=bars(g);assert.ok(full>130&&opponent>130);
  g.attack();assert.ok(bars(g)[1]<opponent);
  g.update(.7);g.attack();g.update(.7);g.attack();assert.equal(bars(g)[1],0);
  const d=duel();d.attack();d.update(.8);d.attack();d.update(1.7);
  assert.ok(bars(d)[1]<opponent);
  d.update(7.2);assert.equal(bars(d)[0],0);
  d.restart();assert.deepEqual(bars(d),[full,opponent]);
  const b=boss();assert.ok(bars(b)[1]>130);b.attack();b.update(1.55);
  assert.equal(b.enemy,0);assert.equal(bars(b)[1],0);
});
test('attack closes the gap, makes contact, knocks the shell back and returns to guard',()=>{
  for(const g of [new Game({film:true}),duel()]){
    if(g.act===2){g.attack();g.update(.8);}
    const start=g.positions();
    g.attack();g.update(.3);const impact=g.positions();
    assert.ok(impact.x>start.x);
    assert.equal(impact.bx-impact.x,g.act===1?40:62);
    g.update(.12);assert.ok(g.positions().hit>.9);
    g.update(.3);assert.equal(g.positions().x,start.x);
  }
});
test('a last moment sword stroke intercepts the charge without snapping to patrol',()=>{
  const g=duel();g.attack();g.update(2.09);
  const close=g.positions();assert.ok(close.charge>.99);
  assert.ok(g.attack());assert.equal(g.positions().bx,close.bx);
  g.update(.35);assert.equal(g.hp,3);assert.equal(g.enemy,2);
});
test('moving giant accepts its leading edge and stays locked to the exact click',()=>{
  const g=boss();g.update(1);
  const {bx,by}=g.positions();
  assert.ok(bx>370);assert.ok(!g.aim(bx-75,by));
  assert.ok(g.aim(bx+48,by));assert.deepEqual(g.target,{x:bx+48,y:by});
  g.update(1.1);assert.equal(g.positions().bx,bx);assert.equal(g.positions().by,by);
  g.update(.6);assert.equal(g.phase,'won');
});
