// Render ep4 Linux CPU canvas2d. Uso: node render.mjs [frames|full]
import http from 'http'; import fs from 'fs'; import path from 'path';
import { spawn } from 'child_process';
import { chromium } from 'playwright-core';
const ROOT = process.cwd(); const MODE = process.argv[2] || 'frames';
const CHROME = process.env.CHROME_PATH || undefined;
const TYPES = { '.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf' };
const server = await new Promise(res => {
  const s = http.createServer((q,r)=>{
    let f = decodeURIComponent(q.url.split('?')[0]); if (f==='/') f='/web/ep04.html';
    fs.readFile(path.join(ROOT,f),(e,d)=>{ if(e){r.writeHead(404);r.end();return;}
      r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'}); r.end(d); });
  }); s.listen(0,'127.0.0.1',()=>res(s));
});
const port = server.address().port;
const browser = await chromium.launch({ executablePath: CHROME, args:['--headless=new','--no-sandbox'] });
const page = await browser.newPage({ viewport:{width:1080,height:1920} });
page.on('pageerror', e=>console.error('PAGEERROR:',e.message));
await page.goto(`http://127.0.0.1:${port}/web/ep04.html`);
await page.waitForFunction(()=>window.ready===true,null,{timeout:30000});
await page.evaluate(()=>document.fonts.ready);
const tl = await page.evaluate(()=>window.TIMELINE);
console.log(`TIMELINE ${tl.total_dur}s ${tl.total_frames} frames`);
const thumb = await page.evaluate(()=>{ window.drawThumb();
  return document.getElementById('c').toDataURL('image/png').split(',')[1]; });
fs.writeFileSync(path.join(ROOT,'thumb-ep04.png'),Buffer.from(thumb,'base64'));
console.log('THUMB_OK');
async function grab(f){
  const b64 = await page.evaluate(idx=>{ window.renderFrame(idx);
    const u=document.getElementById('c').toDataURL('image/jpeg',0.92); return u.slice(u.indexOf(',')+1); },f);
  return Buffer.from(b64,'base64');
}
const keyMap = new Map();
for (const [name,[a,b]] of Object.entries(tl.beats)){
  keyMap.set(Math.floor((a+1.6)*30),`frames-check/${name}-a.jpg`);
  keyMap.set(Math.floor(((a+b)/2+0.8)*30),`frames-check/${name}-b.jpg`);
}
keyMap.set(Math.floor((tl.total_dur-1.0)*30),'frames-check/final.jpg');
if (MODE==='frames'){
  for (const [f,name] of [...keyMap.entries()].sort((x,y)=>x[0]-y[0])){
    fs.writeFileSync(path.join(ROOT,name),await grab(f)); console.log('KEY',name,f);
  }
  await browser.close(); server.close(); console.log('FRAMES_DONE'); process.exit(0);
}
const out = path.join(ROOT,'plantao-ep4-correr-v2.mp4');
const ff = spawn('ffmpeg',['-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','-',
  '-i',path.join(ROOT,'ep04_audio.wav'),'-map','0:v:0','-map','1:a:0',
  '-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',
  '-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',out],
  {stdio:['pipe','ignore','pipe']});
let err=''; ff.stderr.on('data',d=>err+=d);
ff.stdin.on('error',e=>console.error('FF_STDIN',e.message,err.slice(-1500)));
const t0=Date.now();
for (let f=0;f<tl.total_frames;f++){
  const buf=await grab(f);
  if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
  if((f+1)%450===0||f===tl.total_frames-1)
    console.log(`frame ${f+1}/${tl.total_frames} ${((f+1)/((Date.now()-t0)/1000)).toFixed(1)}fps`);
}
ff.stdin.end();
const code=await new Promise(r=>ff.on('close',r));
await browser.close(); server.close();
if(code!==0){console.error('FFMPEG_FAILED',err.slice(-1500));process.exit(code);}
console.log('FULL_RENDER_DONE',Date.now()-t0,'ms',out);
