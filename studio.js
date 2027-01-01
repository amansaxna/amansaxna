(()=>{
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false}), img=ctx.createImageData(960,320), p=new Pixels(),sky=new Sky();
const names={sleep:'Bed',read:'Library',coffee:'Coffee',board:'Whiteboard',work:'Desk',meeting:'Meeting',review:'Inspect',fix:'Repair',ship:'Ship',arcade:'Arcade'};
const lines={sleep:'Aman sleeps. The factory keeps humming.',coffee:'One coffee, coming up.',read:'One more page…',board:'How do we light up the city?',work:'Turning a sketch into code.',meeting:'Six agents. One plan.',review:'A bug on the line! Try Repair.',fix:'Patch applied. Inspect the build again.',ship:'Release delivered. Watch the skyline!',walk:'On the move',idle:'Pick a room or walk to a station.'};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
$('low').checked=reduce.matches;
let paused=reduce.matches,auto=true,time=0,clock=0,last=performance.now(),w,meeting=0,lights=1,production='build',fixed=false,delivered=false,held=0,goal='',dirty=true;
const keys=new Set(),buttons={};
function set(id,text){if($(id).textContent!==text)$(id).textContent=text}
function nearest(x){return Object.keys(STOPS).reduce((a,b)=>Math.abs(x-STOPS[a])<Math.abs(x-STOPS[b])?a:b)}
function release(){held=0;keys.clear()}
function pause(value){paused=value;release();dirty=true}
function explore(){
 if(auto){
   const s=dayAt(time);
   w=new Walker(s.x);w.face=s.face;meeting=s.meeting;lights=s.lights;
   fixed=false;delivered=false;production='build';goal='';
   w.onArrive=key=>{
     goal='';
     if(key==='arcade'){location.href='preview.html';return}
     if(key==='review'&&!fixed)production='fault';
     if(key==='fix'){fixed=true;production='repair'}
     if(key==='ship'){production='ship';delivered=true;lights=.1}
     if(key==='meeting'||key==='work'){production='build';delivered=false}
   };
   auto=false;
 }
 paused=false;dirty=true;
}
function go(k){explore();goal=k;w.go(k)}
function jump(){explore();if(w.action!=='walk')w.action='idle';w.jump()}
function interact(){explore();go(nearest(w.x))}
for(const [k,label] of Object.entries(names)){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>go(k);
 $('places').append(b);buttons[k]=b;
}
$('pause').onclick=()=>pause(!paused);
$('mode').onclick=()=>{if(auto)explore();else{auto=true;pause(false);goal=''}};
$('time').oninput=()=>{time=Number($('time').value);clock=time;pause(true)};
canvas.onclick=e=>{
 const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*480/b.width;
 go(x>=230&&x<=301?'meeting':nearest(x));
};
$('jump').onclick=jump;$('use').onclick=interact;
for(const [id,dir] of [['left',-1],['right',1]]){
 const b=$(id);
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);explore();held=dir;goal='';w.update(.065,dir)};
 b.onlostpointercapture=b.onpointercancel=()=>held=0;
 b.onclick=e=>{if(!e.detail){explore();w.update(.1,dir)}};
}
const dirs={KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1};
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code in dirs){
   e.preventDefault();if(!e.repeat){explore();goal='';keys.add(e.code);w.update(.04,dirs[e.code])}return;
 }
 if(e.repeat)return;
 if(e.code==='KeyP')pause(!paused);
 if(e.code==='KeyE')interact();
 if(e.code==='Space'&&!e.target.closest('a')&&(!e.target.closest('button')||$('manual').contains(e.target))){e.preventDefault();jump()}
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
$('settings').onclick=()=>{$('panel').hidden=!$('panel').hidden;$('settings').setAttribute('aria-expanded',String(!$('panel').hidden))};
$('lookup').onsubmit=async e=>{e.preventDefault();const city=$('city').value.trim();if(city){dirty=true;await sky.request(city);dirty=true}};
$('sky').onchange=$('weather').onchange=()=>{sky.clear();dirty=true};
$('reset').onclick=()=>{sky.clear();$('sky').value=$('weather').value='story';dirty=true};
$('low').onchange=()=>pause($('low').checked);
reduce.addEventListener('change',e=>{$('low').checked=e.matches;$('low').onchange()});
function draw(dt){
 if(!paused){clock+=dt;if(auto)time=(time+dt)%56}
 let s=dayAt(time);
 const low=$('low').checked;
 if(!auto){
   const dir=held||Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
   if(!paused){
     w.update(dt,dir);
     meeting=Math.min(1,Math.max(0,meeting+dt*(w.action==='meeting'? .55:-.75)));
     if(delivered)lights=Math.min(1,lights+dt*.47);
     if((production==='repair'||production==='ship')&&(w.progress===1||w.action==='walk'))production='build';
   }
   s={...s,x:w.x,face:w.face,action:w.action,progress:w.progress,jumpHeight:w.jumpHeight,meeting,production,lights,waking:false};
   if(delivered)s.hour=20;
   else if(s.action==='sleep')s.hour=2;
   else s.hour=10+Math.min(7,w.x/60);
   for(const [k,b] of Object.entries(buttons))b.setAttribute('aria-current',String(k===(goal||w.action)));
   set('use',names[nearest(w.x)]+' · E');
 }
 const env=climate(sky,new Date(),s,$('sky').value,$('weather').value);
 set('conditions',env.label);
 if(low){
   if(auto){s=dayAt(Math.floor(time*2)/2)}
   else if(goal&&!paused){w.update(8);s.x=w.x;s.action=w.action}
   s.meeting=s.meeting>.5?1:0;s.progress=Math.round(s.progress);
 }
 drawLoft(p,auto?time:clock,s,{...env,low});
 for(let i=0,j=0;i<p.data.length;i++){
   const rgb=p.data[i];img.data[j++]=rgb>>>16;img.data[j++]=rgb>>>8&255;img.data[j++]=rgb&255;img.data[j++]=255;
 }
 ctx.putImageData(img,0,0);
 $('manual').hidden=auto;$('seek').hidden=!auto;
 set('mode',auto?'Walk with Aman →':'Watch the day');
 set('pause',paused?'▶ Resume':'Ⅱ Pause');
 if(auto)$('time').value=time;
 const line=s.waking?'Rise and shine.':s.action==='review'&&s.production!=='fault'?'All checks passed. Ready to ship.':
  s.action==='walk'&&goal?'Walking to '+names[goal]:s.action==='review'&&auto?'A bug on the line!':lines[s.action];
 set('caption',line);
}
function frame(now){
 const dt=(now-last)/1000;
 if(dirty||(!paused&&dt>=1/30)){
   last=now;dirty=false;draw(Math.min(.12,dt));
 }else if(paused)last=now;
 requestAnimationFrame(frame);
}
draw(0);requestAnimationFrame(frame);
})();
