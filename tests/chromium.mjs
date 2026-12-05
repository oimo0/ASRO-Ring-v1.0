import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const chrome=process.argv[2]||'google-chrome',profile=await mkdtemp(join(tmpdir(),'room-ring-'));
const proc=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--remote-debugging-port=9222','--user-data-dir='+profile,'http://127.0.0.1:8000/tests/browser.html'],{stdio:['ignore','ignore','ignore']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;
try {
  let page;
  for(let i=0;i<100;i++){try{const pages=await (await fetch('http://127.0.0.1:9222/json/list')).json();page=pages.find(p=>p.type==='page'&&p.url.includes('/tests/browser.html'));if(page)break}catch{}await sleep(200)}
  if(!page)throw Error('Chromium test tab not found');
  ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true})});
  let id=0;
  function evaluate(expression){return new Promise((resolve,reject)=>{const n=++id;const timeout=setTimeout(()=>{ws.removeEventListener('message',on);reject(Error('CDP timeout'))},5000);function on(e){const msg=JSON.parse(e.data);if(msg.id!==n)return;clearTimeout(timeout);ws.removeEventListener('message',on);msg.error?reject(Error(JSON.stringify(msg.error))):resolve(msg.result.result.value)}ws.addEventListener('message',on);ws.send(JSON.stringify({id:n,method:'Runtime.evaluate',params:{expression,returnByValue:true}}))})}
  let state;
  for(let i=0;i<240;i++){state=await evaluate("document.querySelector('#result')?.textContent");if(state?.startsWith('PASS')||state?.startsWith('FAIL'))break;await sleep(250)}
  console.log(state);if(state!=='PASS 48 browser image tests')throw Error('Browser suite did not pass: '+state);
} finally {ws?.close();proc.kill();await sleep(250);await rm(profile,{recursive:true,force:true}).catch(()=>{})}
