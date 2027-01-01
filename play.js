(() => {
const $=id=>document.getElementById(id);
const g=new Game(), sky=new Sky(), p=new Pixels();
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false});
const img=ctx.createImageData(canvas.width,canvas.height), avatar=$('avatar');
const keys=new Set(), reduce=matchMedia('(prefers-reduced-motion: reduce)');
$('reduced').checked=reduce.matches;
reduce.addEventListener('change',e=>{$('reduced').checked=e.matches;});
let last=performance.now(), held=0, previousPhase='';
function set(id,s){if($(id).textContent!==s)$(id).textContent=s;}
function inCombat(){
  return g.phase==='fight'||(g.act===1&&g.hits>0&&g.phase==='ready');
}
function refresh(){
  const dead=g.phase==='dead',won=g.phase==='won',locked=['reward','swarm'].includes(g.phase);
  const method=g.act===1?'Punch':g.act===2?(g.phase==='ready'?'Start duel':'Slash'):'Send swarm';
  const label=won?'Replay':method;
  const status=g.paused?'Paused · press P to resume':
    g.act===1&&g.phase==='ready'&&!g.hits?'Tap Aman or press E · every third combo hit deals double':
    g.act===2&&g.phase==='ready'?'Press E or tap Aman. Slash twice on STRIKE or jump to dodge.':
    g.act===3&&g.phase==='ready'&&g.action!=='miss'?'Click the giant to aim, or Aman to auto-aim.':
    g.phase==='won'?'City restored!':g.message;
  set('stage',['','01 / Lantern Lane','02 / The Crossing','03 / Beacon Square'][g.act]);
  set('status',status);
  set('hp',won?'Complete':'Aman '+g.hp+'/3'+(g.shield?' + shield':'')+' · '+(g.act===3?'Boss ':'Bug ')+g.enemy+'/'+g.maxEnemy);
  $('jump').disabled=dead||won||locked||g.paused;
  set('jump',g.airborne?'In air':'↑ Jump');
  set('attack',locked?'…':label+' · E');
  set('pause',g.paused?'▶ Resume':'Ⅱ Pause');
  $('pause').disabled=dead;
  $('attack').hidden=dead;
  $('retry').hidden=!dead;
  if(dead)set('retryLabel','Retry Act '+g.act+' · E');
  $('attack').disabled=locked||g.paused;
  avatar.disabled=dead||won;
  avatar.setAttribute('aria-label','Aman · '+method);
  $('assist').disabled=inCombat();
  if(previousPhase!==g.phase){
    if(dead)$('retry').focus();
    if(won)$('attack').focus();
    if(previousPhase==='reward'&&g.phase==='ready')avatar.focus({preventScroll:true});
    previousPhase=g.phase;
  }
}
function attack(){
  if(g.paused)return;
  if(g.phase==='won'){g.replay();g.assist=$('assist').checked;refresh();avatar.focus();}
  else g.attack();
  refresh();
}
avatar.onclick=attack;
$('jump').onclick=()=>{g.jump();refresh();};
$('attack').onclick=attack;
$('retry').onclick=()=>{g.restart();refresh();avatar.focus();};
$('assist').onchange=()=>{g.assist=$('assist').checked;};
function pause(){
  keys.clear();held=0;g.pause();refresh();
  if(!g.paused&&!avatar.disabled)avatar.focus({preventScroll:true});
}
$('pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!g.paused)pause();});
window.addEventListener('blur',()=>{keys.clear();held=0;});
canvas.onclick=e=>{
  const b=canvas.getBoundingClientRect();
  const x=(e.clientX-b.left)*480/b.width,y=(e.clientY-b.top)*160/b.height;
  const {bx,by}=g.positions();
  if(g.act===3)g.aim(x,y);
  else if((Math.abs(x-g.x)<=24&&y>=45)||(Math.abs(x-bx)<=32&&Math.abs(y-by)<=34))g.attack();
  refresh();
};
for(const [id,d] of [['back',-1],['forward',1]]){
  const btn=$(id);
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);held=d;nudge(d);};
  btn.onlostpointercapture=btn.onpointercancel=()=>{held=0;};
  btn.onclick=e=>{if(!e.detail)nudge(d);};
}
function nudge(d){
  if(!g.paused&&['ready','fight'].includes(g.phase))g.x=Math.max(40,Math.min(270,g.x+6*d));
}
const movement={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input, select, textarea'))return;
  if(movement[e.code]){e.preventDefault();if(!keys.has(e.code))nudge(movement[e.code]);keys.add(e.code);return;}
  if(e.repeat&&['ArrowUp','KeyE','Space','Enter','KeyP','KeyR','KeyS'].includes(e.code)){e.preventDefault();return;}
  if(e.code==='KeyP'){e.preventDefault();pause();}
  if(e.code==='KeyR'&&g.phase==='dead')$('retry').click();
  if(e.code==='KeyE'){e.preventDefault();if(g.phase==='dead')$('retry').click();else attack();return;}
  if(e.code==='KeyS'&&g.phase!=='won'){e.preventDefault();attack();}
  if(e.code==='ArrowUp'||e.code==='Space'){
    if(e.code==='Space'&&e.target.closest('a,button,summary')&&!['avatar','attack','back','forward','jump'].includes(e.target.id))return;
    e.preventDefault();g.jump();refresh();
  }
  if(e.code==='Enter'&&!e.target.closest('a,button')){
    e.preventDefault();if(g.phase==='dead')$('retry').click();else attack();
  }
});
document.addEventListener('keyup',e=>keys.delete(e.code));
$('settings').onclick=()=>{
  const panel=$('options');
  panel.hidden=!panel.hidden;
  $('settings').setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden&&!g.paused&&inCombat())pause();
  if(!panel.hidden)panel.scrollIntoView({block:'nearest'});
};
$('lookup').onsubmit=e=>{
  e.preventDefault();
  const city=$('city').value.trim();
  if(city)sky.request(city);
};
$('sky').onchange=$('weather').onchange=()=>sky.clear();
$('clear').onclick=()=>{sky.clear();$('sky').value='local';$('weather').value='story';};
function loop(now){
  const dt=Math.min(.15,(now-last)/1000);
  if(dt>=1/40){
    last=now;
    const direction=held||Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
    g.update(dt,direction);
    const env=sky.state(new Date(),g.act,$('sky').value,$('weather').value);
    set('weatherStatus',env.label);
    g.low=$('reduced').checked;
    const {x,lift}=scene(p,g,{...env,t:g.t,low:g.low});
    avatar.style.left=x/4.8+'%';
    avatar.style.bottom=(10+lift/1.6)+'%';
    for(let i=0,j=0;i<p.data.length;i++){
      const rgb=p.data[i];img.data[j++]=rgb>>>16;img.data[j++]=rgb>>>8&255;img.data[j++]=rgb&255;img.data[j++]=255;
    }
    ctx.putImageData(img,0,0);
    refresh();
  }
  requestAnimationFrame(loop);
}
refresh();requestAnimationFrame(loop);
})();
