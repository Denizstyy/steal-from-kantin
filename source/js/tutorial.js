// İlk gün öğreticisi: her adım oyuncu hareketi yapınca ilerler.
{
const D = SK.data.tutorial; let i = -1, base = null, t = 0;
const el = () => document.getElementById('tut');
function draw() {
  const e = el(); if (i < 0) { e.hidden = true; return; } const touch = document.body.classList.contains('touch');
  e.hidden = false; e.firstElementChild.textContent = `${i + 1}/${D.length}  ${SK.T(D[i][touch ? 1 : 2])}`;
}
SK.tut = {
  get on() { return i >= 0; }, get step() { return i < 0 ? '' : D[i][0]; }, draw,
  // Süre, ilk eşya çalınana kadar işlemez.
  get frozen() { return i >= 0 && i <= 4; },
  start() { i = 0; base = null; t = 0; draw(); }, stop() { i = -1; draw(); },
  update(dt, s) { // s: {yaw, x, z, kantin, crouch, bag, hidden, banked}
    if (i < 0) return false; if (!base) base = { yaw: s.yaw, x: s.x, z: s.z }; t += dt;
    const k = D[i][0], ok = k === 'look' ? Math.abs(s.yaw - base.yaw) > .5 : k === 'move' ? Math.hypot(s.x - base.x, s.z - base.z) > 2 : k === 'go' ? s.kantin : k === 'crouch' ? s.crouch || s.bag > 0 : k === 'steal' ? s.bag > 0 || s.banked : k === 'hide' ? s.hidden || t > 7 || s.banked : s.banked;
    if (!ok) return false; i++; t = 0; base = { yaw: s.yaw, x: s.x, z: s.z }; if (i >= D.length) { i = -1; draw(); return true; } draw(); return false;
  }
};
}
