/*
 * Pixel City scenery for the tiny profile game.
 * 480 × 160 logical pixels, nearest-neighbour scale only.
 * Drawn through the caller's p.rect/line/dot/ellipse/poly primitives.
 */
(function (root) {
  'use strict';

  function drawCity(p, state) {
    const act = Math.max(1, Math.min(3, state.act | 0));
    const t = Number.isFinite(state.t) ? state.t : 0;
    const day = Boolean(state.day);
    const dateSeed = Number.isFinite(state.dateSeed) ? state.dateSeed | 0 : 0;
    const weather = state.weather || 'rain';
    const lights = Math.max(0, Math.min(9, state.lights | 0));
    const won = Boolean(state.won);
    const c = {
      ink:'#080d20', deep:'#101630', night:'#182344', mid:'#243252', blue:'#34476a',
      haze:'#514c78', plum:'#765273', rose:'#bd7180', glow:'#f5b878', gold:'#ffd58b',
      cream:'#ffe7b5', teal:'#62d4c3', cyan:'#8ae5e0', roof:'#11182c', wall:'#1a2137',
      face:'#29314b', stone:'#4a536c', wet:'#19394c', water:'#102538', snow:'#dcecf0',
      white:'#fff1d5', shadow:'#0a1021', blueLight:'#536c99', moss:'#386975',
    };
    const rect=(x,y,w,h,col)=>p.rect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),col);
    const line=(x1,y1,x2,y2,col)=>p.line(Math.round(x1),Math.round(y1),Math.round(x2),Math.round(y2),col);
    const dot=(x,y,col)=>p.dot(Math.round(x),Math.round(y),col);
    const ellipse=(x,y,rx,ry,col)=>p.ellipse(Math.round(x),Math.round(y),Math.max(1,Math.round(rx)),Math.max(1,Math.round(ry)),col);
    const poly=(points,col)=>p.poly(points.map(([x,y])=>[Math.round(x),Math.round(y)]),col);
    const phase=(t*6)%1;
    const bob=(n,amount)=>Math.sin(t*1.55+n)*amount;

    // The sky keeps a shared palette and horizon, while each location frames
    // the beacon differently. The date seed changes moon phase and star map.
    const sky = day ? ['#718eaa','#9cb2b8','#d1b7a4','#e2a785'] : ['#090f28','#111b3d','#292c55','#614165'];
    const bands=day?['#396ea2','#4884b3','#568fc0','#69a5c9','#77b7d3','#92c7dc','#b2d8de','#e0d5c5','#ffcd9b','#f8b091']:['#111133','#181940','#232354','#2a306e','#3d377c','#57438d','#7c5096','#a05690','#de7286','#ffab83'];
    for(let y=0;y<100;y++){
      let j=Math.min(9,Math.floor(y/9));
      rect(0,y,480,1,bands[j]);
      if(j&&y%9<3)for(let x=y%2;x<480;x+=2+(y%9)*2)dot(x,y,bands[j-1]);
    }
    if (!day) {
      // Dithered night veil and a date-dependent moon phase.
      for(let i=0;i<85;i++)dot((i*283+dateSeed)%480,3+(i*i*31)%65,i%4?'#7379ba':'#bbb4ec');
      const moonX=72, moonY=34, phaseIndex=((dateSeed%8)+8)%8;
      for(let dy=-19;dy<20;dy++)for(let dx=-19;dx<20;dx++){
        const d=dx*dx+dy*dy;
        if(d<215 && (dx-6)**2+(dy+5)**2>140+phaseIndex*8)dot(moonX+dx,moonY+dy,d<185?'#fff3c8':'#ffca94');
        else if(d<355&&d>223&&(dx+dy)%3===0)dot(moonX+dx,moonY+dy,'#63589b');
      }
      // Date-indexed constellation shifts only at midnight, never randomly.
      const stars=[[18,24],[35,49],[111,16],[131,34],[167,21],[188,54],[224,15],[252,39],[279,23],[301,48],[330,18],[355,36],[386,12],[409,51],[438,27],[461,45]];
      const offset=((dateSeed%stars.length)+stars.length)%stars.length;
      stars.forEach((q,i)=>{ const x=(q[0]+offset*3)%475, y=q[1]; if(i%3===offset%3) {dot(x,y,c.cream);dot(x+1,y,c.gold);} else if(i%2===0) dot(x,y,c.blueLight); });
      for(let k=0;k<3;k++) {
        const sx=(260+k*61+offset*9)%472, sy=18+(k*13+offset*3)%36;
        dot(sx,sy,c.cream); line(sx-2,sy,sx+2,sy,c.cream); line(sx,sy-2,sx,sy+2,c.cream);
      }
    } else {
      // Soft stepped clouds. Their drift is discrete to preserve the pixel grid.
      const drift=Math.floor((t*6)%520);
      for(let i=0;i<3;i++) {
        const x=(drift+i*185)%560-65, y=28+i*12;
        rect(x,y,38,5,'#a5b7b4'); rect(x+8,y-4,18,5,'#b7c4bb'); rect(x+24,y+3,16,4,'#91a9ab');
      }
      ellipse(405,30,12,12,c.glow); ellipse(405,30,7,7,c.cream);
    }

    // Far ridge and river-mouth mist. The beacon is the narrative anchor.
    poly([[0,91],[28,78],[46,86],[70,72],[89,83],[119,75],[145,87],[178,70],[202,83],[231,74],[261,86],[292,69],[319,83],[347,76],[373,88],[408,71],[434,82],[459,73],[480,84],[480,132],[0,132]],day?'#53677a':'#252b4d');
    for(let x=0;x<480;x+=24) rect(x,91+(x%5),12,1,day?'#718491':'#39385f');
    // Two distant neighborhoods and lit rooftop masts.
    for(let i=0;i<53;i++){
      const x=i*10-7, h=(i*47+act*23)%29, y=74-h;
      const col=day?'#60869f':'#3e386c';
      rect(x,y,9,50,col);rect(x+2,y-3,4,4,col);
      if(i%5===0){line(x+4,y-16,x+4,y,col);dot(x+4,y-16,'#ff9290');}
      for(let k=0;k<7;k++)rect(x+1+3*(k%2),y+2+k*3,2,1,k%3?'#77659d':'#e99b91');
    }
    // Act-specific skyline blocks, all grounded at y=126.
    const buildings = act===1
      ? [[0,86,45,40],[42,76,41,50],[82,91,34,35],[115,70,46,56],[158,83,36,43],[192,74,49,52],[238,90,38,36],[272,77,45,49],[315,86,38,40],[349,69,42,57],[389,82,49,44],[436,73,44,53]]
      : act===2
      ? [[0,81,40,45],[35,91,37,35],[67,74,50,52],[114,83,38,43],[149,68,45,58],[191,88,42,38],[228,76,39,50],[264,88,42,38],[302,72,47,54],[346,84,43,42],[386,70,49,56],[432,82,48,44]]
      : [[0,89,45,37],[41,78,41,48],[78,88,47,38],[122,72,43,54],[162,82,41,44],[200,68,43,58],[240,80,47,46],[284,72,43,54],[324,85,43,41],[364,68,45,58],[406,77,42,49],[445,86,35,40]];
    buildings.forEach(([x,y,w,h],i)=>{
      rect(x,y,w,h,c.deep); rect(x+2,y+2,w-4,h-2,i%3===0?'#1b2442':'#202744');
      rect(x+Math.floor(w/2)-2,y-4,5,4,c.deep);
      if(i%3===1){poly([[x+2,y+8],[x+w/2,y-1],[x+w-2,y+8]],'#303455');rect(x+5,y+8,w-10,2,c.plum);}
      rect(x+1,y,w-2,1,day?'#a6c7d1':'#77649b');
      rect(x+w-8,y+2,7,h-2,'#171a37');
      for(let yy=y+9;yy<124;yy+=11)rect(x+1,yy,w-2,1,'#313254');
      if(i%3===2){rect(x+3,y+4,2,22,'#8e6ed2');rect(x+4,y+4,1,21,'#66c1ce');}
      if(i%4===2){rect(x+w-8,y+6,3,9,c.roof);rect(x+w-11,y+5,9,2,c.blue);}
      for(let wy=y+12;wy<126;wy+=11) for(let wx=x+7;wx<x+w-5;wx+=10) {
        const lit=((i*7+wx*3+Math.floor(wy/11)*5+dateSeed)%11)<(2+lights*.75);
        if(lit){ rect(wx,wy,4,5,((wx+wy+i)%4===0)?c.teal:(day?'#eac98b':c.glow)); rect(wx,wy,1,1,c.cream); }
        else {rect(wx,wy,4,5,'#11182c');}
        rect(wx,wy+2,4,1,'#27213d');
      }
    });

    // A compact pagoda silhouette on the first and third vista.
    const pgx=act===3?241:36, pgy=66;
    rect(pgx+9,pgy,18,58,c.roof); rect(pgx+5,pgy+9,26,2,c.glow);
    poly([[pgx,pgy+10],[pgx+18,pgy+2],[pgx+36,pgy+10],[pgx+32,pgy+12],[pgx+18,pgy+7],[pgx+4,pgy+12]],'#343555');
    poly([[pgx+4,pgy+27],[pgx+18,pgy+20],[pgx+32,pgy+27],[pgx+29,pgy+29],[pgx+18,pgy+25],[pgx+7,pgy+29]],'#343555');
    rect(pgx+14,pgy+13,8,10,c.glow); rect(pgx+14,pgy+31,8,12,c.teal); rect(pgx+14,pgy+49,8,18,'#10162a');
    rect(pgx+17,pgy-5,2,8,c.gold); dot(pgx+18,pgy-7,c.cream);

    // Signal route. Its broken/repaired segments tell the story at a glance.
    const routeY=111;
    for(let x=8;x<473;x+=22){
      const active=won||x<75+lights*42;
      const col=active?((x%3===0)?c.teal:c.gold):'#39415c';
      rect(x,routeY,13,2,col);
      if(active && ((x+dateSeed)%4===0)){ dot(x+6,routeY-3,c.cream); }
    }
    // Long cables and suspension lamps at the Act 2 crossing.
    if(act===2){
      line(48,93,431,91,c.blueLight); line(50,94,430,94,'#131b32');
      for(let x=61;x<430;x+=39){line(x,93,x+10,110,c.blueLight);line(x+10,110,x+39,94,'#303b5b');dot(x+10,111,c.glow);}
      rect(42,89,8,35,c.roof);rect(430,89,8,35,c.roof);rect(39,87,14,3,c.teal);rect(427,87,14,3,c.teal);
    }

    // Act-specific beacon, broken during the fights and bright after victory.
    const bx=act===1?443:act===2?240:402, by=act===3?75:64;
    const beaconOn=won||(act===2&&lights>=6);
    rect(bx-5,by+19,11,48,c.roof); rect(bx-9,by+17,19,4,c.blueLight);
    rect(bx-7,by+5,15,14,c.deep); poly([[bx-10,by+6],[bx,by-3],[bx+10,by+6]],c.plum);
    rect(bx-3,by+7,6,8,beaconOn?c.gold:'#615472');
    dot(bx,by+10,beaconOn?c.white:'#8d7891');
    if(beaconOn){ellipse(bx,by+11,18,14,day?'#e6ad72':'#b77a72');ellipse(bx,by+11,11,9,c.glow);rect(bx-3,by+8,6,6,c.white);}

    // Canal and reflections sit behind the walkable foreground.
    rect(0,124,480,17,c.water); rect(0,125,480,2,day?'#547d88':'#28536a');
    for(let i=0;i<16;i++){
      const x=(i*37+Math.floor(t*15))%480, y=128+(i*7)%11;
      const w=7+(i%4)*3;
      rect(x,y,w,1,((i+dateSeed)%3===0)?'#5ca9a0':'#2d6170');
      if((i+lights)%4===0) rect((x+5)%480,y+2,w>>1,1,c.glow);
    }
    // Storefronts and the lit stone path frame the battle space.
    const shopX=act===1?12:act===2?12:22;
    rect(shopX,111,54,27,c.roof); rect(shopX+3,114,48,22,'#242843');
    rect(shopX+1,109,52,4,c.plum); rect(shopX+7,118,21,12,c.glow); rect(shopX+9,120,17,8,'#694860');
    rect(shopX+33,117,12,21,c.deep); rect(shopX+35,120,8,11,c.teal);
    for(let x=shopX+9;x<shopX+47;x+=8) dot(x,116,c.cream);
    // Central lanterns lead from street to bridge/plaza.
    [82,180,278,376].forEach((x,i)=>{
      rect(x,116,2,18,c.roof); rect(x-3,112,8,7,c.deep); rect(x-2,113,6,5,(i<lights||won)?c.gold:'#64718a');
      if(i<lights||won) dot(x,115,c.white);
    });

    // Strong ground plane with perspective tile paths and explicit contact line.
    rect(0,139,480,21,'#182238');
    poly([[0,139],[480,139],[480,160],[0,160]],act===3?'#252941':act===2?'#1c293e':'#20253a');
    line(0,139,480,139,c.stone);
    for(let y=145;y<160;y+=7){
      line(0,y,480,y,(y%2)?'#30364c':'#292f46');
      const shift=(y*3)%36;
      for(let x=-shift;x<480;x+=36) line(x,y,x+8,y+6,'#384054');
    }
    // Wet paving catches the beacon with readable broken reflections.
    const reflect=[0,1,2,3,4,5,6,7,8];
    reflect.forEach(i=>{
      const x=(bx-35+i*8), y=142+(i%3)*4;
      rect(x,y,6+(i%3)*4,1,beaconOn?(i%2?c.gold:c.teal):'#315166');
    });
    if(weather==='snow'){
      for(let i=0;i<16;i++){
        const x=(i*31+Math.floor(t*(7+i%4)))%480, y=139+(i*5)%20;
        rect(x,y,3+(i%3),1,c.snow);
      }
    }

    // Rooftop cables make the city feel inhabited and connect the route.
    line(0,103,72,97,'#48516c'); line(72,97,122,103,'#48516c');
    line(310,95,371,99,'#48516c'); line(371,99,480,92,'#48516c');
    for(let x=22;x<72;x+=17) dot(x,100,c.teal);
    for(let x=331;x<371;x+=19) dot(x,97,c.gold);
    // Tiny lit banners mark the three neighborhoods.
    const flagX=act===1?193:act===2?287:111;
    line(flagX,79,flagX,102,c.roof); rect(flagX+1,81,17,10,c.teal); rect(flagX+3,83,13,6,'#172442');
    rect(flagX+5,85,2,2,c.gold);rect(flagX+9,85,2,2,c.cream);rect(flagX+13,85,2,2,c.gold);

    // Atmospheric cloud bands move at different rates. Snow and rain cross
    // both skyline and street on the same logical pixel grid.
    if(weather==='cloud'||weather==='storm'||weather==='rain'||weather==='snow'){
      for(let i=0;i<4;i++){
        const x=(Math.floor(t*(weather==='storm'?10:4))+i*137)%560-50, y=19+(i*19)%51;
        const col=weather==='storm'?'#39425d':day?'#9aabb0':'#202b49';
        rect(x,y,36,4,col);rect(x+7,y-3,18,4,col);rect(x+29,y+2,17,3,col);
      }
    }
    const count=weather==='storm'?95:weather==='rain'?64:weather==='snow'?62:weather==='cloud'?4:0;
    for(let i=0;i<count;i++){
      const speed=weather==='snow'?7+(i%4):weather==='storm'?28+(i%9):17+(i%7);
      const x=(i*47+500-Math.floor(t*speed*1.25)%500)%500-10;
      const y=(i*29+Math.floor(t*speed*3))%164-8;
      if(weather==='snow'){
        const sz=i%5===0?3:2;
        rect(x,y,sz,sz,c.snow); if(i%4===0) dot(x-1,y+1,c.white);
      } else if(weather==='rain'||weather==='storm'){
        const len=weather==='storm'?5+(i%4):3+(i%3);
        line(x,y,x-2,y+len,((i%4===0)?c.cyan:'#6ba6bd'));
        if(i%7===0) dot(x+2,y+len+2,'#8ab8bc');
      } else {
        const x2=(x+18)%480; dot(x2,y,c.blueLight);
      }
    }
    if(weather==='storm'){
      const flash=((Math.floor(t*2)+dateSeed)%11===0);
      if(flash){poly([[326,20],[319,36],[328,34],[321,51],[338,31],[330,33]],c.cream);}
    }

    // Foreground cables and strings of lanterns frame the play area.
    for(const side of [0,1]){
      const at=x=>side?479-x:x;
      for(let i=0;i<102;i++){
        let y=30+Math.floor(26*Math.sin(i/52));
        if(side===0)y+=12;
        dot(at(i),y,c.ink);
        if(i%21===9){
          rect(at(i),y,1,6,c.ink);
          ellipse(at(i),y+8,3,5,'#991953');
          rect(at(i)-2,y+5,5,7,'#f56a66');
          rect(at(i)-1,y+6,3,5,c.gold);
          rect(at(i)-2,y+3,5,2,c.ink);rect(at(i)-2,y+12,5,2,c.ink);
        }
      }
      const col='#0f102b';
      rect(at(6),18,4,121,col);rect(at(6)-9,24,22,3,col);
      for(let i=0;i<11;i++)rect(at(i*2),146+i%6,2+i,1,i%3?c.moss:'#d1708d');
    }
    if(act===2){
      for(const x of [34,442]){
        rect(x-6,42,12,97,c.ink);rect(x-4,45,2,94,c.blueLight);rect(x-8,40,16,4,c.teal);
        rect(x-2,33,4,7,c.gold);
      }
      for(let x=34;x<=442;x++){
        let y=46+Math.round(43*(1-((x-238)/204)**2));
        rect(x,y,1,3,c.ink);dot(x,y,lights>=6?c.gold:c.teal);
        if(x%14===0)line(x,y+3,x,114,c.blue);
      }
    }
    // Victory reads as a physical response by the entire world.
    if(won){
      for(let i=0;i<8;i++){
        const x=(i*59+Math.floor(t*11))%480, y=73+(i%3)*14;
        rect(x,y,3,3,(i%2)?c.gold:c.teal); rect(x+5,y-4,2,2,c.cream);
        if(i%2===0) line(x,y,x+12,y-3,'#527a8a');
      }
      ellipse(245,91,31,2,'#376174');
      for(let x=218;x<278;x+=12) rect(x,91,5,1,c.teal);
    }
  }

  root.drawCity = drawCity;
})(typeof globalThis !== 'undefined' ? globalThis : this);
