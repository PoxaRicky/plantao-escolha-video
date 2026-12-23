import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os';
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
export const serve = (root, port = 0) => new Promise((res) => {
  const s = http.createServer((q, r) => {
    let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html';
    const fp = path.join(root, f);
    fs.readFile(fp, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(fp)] || 'application/octet-stream' }); r.end(d); });
  });
  s.listen(port, '127.0.0.1', () => res(s));
});
// Find a Playwright Chromium (newest first). CHROME env var overrides.
const findChrome = () => {
  if (process.env.CHROME) return process.env.CHROME;
  const base = process.platform === 'darwin' ? path.join(os.homedir(), 'Library/Caches/ms-playwright')
    : process.platform === 'win32' ? path.join(os.homedir(), 'AppData/Local/ms-playwright') : path.join(os.homedir(), '.cache/ms-playwright');
  if (!fs.existsSync(base)) return undefined;
  const dirs = fs.readdirSync(base).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1]);
  for (const d of dirs) for (const rel of [
    'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
    'chrome-mac/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
    'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
    'chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-win/chrome.exe', 'chrome-win64/chrome.exe']) {
    const p = path.join(base, d, rel); if (fs.existsSync(p)) return p;
  }
  return undefined;
};
export const CHROME = findChrome();
// GPU: macOS Metal, Windows Direct3D 11, Linux GL. CPU (SwiftShader) so com GPU=0.
// Correcao 2026-12-18: o kit original forcava SwiftShader/CPU no Windows,
// entao mesmo num PC com placa de video o render 3D ficava ~26 s/frame.
export const ARGS = process.env.GPU === '0'
  ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  : process.platform === 'darwin'
    ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--headless=new']
    : process.platform === 'win32'
      ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--headless=new']
      : ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--headless=new'];
