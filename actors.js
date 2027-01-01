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
// Draw the extracted poses at their native atlas resolution (72×108).
// Only detach the sleeves while the character is actively gesturing.
function hero(p,g,x,foot,t,k,low) {
  const dance=g.phase==='won',dead=g.phase==='dead';
  const slash=g.action==='slash',punch=g.action==='punch';
  const a=!low&&(slash||punch)?g.poseTime:10;
  const blade=g.act===2||(g.act===1&&g.phase==='reward'&&g.age>=1.4);
  const wind=Math.max(0,1-Math.abs(a-.1)/.1);
  const extend=Math.max(0,Math.min(1,(a-.17)/.12,(.53-a)/.16));
  const sway=dance?sin(t*9):0;
  const hurt=g.action==='hurt'&&!low?Math.max(0,1-g.elapsed/.4):0;
  const air=!low&&g.airborne&&k<.7;
  const walking=g.moving&&!low;
  const swing=walking?[0,1,0,2][Math.floor(t*8)%4]:0;
  const attackPose=a<.65&&k>.05;
  const index=dead?0:air?(g.jumpTime>.42?1:2):dance?(sway>.4?1:sway<-.4?2:0):attackPose?2:swing;
  const pose=poses[index];
  const beat=low?0:sin(t*5.8);
  const lean=R(extend*5-wind*3+sway*4-hurt*7);
  const drop=R(beat+wind*2+k*2+hurt*2-Math.abs(sway)*4);
  const y=foot-54+drop;
  const raised=dance||blade||a<.68||g.phase==='swarm'||(g.act===1&&g.hits&&!walking);
  const top=2*y;
  // Keep every original pixel of the relaxed figure, including the shoes.
  for(let row=0;row<108;row++){
    const offset=R(2*lean*Math.min(1,(65-Math.min(row,65))/40));
    const bend=R(drop*2*Math.max(0,(row-65)/42));
    for(let i=0;i<72;i++){
      let c=pose[row*72+i];
      if(c<0)continue;
      if(dead){p.texel(2*x+row-54,foot*2-21+i-36,c);continue;}
      const dx=36-i;
      if(raised&&row>=31&&row<=66&&Math.abs(dx)>11)continue;
      // In two poses the resting hand overlaps the jacket at the waist.
      if(raised&&row>=52&&row<=66&&i>=43)c=pose[row*72+41];
      const tuck=air&&row>70?R(Math.max(0,1-Math.abs(row-89)/19)*9):0;
      const px=x*2+dx+offset+tuck;
      const py=top+row-bend;
      if(i===71||pose[row*72+i+1]<0)p.texel(px-1,py,0x887fa7);
      p.texel(px,py,c);
      if(drop<0)p.texel(px,py+1,c);
    }
  }
  if(dead){if(g.act===2)sword(p,x+19,foot-3,0);return;}
  if(!raised)return;
  // Rotate two strips of the original sleeve about shoulder and elbow.
  // Sample back into the strip so diagonal poses never develop gaps.
  function sleeve(side,ax,ay,bx,by,first,last){
    const len=Math.hypot(bx-ax,by-ay)||1;
    const u=(bx-ax)/len,v=(by-ay)/len;
    for(let yy=Math.min(ay,by)-6;yy<=Math.max(ay,by)+6;yy++){
      for(let xx=Math.min(ax,bx)-6;xx<=Math.max(ax,bx)+6;xx++){
        const l=(xx-ax)*u+(yy-ay)*v, w=-(xx-ax)*v+(yy-ay)*u;
        if(l< -2||l>len+2||Math.abs(w)>4.5)continue;
        const row=R(first+(last-first)*Math.min(1,Math.max(0,l/len)));
        const col=R(36-side*(row<44?12:14)+w);
        const sample=poses[0][row*72+col];
        p.texel(xx,yy,Math.abs(w)>3.6?0x13111e:sample<0?0x252332:sample);
      }
    }
  }
  function arm(side,ex,ey,hx,hy){
    const elbowX=2*x+R(ex*2),elbowY=top+R(ey*2);
    const handX=2*x+R(hx*2),handY=top+R(hy*2);
    sleeve(side,2*(x+lean+side*5),top+32,elbowX,elbowY,31,45);
    sleeve(side,elbowX,elbowY,handX,handY,45,58);
    for(let row=57;row<=66;row++)for(let i=17;i<=24;i++){
      const col=poses[0][row*72+i];
      if(col>=0)p.texel(handX+21-i,handY+row-61,col);
    }
  }
  if(dance){
    arm(-1,-13,16+sway*7,-15,4+sway*12);
    arm(1,13,16-sway*7,15,4-sway*12);
  }else if(g.act===3){
    arm(-1,-10,22,-7,29);
    arm(1,13,19,23,16);
    spark(p,x+23,y+10,3,mint);
  }else{
    const glove=punch&&g.hits%2===0?-1:1;
    const rising=blade&&slash&&g.chain===2;
    const hx=R(lean+10+extend*(blade?4:11)-wind*7);
    const hy=R((blade?19:13)+extend*(blade?(rising?-1:4):g.hits%3===0?1:8)+wind*7);
    arm(-glove,lean-7,23,lean+1,14+hurt*8);
    arm(glove,lean+8+extend*3-wind*7,22+wind*3-extend*4,hx,hy);
    if(blade){
      const sweep=Math.min(1,Math.max(0,(a-.14)/.22))*Math.min(1,(.68-a)/.27);
      const angle=g.act===1?-1.37:slash&&a<.68?
        rising?.92-1.6*sweep-1.95*Math.max(0,(a-.41)/.27):-1.03-wind*1.05+sweep*1.48:-1.03+beat*.07;
      if(slash&&a>.16&&a<.48){
        for(let i=0;i<32;i++){
          const b=angle+(rising?1:-1)*i*.05;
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
function lifeBars(p,g) {
  function meter(right,name,hp,max,color,hi) {
    const at=x=>right?479-x:x;
    const shape=(pts,c)=>p.poly(pts.map(([x,y])=>[at(x),y]),c);
    shape([[7,4],[216,4],[204,22],[15,22]],navy);
    shape([[12,7],[210,7],[202,18],[19,18]],'#443852');
    const length=R(138*hp/max);
    for(let j=0;j<9;j++){
      const a=at(67-j*.55), b=at(67-j*.55+length);
      p.rect(Math.min(a,b),8+j,length,1,j<2?hi:color);
    }
    const divisions=Math.min(max,6);
    for(let j=1;j<divisions;j++){
      const a=67+j*138/divisions;
      p.line(at(a),8,at(a-5),17,navy);
    }
    shape([[9,5],[64,5],[56,20],[16,20]],navy);
    p.text(name,at(36),9,white);
  }
  meter(false,'AMAN',g.hp,3,'#23bfaf',mint);
  meter(true,g.act===3?'BOSS':g.armored?'ARMORED':'BUG',g.enemy,g.maxEnemy,'#ed4872','#ffb084');
  p.poly([[218,4],[262,4],[253,23],[227,23]],navy);
  p.text('0'+g.act,240,6,gold,2);
}
globalThis.scene = (p,g,env) => {
  const low=env.low, t=low?0:env.t, won=g.phase==='won', reward=g.phase==='reward', act=g.act;
  const lights=won?9:(act-1)*3+Math.round(3*(1-g.enemy/g.maxEnemy));
  drawCity(p,{...env,t,act,lights,won});
  const strike=g.action==='punch'||g.action==='slash';
  const {x,bx,by,step:k,hit,charge}=g.positions(low);
  const hurt=(g.action==='hurt'||g.action==='dead')&&g.elapsed<.22;
  const lift=low?0:Math.round(g.height*(1-k));
  const foot=139-lift;
  const impact=low?0:.55;
  if(!won&&(!reward||g.age<impact)){
    p.ellipse(bx,140,act===3?50:act*13,3,navy);
    if(g.boxingRush&&g.mustJump)p.poly([[bx-18,by-10],[bx-12,by-7],[bx-12,by+6],[bx-18,by+12],[bx-23,by+6],[bx-23,by-7]],mint);
    bug(p,act,bx,by+[0,18,27,54][act],t,g.boxingRush||g.cue==='wait'||hurt,hit>.5,charge);
  }
  p.ellipse(x,140,16-R(lift/6),3,navy);
  hero(p,g,x,foot,t,k,low);
  if(g.shield){
    p.poly([[x-6,foot-66],[x+6,foot-66],[x+5,foot-59],[x,foot-55],[x-5,foot-59]],mint);
    p.line(x,foot-64,x,foot-59,navy);
  }
  if(!low&&((strike&&g.poseTime>=.28&&g.poseTime<.48)||hurt)){
    const ix=hurt?x+10:bx-(act===1?15:23), iy=hurt?112:by-4;
    const r=10+(hurt?g.elapsed:g.poseTime-.28)*75;
    for(let i=0;i<10;i++){
      const a=i*PI/5+.3;
      p.line(ix+cos(a)*4,iy+sin(a)*4,ix+cos(a)*r,iy+sin(a)*r,i%2?gold:white);
    }
    spark(p,ix,iy,5,white);
  }
  if((act===3&&!won)||(act===2&&reward&&g.age>.65))
    swarm(p,x,t,g.phase==='swarm'?(low?.56:Math.min(1,g.age/1.5)):0,g.target||{x:bx,y:by},bx,by);
  if(g.action==='miss'&&g.elapsed<.7)spark(p,g.target.x,g.target.y,5,rose);
  if((reward&&g.age>.5)||won){
    const age=low?.65:won?g.age:g.age-.5;
    for(let i=0;i<48;i++){
      const xx=won?(i*43)%475:bx+cos(i*7)*(15+age*45);
      const yy=won?(i*29+age*43)%140:111-(i%11)*age*15+age*age*38;
      p.rect(xx,yy,2+i%2,3,[gold,rose,mint,white][i%4]);
    }
    if(reward&&g.age>.24){
      ribbon(p,act===1?'NEXT LEVEL':'POWER UP',29,gold);
      ribbon(p,act===1?'Software Engineering Skill':'AI SWARM',45,white,2);
      if(act===1&&g.age<1.4){
        const u=low?0:Math.max(0,(g.age-1)/.4);
        const sx=226+(x+9-226)*u, sy=118-25*u;
        sword(p,sx,sy,-.87,1.45-.45*u);spark(p,sx+31,sy-38,4,mint);
      }
    }
    if(won)ribbon(p,'CITY RESTORED',40,gold,2);
  }
  if(!won||g.age<.75)lifeBars(p,g);
  if(!g.film&&!won&&!reward&&g.combo>1&&g.t-g.lastHit<(act===1?1.4:6))
    ribbon(p,g.combo+' HIT COMBO'+(g.combo%3===0?' +1':''),146,g.combo%3===0?gold:mint);
  if(g.paused)ribbon(p,'PAUSED',64,white,2);
  else if(g.phase==='dead')ribbon(p,'DOWN AT ACT '+act,44,rose,2);
  else if(act===1&&g.action==='hurt'&&g.elapsed<.35)ribbon(p,'BUG HIT!',32,rose,2);
  else if(g.boxingRush){
    const cue=g.charging?(g.mustJump?'JUMP NOW':'COUNTER OR JUMP'):
      g.counterLost?'BLOCKED! GET READY':g.armored?'ARMORED BUG':'WAIT';
    ribbon(p,cue,32,g.charging?mint:gold,2);
    p.rect(200,51,80,4,navy);
    p.rect(201,52,R(78*g.boxClock/g.boxingWarning),2,g.charging?mint:gold);
    if(!low&&g.charging)for(let i=0;i<3;i++)
      p.rect(bx+20,by-7+i*6,6+R(charge*9),1,rose);
  }
  else if(act===2&&g.phase==='fight'){
    const again=g.cue==='strike'&&!g.film&&g.chain===1&&g.elapsed>=.44;
    const cue=again?'AGAIN!':g.cycleHit?'HIT!':g.cue==='strike'?'STRIKE':g.cue==='wait'?'WAIT':
      g.action==='dodge'?'DODGED':g.action==='block'?'BLOCK':'OUCH';
    ribbon(p,cue,32,cue==='STRIKE'?mint:gold,2);
    if(g.cue==='strike'&&!g.cycleHit){
      const timeLeft=1-g.age/(g.assist?4:1.3);
      p.rect(200,51,80,4,navy);p.rect(201,52,R(timeLeft*78),2,timeLeft<.35?rose:mint);
    }
  }
  return {x,lift};
};
})();
