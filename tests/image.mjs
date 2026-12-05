import {encode,decode,POINTS,MARKERS,bitAt} from '../lib/core.mjs';
import {scanImageData,homography,project} from '../lib/scanner.mjs';
const clock=()=>performance.now();
const assert=(x,msg)=>{if(!x)throw Error(msg)};
let seed=48271;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function render(text,{angle=0,perspective=0,blur=0,noise=0,damage=0,logo=false,blank=false}={}){const w=480,h=480,data=new Uint8ClampedArray(w*h*4),g=new Uint8Array(w*h).fill(255),a=encode(text),cos=Math.cos(angle),sin=Math.sin(angle),corners=MARKERS.map(([x,y])=>{const u=x*cos-y*sin,v=x*sin+y*cos;const d=1+perspective*(x/300+y/600);return [240+.56*u/d,240+.56*v/d]});const H=homography(MARKERS,corners),inv=homography(corners,MARKERS);
const centers=POINTS.flatMap((p,i)=>!blank&&bitAt(a,i)?[[...p,5.5,i]]:[]).concat(blank?[]:MARKERS.map(p=>[...p,16,-1]));
if(logo&&!blank)centers.push([0,0,30,-1]);
let removed=0;
for(const [x,y,r,i] of centers){if(i>=0&&damage&&x>0&&y>0&&removed<damage){removed++;continue}const [cx,cy]=project(H,x,y);const rr=Math.ceil(r*1.1+3);for(let py=Math.max(0,Math.floor(cy-rr));py<Math.min(h,cy+rr);py++)for(let px=Math.max(0,Math.floor(cx-rr));px<Math.min(w,cx+rr);px++){const [u,v]=project(inv,px+.5,py+.5);if((u-x)**2+(v-y)**2<=r*r)g[py*w+px]=0}}
let f=g;for(let k=0;k<blur;k++){f=new Uint8Array(g.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(x+i>=0&&x+i<w&&y+j>=0&&y+j<h){s+=g[(y+j)*w+x+i];n++}f[y*w+x]=s/n}g.set(f)}
for(let i=0;i<g.length;i++){let v=Math.max(0,Math.min(255,g[i]+(random()-.5)*noise));data[i*4]=data[i*4+1]=data[i*4+2]=v;data[i*4+3]=255}return {width:w,height:h,data}}
const results={};const cases=[['rotation',24,i=>({angle:i*Math.PI/12,logo:i%2===0})],['perspective',12,i=>({angle:i*.41,perspective:.15+i*.012,logo:i%2===0})],['blur',10,i=>({angle:i*.58,blur:1})],['noise',10,i=>({angle:i*.58,noise:100})],['partial',10,i=>({angle:i*.58,damage:6})],['negative',12,i=>({blank:true,noise:i*12})]];
for(const [name,n,opts] of cases){let pass=0,wrong=0,ms=0;for(let i=0;i<n;i++){const msg=i%2?'こんにちは🌏':'https://asro.jp/room/abc'+i;const img=render(msg,opts(i)),start=clock(),r=scanImageData(img);ms+=clock()-start;if(name==='negative'?!r:r?.text===msg)pass++;else if(r)wrong++}results[name]={pass,n,wrong,meanMs:Math.round(ms/n*10)/10}}console.log(JSON.stringify(results,null,2)); if(Object.values(results).some(x=>x.pass!==x.n))process.exitCode=1;