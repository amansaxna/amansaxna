import { deflateSync } from 'node:zlib';

function rgb(color) { return [(color >>> 16) & 255, (color >>> 8) & 255, color & 255]; }

function buildPalette(frames, width, height) {
  const hist = new Map();
  const stride = Math.max(1, Math.floor((width * height * frames.length) / 5_000_000));
  for (let fi = 0; fi < frames.length; fi++) {
    const frame = frames[fi];
    for (let i = (fi % stride) * 3; i < frame.length; i += stride * 3) {
      const c = frame[i] >>> 0;
      const r = (c >>> 16) & 255, g = (c >>> 8) & 255, b = c & 255;
      const key = ((r >>> 3) << 10) | ((g >>> 3) << 5) | (b >>> 3);
      let h = hist.get(key);
      if (!h) hist.set(key, h = {r:0,g:0,b:0,n:0});
      h.r += r; h.g += g; h.b += b; h.n++;
    }
  }
  let boxes = [[...hist.entries()].map(([key,h]) => ({key,r:h.r/h.n,g:h.g/h.n,b:h.b/h.n,n:h.n}))];
  const range = box => {
    let lo=[255,255,255], hi=[0,0,0];
    for(const c of box) { const v=[c.r,c.g,c.b]; for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);} }
    return hi.map((v,i)=>v-lo[i]);
  };
  // Reserve index 255 for pixels that stay unchanged between frames.
  while (boxes.length < 255) {
    let best=-1, channel=0, score=-1;
    for(let i=0;i<boxes.length;i++) if(boxes[i].length>1){
      const rs=range(boxes[i]); const ch=rs.indexOf(Math.max(...rs)); const value=rs[ch]*Math.log2(boxes[i].length+1);
      if(value>score){score=value;best=i;channel=ch;}
    }
    if(best<0) break;
    const box=boxes[best], prop=['r','g','b'][channel];
    box.sort((a,b)=>a[prop]-b[prop]);
    const total=box.reduce((n,c)=>n+c.n,0); let sum=0,cut=1;
    for(;cut<box.length;cut++){sum+=box[cut-1].n;if(sum>=total/2)break;}
    boxes.splice(best,1,box.slice(0,cut),box.slice(cut));
  }
  const palette=[];
  for(const box of boxes){const n=box.reduce((a,c)=>a+c.n,0);palette.push([0,1,2].map(k=>Math.round(box.reduce((a,c)=>a+c[['r','g','b'][k]]*c.n,0)/n)));}
  while(palette.length<256) palette.push(palette.at(-1) ?? [0,0,0]);
  const cube=new Uint8Array(32768);
  for(let key=0;key<32768;key++){
    const r=((key>>>10)&31)*8+4,g=((key>>>5)&31)*8+4,b=(key&31)*8+4;let bi=0,bd=Infinity;
    for(let i=0;i<255;i++){const p=palette[i],d=(r-p[0])**2+(g-p[1])**2+(b-p[2])**2;if(d<bd){bd=d;bi=i;}}
    cube[key]=bi;
  }
  return {palette,cube};
}

function indexFrame(frame,width,height,cube){
  const out=new Uint8Array(width*height);
  for(let i=0;i<out.length;i++){const c=frame[i]>>>0;out[i]=cube[(((c>>>16)&255)>>>3)<<10|(((c>>>8)&255)>>>3)<<5|(c&255)>>>3];}
  return out;
}

function lzw(pixels){
  const CLEAR=256,END=257;let size=9,next=258,dict=new Map();const bytes=[];let acc=0,bits=0;
  const put=code=>{acc|=code<<bits;bits+=size;while(bits>=8){bytes.push(acc&255);acc>>>=8;bits-=8;}};
  put(CLEAR);
  let prefix=pixels[0]??0;
  for(let i=1;i<pixels.length;i++){
    const sym=pixels[i],key=(prefix<<8)|sym,found=dict.get(key);
    if(found!==undefined){prefix=found;continue;}
    put(prefix);
    // The decoder constructs its dictionary one emitted code later.
    if(next<4096){dict.set(key,next++);if(next>(1<<size)&&size<12)size++;}
    else{put(CLEAR);dict.clear();size=9;next=258;}
    prefix=sym;
  }
  put(prefix);if(next===(1<<size)&&size<12)size++;put(END);if(bits)bytes.push(acc&255);return Buffer.from(bytes);
}
function subBlocks(bytes){const out=[];for(let i=0;i<bytes.length;i+=255){const n=Math.min(255,bytes.length-i);out.push(Buffer.from([n]),bytes.subarray(i,i+n));}out.push(Buffer.from([0]));return Buffer.concat(out);}
function u16(n){return Buffer.from([n&255,(n>>>8)&255]);}

export function encodeGif(frames,width,height,delayCS=10){
  if(!frames.length||width<1||height<1||width>65535||height>65535)throw new Error('Invalid frame dimensions');
  if(frames.some(f=>f.length!==width*height))throw new Error('Each frame must contain width*height RGB integers');
  const {palette,cube}=buildPalette(frames,width,height),W=width,H=height;
  const out=[Buffer.from('GIF89a'),u16(W),u16(H),Buffer.from([0xf7,0,0]),Buffer.from(palette.flat())];
  out.push(Buffer.from([0x21,0xff,0x0b]),Buffer.from('NETSCAPE2.0'),Buffer.from([3,1,0,0,0]));
  let previous=null;
  for(let fi=0;fi<frames.length;fi++){
    const indexed=indexFrame(frames[fi],width,height,cube);let x0=0,y0=0,x1=width-1,y1=height-1;
    if(previous){x0=width;y0=height;x1=-1;y1=-1;for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=y*width+x;if(indexed[i]!==previous[i]){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;}}}
    if(x1<0){x0=0;y0=0;x1=0;y1=0;}
    out.push(Buffer.from([0x21,0xf9,4,0x05]),u16(delayCS),Buffer.from([255,0]));
    out.push(Buffer.from([0x2c]),u16(x0),u16(y0),u16((x1-x0+1)),u16((y1-y0+1)),Buffer.from([0]));
    const cropW=x1-x0+1,cropH=y1-y0+1,expanded=new Uint8Array(cropW*cropH);let p=0;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const i=y*width+x;expanded[p++]=previous&&indexed[i]===previous[i]?255:indexed[i];
    }
    const compressed=lzw(expanded);out.push(Buffer.from([8]),subBlocks(compressed));previous=indexed;
  }
  out.push(Buffer.from([0x3b]));return Buffer.concat(out);
}

function crc32(buffer){let c=0xffffffff;for(const b of buffer){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(type,data){const name=Buffer.from(type),len=Buffer.alloc(4);len.writeUInt32BE(data.length);const payload=Buffer.concat([name,data]);const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(payload));return Buffer.concat([len,payload,crc]);}
export function encodePng(frame,width,height){
  if(frame.length!==width*height)throw new Error('Frame length must match dimensions');const W=width,H=height,raw=Buffer.alloc((W*3+1)*H);let q=0;
  for(let y=0;y<height;y++){raw[q++]=0;for(let x=0;x<width;x++){const c=frame[y*width+x]>>>0,r=c>>>16&255,g=c>>>8&255,b=c&255;{raw[q++]=r;raw[q++]=g;raw[q++]=b;}}}
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
