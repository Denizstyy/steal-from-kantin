// Ortak test yardımcıları. Playwright gerekir: npm i playwright  (PW ortam değişkeni ile yol verilebilir)
const { chromium } = require(process.env.PW || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const WEB = path.join(__dirname, '../source'), TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
exports.SHOTS = process.env.SHOTS || path.join(require('os').tmpdir(), 'kantin-shots'); fs.mkdirSync(exports.SHOTS, { recursive: true });
exports.open = async (o = {}) => {
  const s = http.createServer((q, r) => { const n = q.url.split('?')[0], f = path.join(WEB, n === '/' ? 'index.html' : n); if ((o.missing || []).includes(n) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(o.args || [])] });
  const cx = await b.newContext({ viewport: { width: o.w || 960, height: o.h || 540 }, hasTouch: !!o.touch, isMobile: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  if (o.init) await p.addInitScript(o.init);
  const url = `http://localhost:${s.address().port}/?test`, t = Date.now(); await p.goto(url);
  if (!o.raw) { try { await p.waitForFunction(() => window.SK && SK.game && SK.game.st === 'title', null, { timeout: 40000 }); } catch (e) { console.log('AÇILMADI', errs); process.exit(1); } }
  const boot = Date.now() - t; if (!o.raw) await p.evaluate(() => SK.game.manual(true));
  return { p, cx, errs, boot, url, close: async () => { await b.close(); s.close(); } };
};
let fails = 0; exports.ok = (n, c, x = '') => { if (!c) fails++; console.log(`${c ? 'OK  ' : 'HATA'} ${n}${x !== '' ? ' · ' + x : ''}`); }; exports.exit = () => { process.exitCode = fails ? 1 : 0; };
exports.tick = (p, n, dt = 1 / 30) => p.evaluate(([n, dt]) => { for (let i = 0; i < n; i++) SK.game.tick(dt); }, [n, dt]);
exports.at = (p, o) => p.evaluate(o => { Object.assign(SK.game.P, { vx: 0, vz: 0, pitch: 0 }, o); }, o);
exports.snap = async (p, n) => { await p.evaluate(() => SK.game.render()); await p.screenshot({ path: `${exports.SHOTS}/${n}.jpg`, type: 'jpeg', quality: 84 }); };
// hikâyeyi geçip günü başlatır
exports.day = (p, d, up = {}) => p.evaluate(([d, up]) => { const g = SK.game; if (!window.KORKU) SK.set.scare = false; Object.assign(g.save, { day: d, seen: 1023, tut: true }, up); g.startDay(); }, [d, up]);
