import {encode,decode,bitAt,bitsToBytes,POINTS,CAPACITY} from '../lib/core.mjs';
import assert from 'node:assert/strict';
let seed=42;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
for(let i=0;i<150;i++){const msg=i%3===0?'こんにちは🌏':i%3===1?'https://asro.jp/room?id='+i:'x'.repeat(CAPACITY),a=encode(msg),n=i%11,seen=new Set;assert.deepEqual(bitsToBytes(POINTS.map((_,j)=>bitAt(a,j))),a);while(seen.size<n)seen.add(Math.floor(rnd()*a.length));for(const j of seen)a[j]^=1+Math.floor(rnd()*255);const d=decode(a);assert.equal(d.text,msg);assert.equal(d.corrected,n)}
assert.throws(()=>encode('x'.repeat(58)));assert.throws(()=>decode(new Uint8Array(85)));assert.equal(decode(encode('')).text,'');console.log('150 RS trials and boundary checks passed');
