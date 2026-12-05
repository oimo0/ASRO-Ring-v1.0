import {scanImageData} from './lib/scanner.mjs';
self.onmessage=e=>{const {id,width,height,buffer}=e.data;try{const result=scanImageData({width,height,data:new Uint8ClampedArray(buffer)});self.postMessage({id,result})}catch(e){self.postMessage({id,error:e.message})}};
