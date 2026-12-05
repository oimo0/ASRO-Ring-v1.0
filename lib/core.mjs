export const VERSION=1, CAPACITY=57, SIZE=600, N=85, K=65, PARITY=20, DOT=5.5;
export const MARKERS=[[-190,-190],[190,-190],[190,190],[-190,190]];
export const POINTS=Array.from({length:10},(_,r)=>Array.from({length:32+8*r},(_,j)=>{const a=2*Math.PI*j/(32+8*r);return [(70+19*r)*Math.cos(a),(70+19*r)*Math.sin(a)]})).flat();
const exp=new Uint8Array(512), log=new Uint8Array(256); for(let i=0,x=1;i<255;i++){exp[i]=x;log[x]=i;x<<=1;if(x&256)x^=0x11d;}for(let i=255;i<512;i++)exp[i]=exp[i-255];
function mul(a,b){return a&&b?exp[log[a]+log[b]]:0}
function div(a,b){if(!b)throw Error("GF divide by zero");return a?exp[log[a]+255-log[b]]:0}
function evalPoly(a,x){let v=0;for(const c of a)v=mul(v,x)^c;return v}
function parity(data){let g=[1];for(let i=0;i<PARITY;i++){const h=new Uint8Array(g.length+1);for(let j=0;j<g.length;j++){h[j]^=g[j];h[j+1]^=mul(g[j],exp[i])}g=Array.from(h)}const out=new Uint8Array(N);out.set(data);for(let i=0;i<K;i++){const c=out[i];if(c)for(let j=1;j<g.length;j++)out[i+j]^=mul(c,g[j])}out.set(data);return out}
function gfSolve(a){let n=a.length;for(let i=0;i<n;i++){let p=i;while(p<n&&!a[p][i])p++;if(p===n)throw Error("singular");[a[i],a[p]]=[a[p],a[i]];let z=a[i][i];for(let j=i;j<=n;j++)a[i][j]=div(a[i][j],z);for(let k=0;k<n;k++)if(k!==i){z=a[k][i];for(let j=i;j<=n;j++)a[k][j]^=mul(z,a[i][j])}}return a.map(r=>r[n])}
function correct(input){if(input.length!==N)throw Error("length");const a=Uint8Array.from(input), s=Array.from({length:PARITY},(_,i)=>evalPoly(a,exp[i]));if(!s.some(Boolean))return {bytes:a,corrected:0};let C=[1],B=[1],L=0,m=1,b=1;for(let n=0;n<PARITY;n++){let d=s[n];for(let i=1;i<=L;i++)d^=mul(C[i]||0,s[n-i]);if(!d){m++;continue}const T=C.slice(),q=div(d,b);for(let j=0;j<B.length;j++)C[j+m]=(C[j+m]||0)^mul(q,B[j]);if(2*L<=n){L=n+1-L;B=T;b=d;m=1}else m++}if(L>PARITY/2||L===0)throw Error("uncorrectable");let positions=[],xs=[];for(let p=0;p<N;p++){const e=N-1-p,x=exp[(255-e)%255];if(!evalPoly(C.slice(0,L+1).reverse(),x)){positions.push(p);xs.push(e)}}if(positions.length!==L)throw Error("locator");const mat=Array.from({length:L},(_,i)=>[...xs.map(e=>exp[(e*i)%255]),s[i]]);const mag=gfSolve(mat);positions.forEach((p,i)=>a[p]^=mag[i]);if(s.some((_,i)=>evalPoly(a,exp[i])))throw Error("syndrome");return {bytes:a,corrected:L}}
function crc(a){let c=0xffffffff;for(const v of a){c^=v;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function utf8(s){return Uint8Array.from(encodeURIComponent(s).match(/%[0-9A-F]{2}|./g)?.map(x=>x[0]==="%"?parseInt(x.slice(1),16):x.charCodeAt(0))||[])}
function fromUtf8(a){return decodeURIComponent(Array.from(a,x=>"%"+x.toString(16).padStart(2,"0")).join(""))}
function encode(text){const p=utf8(text);if(p.length>CAPACITY)throw Error("最大57 UTF-8バイト");const a=new Uint8Array(K);a.set([82,82,VERSION,p.length]);a.set(p,4);new DataView(a.buffer).setUint32(61,crc(a.subarray(0,61)));return parity(a)}
function decode(input){const {bytes:a,corrected}=correct(input);if(a[0]!==82||a[1]!==82||a[2]!==VERSION||a[3]>CAPACITY||new DataView(a.buffer).getUint32(61)!==crc(a.subarray(0,61)))throw Error("invalid Room Ring");if(a.subarray(4+a[3],61).some(Boolean))throw Error("padding");return {text:fromUtf8(a.subarray(4,4+a[3])),bytes:a[3],corrected}}
function bitAt(a,i){const j=(i*137)%680;return (a[j>>3]>>(7-(j&7)))&1}
function bitsToBytes(bits){const a=new Uint8Array(N);bits.forEach((v,i)=>{const j=i*137%680;if(v)a[j>>3]|=1<<(7-(j&7))});return a}
export {encode,decode,utf8,bitAt,bitsToBytes};
