// Ortak altyapı: hata günlüğü, zamanlayıcı ve olay dinleyici takibi.
{
const log = [], timers = new Set(), listeners = [];
const note = (kind, m) => { log.push(`${new Date().toISOString().slice(11, 19)} ${kind}: ${String(m).slice(0, 300)}`); if (log.length > 40) log.shift(); };
SK.sys = {
  log, note,
  later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; },
  clearTimers() { timers.forEach(clearTimeout); timers.clear(); },
  on(target, type, fn, opt) { target.addEventListener(type, fn, opt); listeners.push([target, type, fn, opt]); },
  offAll() { for (const l of listeners) l[0].removeEventListener(l[1], l[2], l[3]); listeners.length = 0; },
  get counts() { return { timers: timers.size, listeners: listeners.length }; },
  fatal(title, text) { // oyun açılamadığında gösterilen ekran
    const ui = document.getElementById('ui'); ui.className = 'shade'; ui.textContent = '';
    const c = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p'), b = document.createElement('button'), d = document.createElement('p');
    c.className = 'card'; h.textContent = title; p.textContent = text; b.textContent = SK.T ? SK.T('Yeniden dene') : 'Yeniden dene'; b.className = 'red'; b.onclick = () => location.reload();
    d.className = 'diag'; d.textContent = `v${SK.cfg ? SK.cfg.version : '?'} · ${log.slice(-2).join(' | ')}`; c.append(h, p, b, d); ui.append(c);
  }
};
window.addEventListener('error', e => { note('hata', e.message ? `${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}` : 'kaynak yüklenemedi: ' + (e.target && (e.target.src || e.target.href))); if (SK.booted === undefined && e.message) SK.sys.fatal('Oyun açılamadı', 'Beklenmeyen bir hata oldu.'); }, true);
window.addEventListener('unhandledrejection', e => note('söz', e.reason && e.reason.message || e.reason));
}
