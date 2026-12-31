// A tiny integer raster shared by the game canvas and the offline film.
globalThis.Pixels = class Pixels {
  constructor() {
    const data = this.data = new Uint32Array(960*320);
    const lut = Object.create(null);
    const rgb = c => typeof c==='number'?c:(lut[c]??=parseInt(c.slice(1),16));
    this.texel=(x,y,c)=>{if(x>=0&&y>=0&&x<960&&y<320)data[y*960+x]=c;};
    const dot = this.dot = (x,y,c) => {
      x=Math.round(x); y=Math.round(y);
      if (x>=0 && y>=0 && x<480 && y<160) {
        const i=x*2+y*1920;
        data[i]=data[i+1]=data[i+960]=data[i+961]=rgb(c);
      }
    };
    const rect = this.rect = (x,y,w,h,c)=>{
      const ink=rgb(c), x0=Math.max(0,Math.round(x)), x1=Math.min(480,Math.round(x+w));
      if(x1<=x0)return;
      for(let k=Math.max(0,Math.round(y));k<Math.min(160,Math.round(y+h));k++)
        for(let j=0;j<2;j++)data.fill(ink,(2*k+j)*960+2*x0,(2*k+j)*960+2*x1);
    };
    this.line=(x,y,u,v,c)=>{
      let n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;
      for(let j=0;j<=n;j++)dot(x+(u-x)*j/n,y+(v-y)*j/n,c);
    };
    this.ellipse=(x,y,a,b,c)=>{
      for(let i=-Math.floor(b);i<=b;i++){
        const d=Math.round(a*Math.sqrt(1-i*i/(b*b||1)));
        rect(Math.round(x)-d,Math.round(y)+i,2*d+1,1,c);
      }
    };
    this.poly=(pts,c)=>{
      const ys=pts.map(v=>v[1]);
      for(let j=Math.ceil(Math.min(...ys));j<=Math.max(...ys);j++){
        let xs=[];
        pts.forEach(([x,y],i)=>{
          const [u,v]=pts[(i+1)%pts.length];
          if((y<=j)!=(v<=j))xs.push(x+(u-x)*(j-y)/(v-y));
        });
        xs.sort((a,b)=>a-b);
        for(let i=1;i<xs.length;i+=2)rect(xs[i-1],j,xs[i]-xs[i-1]+1,1,c);
      }
    };
    this.text=(s,x,y,c,scale=1,center=true)=>{
      const start=Math.round(x-(center?(s.length*6-1)*scale/2:0));
      [...s.toUpperCase()].forEach((ch,i)=>{
        const glyph=font[ch];
        if(glyph)for(let a=0;a<5;a++)for(let b=0;b<7;b++)
          if(glyph[a]&(1<<b))rect(start+(6*i+a)*scale,y+b*scale,scale,scale,c);
      });
    };
  }
};
const font=Object.fromEntries([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?/-+.'].map((key,i)=>[key,
  '7e1111117e 7f49494936 3e41414122 7f4141221c 7f49494941 7f09090901 3e41495172 7f0808087f 00417f4100 204040403f 7f08142241 7f40404040 7f020c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 4649494931 01017f0101 3f4040403f 1f2040201f 7f2018207f 6314081463 0304780403 6151494543 3e5149453e 00427f4000 4261514946 2141454b31 1814127f10 2745454539 3c4a494930 0171090503 3649494936 064949291e 00005f0000 0201510906 2010080402 0808080808 08083e0808 0000600000'.split(' ')[i].match(/../g).map(x=>parseInt(x,16))]));
