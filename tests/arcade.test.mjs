import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import '../game.js';
import '../pixels.js';
import '../city.js';
import '../assets/poses.js';
import '../actors.js';
import '../weather.js';

function duel(){
  const g=new Game();
  for(let i=0;i<9;i++){assert.ok(g.attack());g.update(.5);}
  assert.equal(g.phase,'reward');assert.equal(g.combo,9);
  g.update(2.3);assert.equal(g.act,2);assert.equal(g.enemy,24);
  assert.ok(g.attack());
  return g;
}

test('the interactive game rewards fresh clicks instead of key repeat or duplicate events',()=>{
  const g=new Game();assert.equal(g.enemy,12);
  for(const hp of [11,10,8]){
    assert.ok(g.attack());assert.equal(g.enemy,hp);
    assert.equal(g.attack(),false);g.update(.49);
  }
  g.update(1);g.attack();assert.equal(g.combo,1);
  assert.equal(g.enemy,7);
  const slow=new Game();
  for(let i=0;i<12;i++){assert.ok(slow.attack());slow.update(1.6);}
  assert.equal(slow.phase,'reward');assert.equal(slow.hits,12);
});

test('double slash halves the openings to win and the moving boss still takes one swarm',()=>{
  for(const [count,openings] of [[2,9],[1,18]]){
    const g=duel();
    for(let i=0;i<openings;i++){
      g.update(.8);assert.equal(g.cue,'strike');assert.ok(g.attack());
      g.update(.43);assert.equal(g.attack(),false);
      g.update(.02);if(count===2)assert.ok(g.attack());
      g.update(.5);if(count===2)assert.equal(g.attack(),false);g.update(.75);
    }
    assert.equal(g.enemy,0);assert.equal(g.phase,'reward');
    g.update(2.8);assert.equal(g.act,3);assert.equal(g.hp,3);
    assert.equal(g.shield,false);assert.equal(g.combo,0);
    assert.equal(g.aim(0,0),false);assert.ok(g.attack());assert.equal(g.attack(),false);
    g.update(1.6);assert.equal(g.phase,'won');assert.equal(g.action,'dance');
    assert.equal(g.jump(),false);g.replay();assert.equal(g.enemy,12);
  }
});

test('jump moves the real sprite and shadow, freezes on pause, lands once and respects motion preference',()=>{
  const g=new Game(),p=new Pixels();
  const render=(low=false)=>scene(p,g,{t:0,low,weather:'clear',dateSeed:1});
  render();
  let matched=0;
  for(const [i,c] of poses[0].entries()){
    if(c>=0&&p.data[(170+Math.floor(i/72))*960+246-i%72]===c)matched++;
  }
  assert.ok(matched>1800,'standing pose uses extracted source pixels');
  assert.ok(g.jump());g.update(.42,1);assert.equal(g.height,39);
  assert.equal(render().lift,39);assert.equal(render(true).lift,0);
  assert.ok(g.x>105);assert.equal(g.jump(),false);
  g.pause();g.update(2);assert.equal(g.height,39);g.pause();
  assert.ok(g.attack());g.update(.22);assert.equal(render().lift,0);
  g.update(.21);assert.equal(g.airborne,false);assert.equal(g.height,0);
});

test('a jump dodges one charge, shields absorb one, undefended misses kill, retry resets only the duel',()=>{
  const g=duel();
  g.update(.8);g.attack();g.update(.5);g.attack();g.update(2);g.attack();
  assert.equal(g.enemy,20);assert.ok(g.shield);g.update(1.7);
  g.update(1.75);g.jump();g.update(.35);
  assert.equal(g.action,'dodge');assert.ok(g.shield);assert.equal(g.hp,3);
  g.update(2.5);assert.equal(g.action,'block');assert.equal(g.shield,false);assert.equal(g.hp,3);
  g.update(.4);g.jump();g.update(2.1);assert.equal(g.hp,2);assert.equal(g.combo,0);
  g.update(5);assert.equal(g.phase,'dead');assert.equal(g.jump(),false);
  assert.ok(g.restart());assert.equal(g.phase,'ready');assert.equal(g.act,2);
  assert.equal(g.hp,3);assert.equal(g.enemy,24);assert.equal(g.combo,0);
  assert.equal(g.jumpTime,0);assert.equal(g.shield,false);g.update(12);assert.equal(g.hp,3);
});

