(()=>{
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false}), img=ctx.createImageData(960,320), p=new Pixels(),sky=new Sky();
const names={sleep:'Bed',read:'Library',coffee:'Coffee',board:'Whiteboard',work:'Desk',meeting:'Meeting',review:'Inspect',fix:'Repair',ship:'Ship',arcade:'Arcade'};
const actions={sleep:'Sleep',read:'Read',coffee:'Sip coffee',board:'Sketch',work:'Start build',meeting:'Call team',review:'Inspect',fix:'Repair',ship:'Ship',arcade:'Play arena'};
const lines={sleep:'Aman sleeps. The factory keeps humming.',coffee:'One coffee, coming up.',read:'One more page…',board:'How do we light up the city?',work:'Checking the team’s progress.',meeting:'Six agents. One plan.',review:'A bug on the line! Try Repair.',fix:'Patch applied. Inspect the build again.',ship:'Release delivered. Watch the skyline!',walk:'On the move',idle:'Pick a room or walk to a station.'};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
$('low').checked=reduce.matches;
let paused=reduce.matches,auto=true,time=0,clock=0,last=performance.now(),w,meeting=0,lights=1,production='build',stage='plan',age=0,held=0,goal='',dirty=true;
const keys=new Set(),buttons={};
function set(id,text){if($(id).textContent!==text)$(id).textContent=text}
function nearest(x){return Object.keys(STOPS).reduce((a,b)=>Math.abs(x-STOPS[a])<Math.abs(x-STOPS[b])?a:b)}
function release(){held=0;keys.clear()}
function pause(value){paused=value;release();dirty=true}
function explore(){
 if(auto){
   const s=dayAt(time);
   w=new Walker(s.x);w.face=s.face;meeting=s.meeting;lights=s.lights;
   stage='plan';age=0;lights=.12;production='idle';goal='';
   w.onArrive=key=>{
     goal='';
     if(key==='arcade'){location.href='preview.html';return}
     const previous=stage;
     if(key==='meeting'&&['plan','released'].includes(stage)){stage='design';lights=.12}
     if(key==='work'&&stage==='design')stage='build';
     if(key==='review'){
       if(stage==='retest')stage='ready';
       else if(stage==='build')stage='fault';
     }
     if(key==='fix'&&stage==='fault')stage='repair';
     if(key==='ship'&&stage==='ready'){stage='released';lights=.1}
     if(key==='board'&&stage==='released'){stage='plan';lights=.12}
     if(previous!==stage)age=0;

   };
   auto=false;
 }
 paused=false;dirty=true;
}
function go(k){explore();goal=k;w.go(k)}
function jump(){explore();if(w.action!=='walk')w.action='idle';w.jump()}
function interact(){explore();go(nearest(w.x))}
for(const [k,label] of Object.entries(names)){
 const b=document.createElement('button');b.textContent=actions[k];b.onclick=()=>go(k);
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
 const jumpKey=e.code==='ArrowUp'||(e.code==='Space'&&(!e.target.closest('button,a')||$('manual').contains(e.target)||e.target.id==='mode'));
 if(jumpKey)e.preventDefault();
 if(e.repeat)return;
 if(e.code==='KeyP')pause(!paused);
 if(e.code==='KeyE')interact();
 if(jumpKey)jump();
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
$('settings').onclick=()=>{$('panel').hidden=!$('panel').hidden;$('settings').setAttribute('aria-expanded',String(!$('panel').hidden));if(!$('panel').hidden)$('panel').scrollIntoView({block:'nearest'})};
$('lookup').onsubmit=async e=>{e.preventDefault();const city=$('city').value.trim();if(city){dirty=true;await sky.request(city);dirty=true}};
$('sky').onchange=$('weather').onchange=()=>{sky.clear();dirty=true};
$('reset').onclick=()=>{sky.clear();$('sky').value=$('weather').value='story';dirty=true};
$('low').onchange=()=>{if($('low').checked)pause(true);dirty=true};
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
     age+=dt;
     if(stage==='repair'&&age>=1.8)stage='retest';
     if(stage==='released')lights=Math.min(1,lights+dt*.47);
   }
   const report=releaseState(stage,Math.min(1,age/(stage==='repair'?1.8:5)));
   production=stage==='released'&&w.action==='ship'&&age<1.2?'ship':
      stage==='fault'||stage==='repair'?stage:stage==='design'?'idle':'build';
   s={...s,release:report,talk:meetingLine((age-1.7)%6.4),x:w.x,face:w.face,action:w.action,progress:w.progress,jumpHeight:w.jumpHeight,meeting,production,lights,waking:false};
   if(stage==='released')s.hour=20;
   else if(s.action==='sleep')s.hour=2;
   else s.hour=10+Math.min(7,w.x/60);
   for(const [k,b] of Object.entries(buttons))b.setAttribute('aria-current',String(k===(goal||w.action)));
   set('jump',w.jumpHeight>0?'In air':'↑ Jump');
   set('use',actions[nearest(w.x)]+' · E');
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
 set('mode',auto?'Walk with Aman':'Watch the day');
 set('pause',paused?'▶ Resume':'Ⅱ Pause');
 if(auto)$('time').value=time;
 const phase=s.release.stage;
 const guidance={plan:'Choose Call team to plan the release.',design:'Choose Start build to send the plan to the factory.',build:'Inspect the build.',fault:'A bug and a security flaw. Send both back for repair.',repair:'The agents are patching both findings.',retest:'Run Inspect again to verify both fixes.',ready:'All checks passed. Ready to ship.',released:'Release delivered. Watch the skyline!'};
 const line=!auto&&s.action==='idle'?('Press E to '+actions[nearest(w.x)].toLowerCase()+' here, or choose a destination.'):s.waking?'Rise and shine.':s.action==='walk'&&goal?'Walking to '+names[goal]:
   s.action==='meeting'&&s.meeting>.9?s.talk.join(' · '):
   ['review','fix','work','ship'].includes(s.action)?guidance[phase]:lines[s.action];
 const {done,issues,vulnerabilities}=s.release;
 const target={plan:'meeting',design:'work',build:'review',fault:'fix',retest:'review',ready:'ship'}[phase];
 const next=actions[target]||(phase==='repair'?'Patching…':'Released');
 if(!auto)for(const [k,b] of Object.entries(buttons))b.setAttribute('data-next',String(k===target));
 set('report',done+'/6 done · Bugs '+issues+' · Security '+vulnerabilities+' · '+(phase==='released'?'': 'Next → ')+next);
 set('caption',paused?'Paused · Resume to continue':line);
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
