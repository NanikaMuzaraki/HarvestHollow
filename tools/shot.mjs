// Drives the real game in headless Chrome or Edge for tests and screenshots. No packages needed (Node 22 or newer).
// import { launch } from './shot.mjs'; const b = await launch(); const p = await b.page(url); await p.eval('S.day'); await p.shot('a.png'); b.close();
import { spawn } from 'node:child_process'; import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && existsSync(p));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function launch() {
  if (!exe) throw new Error('No Chrome or Edge found. Set CHROME to its path');
  const c = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'hh-')), '--no-first-run', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, no) => { let s = ''; c.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); setTimeout(() => no(new Error('Browser did not start')), 15000); });
  const k = new WebSocket(ws); await new Promise(r => { k.onopen = r; }); let id = 0; const wait = new Map(), pages = new Map();
  k.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } else if (pages.has(m.sessionId)) pages.get(m.sessionId)(m); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait.set(++id, [ok, no]); k.send(JSON.stringify({ id, method, params, sessionId })); });
  return {
    close() { k.close(); c.kill(); },
    async page(url, w = 1280, h = 720, own = false) {
      const ctx = own ? (await send('Target.createBrowserContext')).browserContextId : undefined, { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId: ctx, newWindow: own }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const errors = [], s = (m, p) => send(m, p, sessionId);
      pages.set(sessionId, m => { if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) errors.push(m.params.args.map(a => a.value || a.description).join(' ')); });
      await s('Runtime.enable'); await s('Page.enable'); await s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await s('Emulation.setFocusEmulationEnabled', { enabled: true }); await s('Page.navigate', { url }); await sleep(1500);
      for (let i = 0; i < 100; i++) { const r = await s('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }).catch(() => null); if (r && r.result.value === 'complete') break; await sleep(100); }      // a busy computer may need longer
      const key = async (code, ms = 40) => { const q = code.startsWith('Key') ? code[3].toLowerCase() : code.startsWith('Digit') ? code[5] : code === 'Space' ? ' ' : code; await s('Input.dispatchKeyEvent', { type: 'keyDown', code, key: q }); await sleep(ms); await s('Input.dispatchKeyEvent', { type: 'keyUp', code, key: q }); };
      return {
        errors, key, eval: async x => { const r = await s('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true, replMode: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
        shot: async f => writeFileSync(f, Buffer.from((await s('Page.captureScreenshot', { format: 'png' })).data, 'base64')),
        click: async (x, y, button = 'left') => { await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await s('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button, clickCount: 1 }); await sleep(30); await s('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button, clickCount: 1 }); }
      };
    }
  };
}
