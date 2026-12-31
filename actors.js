// Pixel choreography. Positions refer to the pavement at y=139.
(() => {
const navy='#100e28', white='#fff6dc', gold='#ffcb65', mint='#78ffde', rose='#ff648c';
const {sin,cos,PI,round:R}=Math;
function stroke(p,x,y,u,v,r,c){
  const n=Math.ceil(Math.hypot(x-u,y-v))||1;
  for(let i=0;i<=n;i++)p.ellipse(x+(u-x)*i/n,y+(v-y)*i/n,r,r,c);
}
function spark(p,x,y,r,c){
  p.rect(x-r,y,r*2+1,1,c); p.rect(x,y-r,1,r*2+1,c); p.rect(x-1,y-1,3,3,white);
}
function sword(p,x,y,a,size=1){
  const pt=(u,v)=>[x+size*(u*cos(a)-v*sin(a)),y+size*(u*sin(a)+v*cos(a))];
  const edge=(u,v,i,j,r,c)=>stroke(p,...pt(u,v),...pt(i,j),r,c);
  edge(-6,0,31,0,3,navy);edge(-5,0,4,0,1,'#ab664a');
  edge(4,0,31,0,2,'#46b4e7');edge(5,-1,31,-1,1,white);
  edge(4,0,34,0,0,mint);edge(4,-6,4,6,2,navy);edge(4,-6,4,6,1,gold);
  p.ellipse(...pt(4,0),2,2,'#fc7542');p.dot(...pt(4,0),white);
  p.ellipse(...pt(-6,0),2,2,gold);
}
// Place the portrait head and jacket over articulated legs, shoulders and fists.
// The back foot anchors the wind-up. The lead foot plants before the hand hits.
function hero(p,g,x,foot,t,k,low) {
  const dance=g.phase==='won', dead=g.phase==='dead';
  const slash=g.action==='slash', punch=g.action==='punch';
  const a=!low&&(slash||punch)?g.elapsed:10;
  const blade=g.act===2||(g.act===1&&g.phase==='reward'&&g.age>=1.4);
  const wind=Math.max(0,1-Math.abs(a-.1)/.1);
  const extend=Math.max(0,Math.min(1,(a-.17)/.12,(.53-a)/.16));
  const sway=dance?sin(t*9):0;
  const hurt=g.action==='hurt'&&!low?Math.max(0,1-g.elapsed/.4):0;
  const walk=low?0:g.moving;
  const stride=sin(15*t)*walk;
  const beat=sin(t*5.8);
  const drop=R(2+beat+wind*3+k*3+hurt*3-Math.abs(sway)*5);
  const lean=R(2+beat*1.5+extend*6-wind*5+sway*5-hurt*9);
  const hip=foot-23+drop;
  const y=foot-54+drop;
  if(dead){
    for(let i=0;i<poses[0].length;i++){
      const c=poses[0][i];
      if(c>=0)p.dot(x+Math.floor(i/36)-27,foot-10+i%36-18,c);
    }
    sword(p,x+19,foot-3,0);
    return;
  }
  function joint(ax,ay,bx,by,c,w=3){
    stroke(p,ax,ay,bx,by,w+1,navy);
    stroke(p,ax,ay,bx,by,w,c);
    p.line(ax,ay-w+1,bx,by-w+1,'#655d80');
  }
  for(const side of [-1,1]){
    const ankle=x+R(side*(11+k*5+stride*9)+sway*4);
    const toe=foot-3-R(Math.max(0,side*cos(t*15)*walk)*6+Math.max(0,side*sway)*10);
    const knee=x+R(side*(7+4*k)+4+side*stride*6+drop);
    const cloth=side===1?'#34314a':'#232139';
    joint(x+side*3,hip-2,knee,hip+9,cloth);
    joint(knee,hip+9,ankle,toe-2,cloth,2);
    p.rect(ankle-4,toe-3,8,5,navy);
    p.rect(ankle-3,toe,10,3,navy);
    p.rect(ankle-2,toe-1,6,1,'#6c647d');
    p.rect(ankle-3,toe+2,10,1,'#9790ad');
  }
  const pose=poses[walk?stride>0?1:2:0];
  for(let j=0;j<34;j++){
    const offset=R(lean*Math.min(1,(34-j)/20));
    const half=j<13?7:j<17?8:6;
    for(let i=18-half;i<=18+half;i++){
      const col=pose[i+36*j];
      if(col<0)continue;
      const px=x+18-i+offset;
      if(i===18+half||pose[i+1+36*j]<0)p.dot(px-1,y+j,'#a09cc9');
      p.dot(px,y+j,col);
    }
  }
  // Spectacles and a rim light keep the face readable at README width.
  p.rect(x+lean-2,y+5,7,1,'#bcd2dd');
  p.dot(x+lean+3,y+6,white);
  p.line(x-5+R(lean*.8),y+14,x,y+26,'#58526e');
  const shoulder=x+lean;
  function arm(side,ex,ey,hx,hy){
    const cloth=side<0?'#36344e':'#26253d';
    joint(shoulder+side*4,y+16,x+ex,y+ey,cloth);
    joint(x+ex,y+ey,x+hx,y+hy,cloth,2);
    p.ellipse(x+hx,y+hy,3,3,navy);
    p.rect(x+hx-2,y+hy-2,5,5,'#c16e50');
    p.rect(x+hx-2,y+hy-2,5,2,'#ffc98a');
    p.rect(x+hx+2,y+hy,1,2,'#ffae72');
  }
  if(dance){
    arm(-1,-13,16+sway*7,-15,4+sway*12);
    arm(1,13,16-sway*7,15,4-sway*12);
  }else if(g.act===3){
    const send=g.phase==='swarm'?1:0;
    arm(-1,-10,22,-7,29);
    arm(1,13,19,18+send*5,10+send*6);
    spark(p,x+18+send*5,y+3+send*6,3,mint);
  }else{
    const cross=punch&&g.hits===2;
    const glove=cross?-1:1;
    const finisher=punch&&g.hits===3;
    const hx=R(lean+10+extend*(blade?3:10)-wind*7);
    const hy=R((blade?19:13)+extend*(blade?4:finisher?-3:6)+wind*7);
    arm(-glove,lean-7,23,lean+1,14+hurt*8);
    arm(glove,lean+8+extend*3-wind*7,22+wind*3-extend*4,hx,hy);
    if(blade){
      const angle=g.act===1?-1.37:slash&&a<.68?
        -1.03-wind*1.05+Math.min(1,Math.max(0,(a-.14)/.22))*1.48*Math.min(1,(.68-a)/.27):-1.03+beat*.07;
      if(slash&&a>.16&&a<.48){
        for(let i=0;i<32;i++){
          const b=angle-i*.05;
          const radius=36-i*.22;
          p.ellipse(x+hx+radius*cos(b),y+hy+radius*sin(b),i<18?2:1,1,i<10?white:mint);
        }
      }
      sword(p,x+hx,y+hy,angle);
    }
  }
}
// Beetles share a silhouette but acquire new shell plates and circuitry.
function bug(p,act,x,foot,t,angry,hit,charge) {
  const unit=[0,1,1.5,3][act], y=foot-36*unit;
  const [shell,shine,shade]=[[],['#e85275','#ff9c74','#822854'],['#a25de1','#ed94ff','#542aa3'],['#1aa9a4','#7fffe4','#265280']][act];
  const uv=(a,b)=>[x+(a-18)*unit,y+b*unit];
  const line=(a,b,c,d,r,col)=>stroke(p,...uv(a,b),...uv(c,d),r*unit,col);
  const oval=(a,b,u,v,col)=>p.ellipse(...uv(a,b),u*unit,v*unit,col);
  const box=(a,b,w,h,col)=>p.rect(...uv(a,b),w*unit,h*unit,col);
  const pulse=sin(t*6), ink=hit?white:navy;
  for(const sign of [-1,1]){
    const m=a=>18+a*sign;
    const wing=3+sin(t*16)*2;
    if(act!==2){
      const points=[[m(8),16],[m(17),9-wing],[m(21),10-wing],[m(19),17],[m(10),21]];
      p.poly(points.map(([a,b])=>uv(a,b)),shade);
      line(m(9),15,m(19),10-wing,.5,shine);
      line(m(11),17,m(18),15,.4,shine);
    }
    for(let i=0;i<3;i++){
      const phase=t*(act===3?7:13)+i*PI+sign*PI/2;
      const f=6+i*4+sin(phase)*2;
      const toe=34-i*2-Math.max(0,cos(phase))*3;
      line(m(7),22+i,m(f),26-i*3+pulse,2,ink);
      line(m(f),26-i*3+pulse,m(f+2),toe,1.5,ink);
      line(m(f),26-i*3+pulse,m(f+2),toe-2,.6,shade);
      box(m(f+2)-1,toe,3,1,shine);
    }
    line(m(4),10,m(10+pulse),2,1,ink);
    oval(m(10+pulse),2,2,2,angry?rose:gold);
    box(m(10+pulse),1,1,1,white);
  }
  oval(18,18,14,13,ink);oval(18,17,12,11,shade);
  oval(18,15,11,9,shell);oval(18,12,9,5,shine);
  oval(18,14,8,5,shell);box(17,6,2,8,shade);
  for(let i=0;i<3;i++){
    box(8+i*3,12-i*2,2,1,white);
    box(26-i*2,11-i,1,2,shade);
  }
  oval(17,21,11,8,navy);box(6,17,23,5,navy);
  for(const a of [10,20]){
    const blink=t%2.7>2.56;
    box(a-1,blink?20:18,4,blink?1:5,angry?rose:gold);
    if(!blink)box(a,19,2,3,white);
    if(angry)line(a-1,a===10?16:19,a+4,a===10?19:16,1,rose);
  }
  box(14,25,6,1,shine); box(12,26,2,2,white);box(20,26,2,2,white);
  if(act>1)for(const a of [4,30]){box(a,16,2,8,shade);box(a,17,2,4,shine);}
  if(act===2){
    const claw=charge*8+(angry?2:0);
    line(8,23,2-claw,20+pulse,2,ink);
    line(2-claw,20+pulse,-2-claw,16,1,shine);
    line(2-claw,20+pulse,-3-claw,23,1,shine);
  }
  if(act===3){box(16,9,4,4,navy);box(17,10,2,2,gold);}
}
function swarm(p,x,t,progress,target,bx,by) {
  for(let i=0;i<12;i++){
    const a=i*PI/6+t*1.9, u=Math.min(1,progress*2.1), v=Math.min(1,Math.max(0,(progress-.67)*3.1));
    const sx=x+cos(a)*34, sy=102+sin(a)*26;
    const px=(sx*(1-u)+(bx+cos(a)*65)*u)*(1-v)+target.x*v;
    const py=(sy*(1-u)+(by+sin(a)*51)*u)*(1-v)+target.y*v;
    const c=[mint,gold,'#e4a8ff'][i%3];
    p.line(px-7,py+sin(a)*4,px,py,c);p.rect(px-4,py-3,9,7,navy);
    p.rect(px-3,py-2,7,5,c);p.rect(px-2,py-1,5,2,navy);
    p.dot(px-1,py,white);p.dot(px+1,py,white);p.rect(px,py-4,1,2,c);
  }
}
function ribbon(p,s,y,c,scale=1) {
  const w=s.length*6*scale+16;
  p.rect(240-w/2,y-4,w,7*scale+9,navy);
  p.rect(240-w/2,y-4,2,7*scale+9,c);p.rect(238+w/2,y-4,2,7*scale+9,c);
  p.text(s,240,y,c,scale);
}
globalThis.scene = (p,g,env) => {
  const low=env.low, t=low?0:env.t, won=g.phase==='won', reward=g.phase==='reward', act=g.act;
  const lights=won?9:(act-1)*3+Math.min(3,g.hits);
  drawCity(p,{...env,t,act,lights,won});
  const strike=g.action==='punch'||g.action==='slash';
  const k=strike&&!low?Math.min(1,g.elapsed/.1,Math.max(0,(.34-g.elapsed)/.14)):0;
  const hurt=g.action==='hurt'&&g.elapsed<.4;
  const charge=(!low&&hurt)?sin(PI*g.elapsed/.4):0;
  const x=R(g.x+(355-g.x-(act===1?40:65))*k-9*charge);
  const bx=R(355-(355-g.x-35)*charge+(low?0:Math.max(0,1-Math.abs(g.elapsed-.21)/.1)*(strike?6:0)));
  const foot=139;
  const impact=low?0:.2;
  if(!won&&(!reward||g.age<impact)){
    p.ellipse(bx,140,act===3?50:act*13,3,navy);
    bug(p,act,bx,foot,t,g.cue==='wait'||hurt,k>.65);
    if(act!==3)for(let i=0;i<3;i++){
      p.rect(bx-13+i*9,foot-(act===1?44:62),8,5,navy);
      if(i<g.enemy)p.rect(bx-12+i*9,foot-(act===1?43:61),6,3,rose);
    }
  }
  if(k>.5||hurt){
    const ix=hurt?x+10:bx-(act===1?14:22);
    for(let i=0;i<9;i++){
      const a=i*PI*2/9;
      p.line(ix+cos(a)*4,116+sin(a)*4,ix+cos(a)*16,116+sin(a)*16,i%2?gold:white);
    }
  }
  p.ellipse(x,140,16,3,navy);
  hero(p,g,x,foot,t,k,low);
  if((act===3&&!won)||(act===2&&reward&&g.age>.35))
    swarm(p,x,t,g.phase==='swarm'?(low?.56:Math.min(1,g.age/1.5)):0,g.target||{x:355,y:85});
  if(g.action==='miss'&&g.elapsed<.7)spark(p,g.target.x,g.target.y,5,rose);
  if(reward||won){
    const age=low?.65:g.age;
    for(let i=0;i<48;i++){
      const xx=won?(i*43)%475:355+cos(i*7)*(15+age*45);
      const yy=won?(i*29+age*43)%140:111-(i%11)*age*15+age*age*38;
      p.rect(xx,yy,2+i%2,3,[gold,rose,mint,white][i%4]);
    }
    if(reward&&g.age>.24){
      ribbon(p,act===1?'NEXT LEVEL':'POWER UP',25,gold);
      ribbon(p,act===1?'Software Engineering Skill':'AI SWARM',45,white,2);
      if(act===1&&g.age<1.15){
        const u=low?0:Math.max(0,(g.age-.75)/.4);
        const sx=226+(x+9-226)*u, sy=118-25*u;
        sword(p,sx,sy,-.87,1.45-.45*u);spark(p,sx+31,sy-38,4,mint);
      }
    }
    if(won)ribbon(p,'CITY RESTORED',40,gold,2);
  }
  if(!won){
    p.rect(8,6,86,15,navy);p.text('LIFE',13,10,white,1,false);
    for(let i=0;i<3;i++)p.rect(42+i*16,10,13,7,i<g.hp?rose:'#443b55');
    p.rect(412,6,60,15,navy);p.text('ACT 0'+act,442,10,gold);
  }
  if(g.paused)ribbon(p,'PAUSED',64,white,2);
  else if(g.phase==='dead')ribbon(p,'DOWN AT ACT 2',44,rose,2);
  else if(act===2&&g.phase==='fight'){
    const cue=g.cycleHit?'HIT!':g.cue==='strike'?'STRIKE':g.cue==='wait'?'WAIT':'OUCH';
    ribbon(p,cue,26,cue==='STRIKE'?mint:gold,2);
  } else if(!env.film&&g.phase==='ready'&&act<3){
    const y=72+(low?0:R(sin(t*4)*2));
    for(let j=0;j<5;j++)p.rect(x-5+j,y+j,11-j*2,1,gold);
  }
  return x;
};
})();