test('local page maps S, Space, avatar, buttons and held movement without hijacking city input',()=>{
  const nodes={},listeners={};
  for(const [,id] of readFileSync('preview.html','utf8').matchAll(/id="(\w+)"/g)){
    nodes[id]={id,style:{},setAttribute(){},focus(){},setPointerCapture(){},
      matches(){return id==='city';},closest(){return this;},click(){this.onclick();}};
  }
  const canvas={width:960,height:320,getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}),
    getBoundingClientRect:()=>({left:0,top:0,width:960,height:320})};
  let g,draw,now=0;
  const document={getElementById:id=>nodes[id],querySelector:()=>canvas,
    addEventListener:(name,cb)=>{listeners[name]=cb;}};
  runInNewContext(readFileSync('play.js','utf8'),{
    Game:class extends Game { constructor(){super();g=this;} },Sky,Pixels,scene,document,
    window:document,performance:{now:()=>0},requestAnimationFrame:fn=>{draw=fn;},
    matchMedia:()=>({matches:false,addEventListener(){}})});
  const key=(code,target=nodes.avatar,repeat=false)=>listeners.keydown({code,target,repeat,preventDefault(){}});
  key('Space',nodes.city);key('KeyS',nodes.city);assert.equal(g.airborne,false);assert.equal(g.hits,0);
  key('Space');draw(now+=100);assert.ok(parseFloat(nodes.avatar.style.bottom)>10);assert.equal(g.hits,0);
  key('KeyS',nodes.avatar,true);assert.equal(g.hits,0);
  key('KeyS');assert.equal(g.enemy,11);assert.match(nodes.hp.textContent,/11\/12/);
  for(let i=0;i<10;i++)draw(now+=100);
  nodes.jump.click();assert.ok(g.airborne);nodes.avatar.click();assert.equal(g.enemy,10);
  g.update(.5);nodes.attack.click();assert.equal(g.enemy,8);
  g.update(.5);canvas.onclick({clientX:210,clientY:212});assert.equal(g.enemy,7);
  nodes.forward.onpointerdown({pointerId:1});draw(now+=100);assert.ok(g.x>105);
  nodes.forward.onlostpointercapture();draw(now+=100);assert.equal(g.moving,0);
  key('KeyA');draw(now+=100);assert.equal(g.moving,-1);listeners.keyup({code:'KeyA'});
  key('KeyP');const t=g.t;draw(now+=100);assert.equal(g.t,t);
});


test('both games use E and ArrowUp, ignore repeats and preserve settings input',async()=>{
  await import('../stops.js');
  await import('../walk.js');
  await import('../day.js');
  for(const loft of [true,false]){
    const nodes={},events={};
    const element=id=>({id,style:{},append(){},focus(){},setAttribute(){},contains(){return false},
      matches(){return ['city','weather','sky','time'].includes(id)},closest(){return null}});
    const html=readFileSync(loft?'index.html':'preview.html','utf8');
    for(const [,id] of html.matchAll(/id="(\w+)"/g))nodes[id]=element(id);
    assert.match(html,/id="jump" aria-keyshortcuts="ArrowUp Space"/);
    assert.ok(html.indexOf('id="settings"')>html.indexOf('id="jump"'));
    const canvas={getContext:()=>({createImageData:()=>({data:[]}),putImageData(){}})};
    const document={getElementById:id=>nodes[id],querySelector:()=>canvas,createElement:element,addEventListener:(k,cb)=>events[k]=cb};
    let player,draw;
    runInNewContext(readFileSync(loft?'studio.js':'play.js','utf8'),{
      document,window:document,performance:{now:()=>0},requestAnimationFrame:fn=>draw=fn,
      matchMedia:()=>({matches:false,addEventListener(){}}),Sky,Pixels:class{data=[]},
      Walker:class extends Walker{constructor(x){super(x);player=this}},
      Game:class extends Game{constructor(){super();player=this}},
      STOPS,dayAt,meetingLine,releaseState,climate:()=>({label:''}),drawLoft(){},scene:()=>({x:105,lift:0})
    });
    const press=(code,target=nodes.jump,repeat=false)=>events.keydown({code,target,repeat,preventDefault(){}});
    for(const target of [nodes.city,nodes.sky,nodes.weather]){
      press('ArrowUp',target);press('KeyE',target);
    }
    press('ArrowUp',nodes.jump,true);press('KeyE',nodes.jump,true);
    if(loft)assert.equal(player,undefined);
    else {assert.equal(player.hits,0);assert.equal(player.airborne,false)}
    press('KeyE');draw(50);
    if(loft)assert.equal(player.action,'sleep');else assert.equal(player.hits,1);
    for(const code of ['ArrowUp','Space']){
      press(code);player.update(.3);
      assert.ok((loft?player.jumpHeight:player.height)>0);
      player.update(.6);
    }
  }
});
