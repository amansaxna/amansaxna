// The loft uses the same street, weather palette and pose atlas as Night Shift.
(()=>{
const ink='#110f24',beam='#282039',plum='#563553',oak='#924955',wood='#c77458',honey='#ffa961',
  cream='#fff2c1',mint='#7dffdc',sky='#7adfff',pink='#ff708c',dim='#393655',blue='#45598b';
const colors=['#b799ff',sky,'#ff93cc','#ffad53','#8cf397',mint];
const {round:R,sin,cos,PI}=Math;
const mix=(a,b,k)=>[16,8,0].reduce((v,s)=>(v<<8)+R(((a>>s)&255)*(1-k)+((b>>s)&255)*k),0);
const clamp=n=>Math.min(1,Math.max(0,n));
let exterior;
globalThis.drawLoft=(p,time,s,env)=>{
 const t=env.low?0:time%56, {rect:r,line:l,dot:d,ellipse:e,poly:q}=p;
 const box=(x,y,w,h,c,b=ink)=>{r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,c)};
 const hour=env.hour, sun=clamp((Math.min(hour-5,19-hour))/2.5);
 const dusk=1-clamp(Math.min(Math.abs(hour-6.3),Math.abs(hour-17.7))/2);
 const bright=s.lights, fx=factoryAt(t,s);
 exterior??=new Pixels();
 drawCity(exterior,{t,day:env.day,dateSeed:env.dateSeed,weather:'clear',act:1,lights:R(9*bright)});
 // Sky over the roof garden. Dither colour along the horizon.
 for(let y=0;y<75;y++){
   const band=Math.floor(y/6)/12;
   const shade=h=>mix(mix(mix(0x10102e,0x965189,h),mix(0x3a85b9,0xffdfa5,h),sun),mix(0x594299,0xff925e,h),dusk*.94);
   r(0,y,480,1,shade(band));
   if(y%6<2)for(let x=y%2;x<480;x+=2+y%6*2)d(x,y,shade(Math.max(0,band-.083)));
 }
 const seed=env.dateSeed%421;
 if(sun<.6)for(let i=1;i<100;i++){
   let x=(seed+i*37)%480,y=i*i%47;
   d(x,y,i%4?'#aca0dd':cream);
   if(i%13===0){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream)}
 }
 const orb=env.day?R(68+344*clamp((hour-6)/12)):72;
 const oy=R(22+23*dusk);
 e(orb,oy,15,15,env.day?'#ffd097':'#beb1e1');e(orb,oy,13,13,cream);
 if(!env.day)e(orb+6+seed%4,oy-4,12,12,'#29214b');
 for(let i=0;i<(env.weather==="cloud"||env.weather==="storm"?12:6);i++){
   const x=R((i*101+t*10)%560)-70,y=10+(i*17)%28;
   const c=env.weather==='storm'?'#4c486a':dusk>.45?'#ffad88':sun>.6?'#cee3e0':'#504371';
   r(x,y,54,2,c);r(x+8,y-3,25,4,c);r(x+20,y-6,10,4,c);r(x+40,y+4,25,1,c);
 }
 // Compress the arena skyline behind the loft windows.
 for(let y=25;y<91;y++){
   const sy=R(38+(y-25)*1.33);
   for(let x=0;x<480;x++){
     const c=exterior.data[sy*1920+x*2];
     if(sy>=76||[0x60869f,0x3e386c,0x77659d,0xe99b91,0xff9290,0x101630,0x1b2442,0x202744].includes(c))d(x,y,c);
   }
 }
 // The release sends a wave of light across the rooftops.
 for(let i=0;i<25;i++){
   const x=i*20-5,y=26+(i*13+seed)%23;
   if(y<36&&i%3)continue;
   const on=bright>(24-i)/25;
   r(x,y,17,55-y,beam);r(x+2,y-3,9,3,dim);r(x,y,17,1,blue);
   r(x+12,y+1,4,54-y,dim);
   if(i%3===0){r(x+5,y-10,1,8,beam);d(x+5,y-10,pink)}
   for(let j=y+3;j<53;j+=4)for(let k=2;k<14;k+=4)
     r(x+k,j,2,2,on&&((k+j+i)%5)?(i%3?cream:mint):blue);
 }
 // Train travels behind a row of illuminated windows.
 r(0,52,480,2,ink);
 for(let i=0;i<4;i++){
   const x=R(t*240/7%640)-150+i*36;
   box(x,45,36,7,'#837397');r(x+1,46,33,1,pink);
   for(let j=0;j<5;j++)r(x+3+j*6,48,4,2,cream);
 }
 const snow=env.weather==='snow', storm=env.weather==='storm';
 if(snow||storm||env.weather==='rain')for(let i=0;i<(storm?215:120);i++){
   const y=(i*47+t*(snow?11+i%8:76+i%33))%90,x=(i*73+480-y*.3+(snow?6*sin(i+t):0))%480;
   if(snow)r(x,y,1+i%2,1+i%2,cream);else l(x,y,x-1,y+3,sky);
 }
 // Timber, copper pipes, shop lights and a continuous front walkway.
 r(0,88,480,72,ink);r(0,90,480,39,plum);
 for(let x=0;x<480;x+=8){r(x,90,1,38,beam);r(x+1,90,1,38,'#734059')}
 r(0,126,480,18,oak);
 for(let y=127;y<144;y+=5){
   r(0,y,480,1,plum);
   for(let x=y%11;x<480;x+=34){r(x,y,1,5,plum);r(x+2,y+1,13,1,wood)}
 }
 r(0,143,480,2,honey);r(0,146,480,5,plum);r(0,153,480,2,dim);
 for(let x=0;x<480;x+=48){r(x,146,6,14,beam);r(x+2,146,1,12,wood);d(x+4,149,cream)}
 for(let x of [0,62,141,227,300,475]){
   r(x,57,5,71,ink);r(x+1,58,1,67,oak);
   l(x+3,76,x+15,64,beam);
 }
 r(0,55,480,5,ink);r(0,55,480,1,wood);r(0,60,480,2,oak);
 for(let x=1;x<480;x+=8){r(x,54,4,2,plum);d(x,54,honey)}
 function lamp(x,y,on=true){
   r(x,60,1,y-60,ink);
   if(on)for(let j=1;j<32;j++)for(let i=-j/2-3;i<=j/2+3;i++)
     if((i*2+j*3)%7===0)d(x+i,y+j,'#bc805f');
   q([[x-3,y-5],[x+3,y-5],[x+8,y],[x-8,y]],ink);r(x-6,y,13,1,on?honey:wood);
   r(x-3,y+1,7,2,on?cream:dim)
 }
 lamp(29,78,s.action!=='sleep');lamp(119,73);lamp(199,71);
 function plant(x,y){
   box(x-4,y-7,9,7,wood);r(x-5,y-8,11,2,honey);
   for(let i=-2;i<=2;i++){
    const u=x+i*3,v=y-20+Math.abs(i)*3;
    l(x,y-9,u,v,'#378777');e(u,v,2,3,i%2?'#61c391':'#32847c');d(u,v-2,mint)
   }
 }
 // Quilt, brass bedstead, nightstand.
 r(6,102,4,29,ink);r(7,103,2,27,wood);e(8,102,2,2,honey);
 box(8,116,51,13,wood);r(9,117,49,5,cream);r(9,125,50,2,oak);
 e(18,115,8,3,'#ffdbbc');r(11,129,3,4,ink);r(54,129,3,4,ink);
 plant(57,109);
 for(let y of [74,86,98]){
   box(68,y,33,14,beam);
   for(let i=0;i<9;i++){const h=5+(i*7+y)%6;r(70+i*3,y+12-h,2,h,[oak,honey,wood,'#69ab9c',pink][(i+y)%5]);d(70+i*3,y+10,cream)}
   r(68,y+12,33,2,wood)
 }
 box(72,110,23,21,'#aa4656');box(76,112,16,12,'#e06a56');r(74,124,23,4,wood);
 box(105,111,35,17,oak);r(104,110,37,3,honey);
 box(111,93,19,17,dim);r(113,95,15,4,wood);r(114,101,13,7,ink);d(126,96,mint);
 function cup(x,y){
   r(x+5,y+1,3,3,cream);r(x+6,y+2,1,1,oak);r(x,y,6,5,cream);r(x+1,y,4,1,oak);
   for(let i=0;i<6;i++)d(x+3+sin(t*6+i),y-2-i,'#facba8')
 }
 cup(117,104);
 box(147,79,42,31,wood);r(149,81,38,26,'#ede1bd');
 const strokes=[[153,89,161,89],[161,89,167,98],[167,98,179,87],[179,87,182,91],[155,101,163,101],[171,102,181,102]];
 strokes.slice(0,s.action==='board'?1+Math.floor(s.progress*6):6).forEach(([a,b,c,h],i)=>{l(a,b,c,h,blue);e(a,b,2,2,i%2?oak:'#39837c')});
 plant(157,128);
 function monitor(x,y,w,c,i){
   r(x-2,y+1,4,4,ink);box(x-w/2,y-12,w,14,beam);r(x-w/2+2,y-10,w-4,9,'#111b36');
   for(let j=0;j<3;j++)r(x-w/2+3,y-9+j*3,2+R((j+i+Math.floor(t*3))%(w-7)),1,j===1?cream:c)
 }
 monitor(210,108,25,mint,3);r(192,113,34,3,wood);r(195,116,3,13,ink);r(220,116,3,13,ink);r(200,111,14,2,cream);
 // Square glass conference room with a round table.
 box(230,63,71,71,dim);r(233,66,65,62,'#27405b');
 for(let x=237;x<295;x+=14){l(x,68,x-4,81,'#386484');r(x,67,1,59,'#304e6e')}
 r(231,64,68,1,sky);r(232,66,1,65,mint);r(298,66,1,65,mint);
 r(262,108,6,15,ink);e(265,110,27,6,ink);e(265,107,27,6,wood);e(265,106,24,4,oak);
 lamp(265,73);


 // Pulley wheels, rollers and hexagonal parcels.
 r(305,62,141,65,'#1b1e39');r(305,63,141,2,blue);
 for(let x=309;x<446;x+=12){r(x,66,2,59,dim);d(x,67,sky)}
 for(let x of [315,371,428]){
   r(x,62,20,3,ink);r(x+2,64,16,2,mint);
 }
 box(306,83,139,8,blue);
 for(let i=0;i<17;i++){
   let x=311+i*8;e(x,87,3,3,ink);e(x,87,2,2,dim);d(x+cos(t*4),87+sin(t*4),sky);
 }
 for(let i=0;i<8;i++)r(309+i*16+fx.belt,83,7,1,mint);
 function parcel(x,y,bad){
   const col=bad?pink:honey;
   box(x-6,y-10,12,11,bad?oak:wood);
   r(x-5,y-9,10,2,col);r(x-1,y-9,2,4,cream);r(x+1,y-4,3,2,cream);
   if(bad){l(x-3,y-6,x+2,y-1,pink);l(x-3,y-1,x+2,y-6,pink)}
 }
 for(const a of fx.packages){
   parcel(R(a.x),82,a.bad);
   if(a.bad) p.text('!',R(a.x),65,cream)
 }
 for(let i=0;i<6;i++){
   const x=322+22*i;
   monitor(x,105,19,colors[i],i);
   // A different work sample on each bench.
   const c=colors[i],pulse=R(2*sin(t*4+i));
   if(i===0){box(x-7,95,6,5,blue,c);l(x-1,97,x+6,101,c)}
   if(i===2)for(let j=0;j<3;j++)r(x-6+j*5,97,4,5,[c,sky,honey][j]);
   if(i===3){e(x+pulse,98,3,3,cream);e(x+pulse,98,2,2,ink);l(x+2+pulse,100,x+5+pulse,103,cream)}
   if(i===4){l(x-5,98,x-1,102,c);l(x-1,102,x+6,95,c)}
   if(i===5)for(let j=0;j<4;j++)r(x-6+j*3,102-j*2,2,1+j*2,c);
   box(x-10,110,21,13,dim);r(x-9,111,19,2,colors[i]);r(x-5,119,10,1,ink)
 }
 r(306,123,139,3,ink);r(306,124,139,1,blue);
 for(const a of fx.agents){
   const i=a.role,c=colors[i],x=R(a.x),y=R(a.y),phase=t*7+i;
   const b=y-12+R(sin(phase)*1.2);
   e(x,y,7,1,ink);
   box(x-5,b+5,11,8,c);r(x-2,b+8,5,3,ink);d(x,b+9,c);
   for(let j of [-1,1]){
     l(x+j*4,b+7,x+j*8,b+7+j*3*sin(phase),ink);
     e(x+j*8,b+7+j*3*sin(phase),1,1,c);r(x+j*3-1,b+12,3,2,c)
   }
   r(x,b-4,1,4,c);e(x,b-4,1,1,cream);box(x-7,b-2,15,10,c);r(x-5,b,11,6,ink);
   for(let j of [-1,1])r(x+j*3+a.face-1,b+2,2,cos(t*3+i)>.96?1:3,cream);
   if(i===0)r(x-4,b-3,9,2,c);
   if(i===3)r(x-8,b-1,17,2,honey);
   if(i===4)r(x-5,b+2,11,1,c);
 }
 // Arcade cabinet at the end of the workshop.
 box(447,88,27,42,plum);r(449,90,23,5,pink);r(451,91,19,2,cream);
 box(450,97,21,16,ink,blue);r(457,103,7,5,mint);r(455,105,11,2,mint);
 d(459,105,ink);d(462,105,ink);l(457,101,459,103,mint);l(464,101,462,103,mint);
 r(446,115,29,3,blue);r(452,112,1,4,ink);e(452,112,2,2,pink);r(462,114,5,1,honey);box(457,121,7,7,ink);r(460,122,1,3,pink);
 const action=s.action, x=R(s.x), face=action==="walk"||action==="idle"?s.face||1:1, step=action==='walk';
 const lift=env.low?0:R(s.jumpHeight||0), sit=['read','work'].includes(action);
 const foot=139-lift, bob=R(sin(t*5)), y=foot-47+bob+(sit?4:0);
 function bubble(cx,cy,str,col){
   const w=str.length*6+10;
   box(cx-w/2,cy,w,15,ink,col);p.text(str,cx,cy+4,col);
   q([[cx-3,cy+14],[cx+3,cy+14],[cx,cy+18]],col)
 }
 function sleeve(x1,y1,x2,y2){
   const n=Math.ceil(Math.hypot(x2-x1,y2-y1))||1;
   for(let i=0;i<=n;i++)e(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,2,2,ink);
   l(x1,y1-1,x2,y2-1,'#464057');
 }
 function arm(side,ex,ey,dx,dy){
   const h=y+15;
   sleeve(x+side*4,h,x+ex,h+ey);
   sleeve(x+ex,h+ey,x+dx,h+dy);
   r(x+dx-1,h+dy-1,3,3,'#b96249');r(x+dx-1,h+dy-1,2,2,'#f6b17d')
 }
 // Full extracted body, with original face and jacket. Only re-pose the active limbs.
 const pose=poses[step?[0,1,0,2][Math.floor(t*10)%4]:lift?1:0];
 const stretch=action==='sleep'&&s.waking;
 const rest=action==='sleep'&&!lift&&!stretch;
 box(23,108,34,16,'#4a5598');r(24,109,32,3,'#9297e2');
 for(let i=0;i<4;i++){r(25+i*8,112,3,11,blue);r(25+i*8,114,3,2,sky)}
 if(!rest)e(x,140,14-lift*.2,2,beam);
 if(sit){box(x-11,115,14,17,oak);r(x-9,131,3,8,ink);r(x+2,131,3,8,ink)}
 for(let j=0;j<94;j++)for(let i=0;i<62;i++){
   const u=R(j*107/93),v=R(i*71/61),c=pose[u*72+v];if(c<0)continue;
   if(rest){if(j<21)p.texel(25+j,225+i-31,c);continue}
   let xx=(31-i)*face,yy=j;
   if(!step&&action!=='idle'&&u>=31&&u<68&&Math.abs(xx)>(u>50?5:8))continue;
   if(sit&&j>57){xx+=face*R(Math.min(15,(j-57)*.85));yy-=R(Math.min(9,(j-57)*.5))}
   if(lift&&j>60)xx+=R(7*sin((j-60)/34*PI));
   const px=x*2+xx,py=y*2+yy;
   if(pose[u*72+v+1]<0)p.texel(px-face,py,0x9990b0);
   p.texel(px,py,c)
 }
 if(rest){
   for(let i=0;i<3;i++)p.text('Z',15+i*6,96-i*5-R((t*3)%4),cream);
 }else if(!step&&action!=='idle'){
   const h=y+15,beat=R(sin(t*5)*1.5);
   if(stretch){
     arm(-1,-10,-5,-9,-14);arm(1,10,-5,9,-14);
   }else if(action==='read'){
     arm(-1,-6,8,-1,9);arm(1,9,8,10,9);
     const u=x+5,v=h+6;
     q([[u-6,v-2],[u,v],[u+6,v-2],[u+6,v+3],[u,v+5],[u-6,v+3]],'#c84459');
     l(u,v,u,v+4,honey);l(u-6,v-2,u,v,cream);l(u,v,u+6,v-2,cream);l(u,v,u+5*cos(t*3),v-4,cream);
   }else if(action==='coffee'){
     const up=R(10*clamp(.65-sin(t*3.5)));
     arm(-1,-6,7,-5,14);arm(1,9,7,7,7-up);cup(x+5,h+3-up);
   }else if(action==='work'){
     arm(-1,-6,8,1,10);arm(1,8,7,11,3+beat);
     bubble(x,68,s.release.stage==='retest'?'RERUN TESTS':s.release.stage==='build'?'TRACK BUILD':'REVIEW PLAN',mint);
   }else{
     arm(-1,-6,7,-4,14);
     if(action==='board'){
       arm(1,10,2,14,-5+beat);l(x+14,h-5+beat,x+16,h-10+beat,ink);
       bubble(x,58,'LIGHT EVERY BLOCK',cream);
     }else if(action==='meeting'){
       const [speaker,words]=s.talk;
       const speaking=speaker==='Aman';
       arm(1,8,7,speaking?14:5,speaking?2+beat:12);
       if(s.meeting>.9){
         const cx=speaking?265:239,col=speaking?cream:speaker==='Tester'?honey:colors[0];
         bubble(cx,59,words,col);
         box(cx-36,46,72,13,col);p.text(speaker,cx,49,ink);
       }
     }else{
       arm(1,8,7,13,4+beat);
       const tag={plan:'PLAN FIRST',design:'ASSIGN TASKS',build:'INSPECT',fault:'SEND BACK',repair:'PATCHING',retest:'RECHECK',ready:'ALL CLEAR',released:'SHIP IT!'};
       bubble(Math.min(x,403),51,tag[s.release.stage],s.release.stage==='fault'?pink:mint)
     }
   }
 }
 // Rooftop release board. Reopened items return along the lower rail.
 const {stage,done,issues,vulnerabilities,progress}=s.release;
 const label={plan:'PLANNING',design:'ARCHITECTURE',build:'BUILDING',fault:'RETURN TO TEAM',repair:'REPAIRING',retest:'RETEST',ready:'VERIFIED',released:'RELEASED'}[stage];
 const signal=issues+vulnerabilities?pink:stage==='released'||stage==='ready'?mint:honey;
 box(347,3,129,47,ink,blue);
 p.text(label,411,6,signal);
 for(let i=0;i<6;i++)r(352+i*20,15,18,4,i<done?signal:dim);
 p.text('ITEMS DONE',353,21,cream,1,false);p.text(done+'/6',460,21,cream);
 p.text('OPEN ISSUES',353,30,issues?pink:cream,1,false);p.text(String(issues),460,30,issues?pink:cream);
 p.text('VULNERABILITIES',353,39,vulnerabilities?pink:cream,1,false);p.text(String(vulnerabilities),460,39,vulnerabilities?pink:cream);
 if(stage==='fault'||stage==='repair'){
   r(309,123,134,4,ink);
   for(let k=0;k<11;k++){
     const rx=312+k*12;
     l(rx+2,123,rx,125,pink);l(rx,125,rx+2,127,pink);
   }
   for(let k=0;k<2;k++){
     const dx=stage==='fault'?0:clamp(progress*1.65-k*.57);
     if(dx<1)parcel(R(438-20*k-dx*(110-20*k)),127,true);
   }
 }
 if(action==='ship'&&stage==='released'&&s.production==='ship'&&s.progress<1){
   const u=clamp(s.progress),xx=R(430-u*235),yy=R(78-38*u-17*sin(u*PI));
   for(let j=0;j<10;j++)r(xx+j*3,yy+j%3,2,1,j%2?honey:cream);
   parcel(xx,yy,false)
 }
};
})();
