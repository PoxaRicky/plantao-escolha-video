// node render.mjs <outdir> "0-10,40,55"   (RESUME=1 skips existing frames)
import { chromium } from 'playwright'; import fs from 'fs'; import { serve, CHROME, ARGS } from './serve.mjs';
const [,, out = 'frames', spec = '0-1287'] = process.argv;
const frames = []; for (const part of spec.split(',')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= (b ?? a); f++) frames.push(f); }
fs.mkdirSync(out, { recursive: true });
const s = await serve(process.cwd() + '/web'); const port = s.address().port;
const b = await chromium.launch({ executablePath: CHROME, args: ARGS });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', e => { console.log('PAGEERROR', e.message); }); pg.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await pg.goto(`http://127.0.0.1:${port}/index.html`);
await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const fp = `${out}/f${String(f).padStart(4, '0')}.jpg`;
  if (process.env.RESUME && fs.existsSync(fp)) continue;
  const url = await pg.evaluate((f) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, f);
  fs.writeFileSync(fp, Buffer.from(url.split(',')[1], 'base64')); n++;
  if (n % 25 === 0) console.log(`frame ${f} (${n}/${frames.length}) ${((Date.now() - t0) / n / 1000).toFixed(2)} s/f`);
}
console.log('DONE', n, 'frames', ((Date.now() - t0) / 1000).toFixed(1), 's');
await b.close(); s.close();
