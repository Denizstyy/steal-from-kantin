// Okul binası: geometri, ışık pişirme, çarpışma ve yol bulma.
window.SK = window.SK || {};
{
const H = 4, X0 = -24, X1 = 24, Z0 = -10.5, Z1 = 10.5, CS = 0.5;
const NX = 96, NZ = 82, NF = 3, GZ = 30.5; // GZ: bahçenin güney sınırı
const colliders = [];            // {x0,y0,z0,x1,y1,z1}
const mcol = []; let sink = colliders, act = colliders; // mcol: mahalle çarpışmaları; act: o an geçerli liste
let gateC = null, morn = false;  // okul kapısı sabah açıktır
const lamps = [];                // {x,y,z,f,c:[r,g,b],i}
const buckets = {};              // bucket adı -> {p,n,c,uv,idx}
const root = new THREE.Group();
const floorsG = [0, 1, 2].map(() => { const g = new THREE.Group(); root.add(g); return g; });
const always = new THREE.Group(); root.add(always);
const outG = new THREE.Group(); root.add(outG); // bahçe ve dış cephe
const mornG = new THREE.Group(), gateG = new THREE.Group(); root.add(mornG); outG.add(gateG); mornG.visible = false; // mahalle (yalnız sabah) ve bahçe kapısı
const grp = f => f === 's' || f === 'a' ? always : f === 'o' ? outG : f === 'm' || f === 'h' ? mornG : f === 'g' ? gateG : floorsG[f];
const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

/* ---------- geometri kovaları ---------- */
function bucket(f, mat) { const k = f + ':' + mat; return buckets[k] || (buckets[k] = { f, mat, p: [], n: [], c: [], uv: [], idx: [] }); }
function face(b, o, u, v, n, c) {
  // o köşe, u ve v kenar vektörleri
  const lu = Math.hypot(...u), lv = Math.hypot(...v);
  const D = b.f === 'o' || b.f === 'm' || b.f === 'g', Su = D ? 12 : 1, Sv = D ? n[1] ? 12 : 1.6 : 1; // dışarıda lamba yok: geniş yüzler yeter
  const su = lu < 1.3 ? 1 : Math.ceil(lu / Su), sv = lv < 1.3 ? 1 : Math.ceil(lv / Sv);
  const base = b.p.length / 3;
  for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
    const a = i / su, d = j / sv;
    const x = o[0] + u[0] * a + v[0] * d, y = o[1] + u[1] * a + v[1] * d, z = o[2] + u[2] * a + v[2] * d;
    b.p.push(x, y, z); b.n.push(...n); b.c.push(...c);
    if (n[1]) b.uv.push(x / 2, z / 2); else if (n[0]) b.uv.push(z / 2, y / 2); else b.uv.push(x / 2, y / 2);
  }
  const w = su + 1;
  for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
    const q = base + j * w + i;
    b.idx.push(q, q + 1, q + w + 1, q, q + w + 1, q + w);
  }
}
// skip: atlanacak yüzler "tbnsew"
function box(f, x0, y0, z0, x1, y1, z1, color, o = {}) {
  const b = bucket(f, o.mat || 'plain'), sk = o.skip || '';
  const C = typeof color === 'function' ? color : () => color;
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  const F = (id, oo, u, v, n) => { if (!sk.includes(id)) face(b, oo, u, v, n, col(C(id))); };
  F('t', [x0, y1, z1], [dx, 0, 0], [0, 0, -dz], [0, 1, 0]);
  F('b', [x0, y0, z0], [dx, 0, 0], [0, 0, dz], [0, -1, 0]);
  F('n', [x1, y0, z0], [-dx, 0, 0], [0, dy, 0], [0, 0, -1]);
  F('s', [x0, y0, z1], [dx, 0, 0], [0, dy, 0], [0, 0, 1]);
  F('e', [x1, y0, z1], [0, 0, -dz], [0, dy, 0], [1, 0, 0]);
  F('w', [x0, y0, z0], [0, 0, dz], [0, dy, 0], [-1, 0, 0]);
  if (o.solid) solid(x0, y0, z0, x1, y1, z1);
}
function solid(x0, y0, z0, x1, y1, z1) { sink.push({ x0, y0, z0, x1, y1, z1 }); }
function geo(f, g, x, y, z, color, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
  g = g.clone().applyMatrix4(m);
  const b = bucket(f, 'plain'), base = b.p.length / 3, c = col(color), P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i < P.count; i++) { b.p.push(P.getX(i), P.getY(i), P.getZ(i)); b.n.push(N.getX(i), N.getY(i), N.getZ(i)); b.c.push(...c); b.uv.push(0, 0); }
  const I = g.index; for (let i = 0; i < I.count; i++) b.idx.push(base + I.getX(i));
}
const cyl = (r, r2, h, s = 10) => new THREE.CylinderGeometry(r, r2, h, s);

/* ---------- tabela dokuları ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// dir: yazının baktığı yön (n: -z, s: +z, e: +x, w: -x)
function panel(f, x, y, z, w, h, dir, draw, res = 128, glow = 1) {
  const t = canvasTex(Math.round(w * res), Math.round(h * res), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(glow, glow, glow) }));
  m.position.set(x, y, z); m.rotation.y = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[dir];
  grp(f).add(m); return m;
}
const txt = (s, bg, fg, font = 'Paytone One', k = 0.62, border) => (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (border) { c.strokeStyle = border; c.lineWidth = h * 0.07; c.strokeRect(h * .08, h * .08, w - h * .16, h - h * .16); }
  const L = s.split('\n'); let fs = h * k / L.length;
  c.font = `${fs}px "${font}"`; const mw = Math.max(...L.map(l => c.measureText(l).width));
  if (mw > w * .86) { fs *= w * .86 / mw; c.font = `${fs}px "${font}"`; }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  L.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * fs * 1.12 + fs * .05));
};

/* ---------- renkler ---------- */
const CREAM = '#efe6d2', CEIL = '#f3f0e8', WOOD = '#b9834e', DWOOD = '#7c5230', METAL = '#9aa3a8', DARK = '#33383d';
const BAND = ['#c1272d', '#d9772b', '#2f63a8'], WBAND = ['#dcd5ca', '#d9772b', '#2f63a8'];
const FLOORC = ['#d9cfbb', '#d6cdb8', '#cfd0c8'];
const TW = 0.1;

/* ---------- duvarlar ---------- */
function wallSeg(f, ax, k, a, b, y0, y1, low, tint) {
  // ax 'x': duvar x boyunca uzanır, z=k. Alt kısım yağlı boya bandı.
  const Y = f * H, B = 1.25;
  const put = (ya, yb, c, sk) => ax === 'x' ? box(f, a, Y + ya, k - TW, b, Y + yb, k + TW, c, { skip: sk }) : box(f, k - TW, Y + ya, a, k + TW, Y + yb, b, c, { skip: sk });
  const lo = tint || (() => WBAND[f]);
  if (y0 < B) { put(y0, Math.min(B, y1), lo, 'tb'); if (y1 > B) { put(B, B + .06, '#f8f3e6', 'b'); put(B + .06, y1, CREAM, 'tb'); } }
  else put(y0, y1, CREAM, 't');
}
function wall(f, ax, k, a, b, doors = [], tint) {
  let p = a; const Y = f * H;
  const S = (u, v, y0, y1) => ax === 'x' ? solid(u, Y + y0, k - TW, v, Y + y1, k + TW) : solid(k - TW, Y + y0, u, k + TW, Y + y1, v);
  for (const d of doors.sort((m, n) => m.c - n.c)) {
    const l = d.c - d.w / 2, r = d.c + d.w / 2, h = d.h || 2.4;
    if (l > p) { wallSeg(f, ax, k, p, l, 0, 3.7, 0, tint); S(p, l, 0, 3.7); }
    wallSeg(f, ax, k, l, r, h, 3.7);
    // kasa
    const j = .07, fc = d.frame || DWOOD, q = (u0, u1, y0, y1) => ax === 'x' ? box(f, u0, Y + y0, k - .14, u1, Y + y1, k + .14, fc) : box(f, k - .14, Y + y0, u0, k + .14, Y + y1, u1, fc);
    q(l, l + j, 0, h); q(r - j, r, 0, h); q(l, r, h - j, h);
    if (d.leaf) { // açık kapı kanadı, odanın içine doğru
      const s = d.leaf; box(f, l + .02, Y, s > 0 ? k + .12 : k - .12 - d.w * .92, l + .07, Y + h - .1, s > 0 ? k + .12 + d.w * .92 : k - .12, WOOD);
      geo(f, new THREE.SphereGeometry(.045, 8, 6), l + .11, Y + 1.05, k + s * d.w * .92, '#d8b04a');
    }
    p = r;
  }
  if (p < b) { wallSeg(f, ax, k, p, b, 0, 3.7, 0, tint); S(p, b, 0, 3.7); }
}
function windowAt(f, ax, k, c, w, s) { // s: iç yön
  const Y = f * H, y0 = 1.35, y1 = 3.1;
  const fr = (a, b, ya, yb, d) => { const lo = Math.min(k + s * TW, k + s * (TW + d)), hi = Math.max(k + s * TW, k + s * (TW + d)); ax === 'x' ? box(f, a, Y + ya, lo, b, Y + yb, hi, '#fbfaf5') : box(f, lo, Y + ya, a, hi, Y + yb, b, '#fbfaf5'); };
  const p = k + s * (TW + .02), m = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), winMat());
  ax === 'x' ? m.position.set(c, Y + (y0 + y1) / 2, p) : m.position.set(p, Y + (y0 + y1) / 2, c);
  m.rotation.y = ax === 'x' ? (s > 0 ? 0 : Math.PI) : (s > 0 ? Math.PI / 2 : -Math.PI / 2);
  floorsG[f].add(m);
  const L = c - w / 2, R = c + w / 2;
  fr(L - .06, L, y0 - .06, y1 + .06, .08); fr(R, R + .06, y0 - .06, y1 + .06, .08); fr(c - .03, c + .03, y0, y1, .07);
  fr(L, R, y1, y1 + .06, .08); fr(L - .1, R + .1, y0 - .08, y0, .2); fr(L, R, y0 + 1.15, y0 + 1.19, .06);
  // yere düşen güneş
  if (ax === 'x') { const a = k + s * .7, b = k + s * 3.1, o = w * .5, q = -.7; fxq(f, 'win', [[c - o, Y + .03, a], [c + o, Y + .03, a], [c + o + q, Y + .03, b], [c - o + q, Y + .03, b]], col('#ffe2a6'), .42, 1); }
  // petek
  const n = Math.floor((w - .5) / .13);
  for (let i = 0; i < n; i++) { const a = c - n * .065 + i * .13; const lo = Math.min(k + s * .13, k + s * .25), hi = Math.max(k + s * .13, k + s * .25); ax === 'x' ? box(f, a, Y + .2, lo, a + .1, Y + .95, hi, '#f4f1e8', { skip: 'b' + (s > 0 ? 'n' : 's') }) : box(f, lo, Y + .2, a, hi, Y + .95, a + .1, '#f4f1e8', { skip: 'b' + (s > 0 ? 'w' : 'e') }); }
  lamps.push(ax === 'x' ? { x: c, y: Y + 2.3, z: k + s * .7, f, c: [.8, .95, 1.15], i: .55 } : { x: k + s * .7, y: Y + 2.3, z: c, f, c: [.8, .95, 1.15], i: .55 });
}
let _win; function winMat() {
  return _win || (_win = new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fc9ee'); g.addColorStop(.75, '#e3f3f7'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffffcc'; for (const [x, y, r] of [[60, 70, 20], [84, 62, 26], [112, 72, 19], [190, 112, 15], [208, 106, 19]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = '#c9a68d'; c.fillRect(150, 168, 52, 90); c.fillStyle = '#e0c9a8'; c.fillRect(20, 184, 44, 80);
    c.fillStyle = '#7d5a49'; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.fillRect(156 + i * 16, 176 + j * 18, 8, 10);
    c.fillStyle = '#5c9a4d'; for (const [x, r] of [[0, 34], [46, 30], [96, 40], [140, 30], [220, 38], [256, 30]]) { c.beginPath(); c.arc(x, 252, r, 0, 7); c.fill(); }
  }) }));
}
function lamp(f, x, z, i = 1, along = 'x') {
  const Y = f * H + 3.7, a = along === 'x' ? .75 : .16, b = along === 'x' ? .16 : .75;
  box(f, x - a - .05, Y - .07, z - b - .05, x + a + .05, Y, z + b + .05, '#d5d5cf', { skip: 't' });
  box(f, x - a, Y - .09, z - b, x + a, Y - .07, z + b, '#ffffff', { mat: 'glow', skip: 't' });
  lamps.push({ x, y: Y - .3, z, f, c: [1.08, 1, .86], i });
}

/* ---------- merdivenler ---------- */
const STX = [-24, 18];
function stairs(xs) {
  for (let f = 0; f < 2; f++) {
    const Y = f * H, n = 12, d = 5 / n, r = 2 / n;
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? '#c9c3b4' : '#d6d0c1';
      box('s', xs, Y + i * r - (i ? .12 : 0), -3.5 - (i + 1) * d, xs + 2.9, Y + (i + 1) * r, -3.5 - i * d, id => id === 's' ? '#a39c8c' : c);
      box('s', xs + 3.1, Y + 2 + i * r - .12, -8.5 + i * d, xs + 6, Y + 2 + (i + 1) * r, -8.5 + (i + 1) * d, id => id === 'n' ? '#a39c8c' : c);
      box('s', xs, Y + (i + 1) * r, -3.5 - i * d - .05, xs + 2.9, Y + (i + 1) * r + .012, -3.5 - i * d, '#e2a832', { skip: 'b' });
      box('s', xs + 3.1, Y + 2 + (i + 1) * r, -8.5 + i * d, xs + 6, Y + 2 + (i + 1) * r + .012, -8.5 + i * d + .05, '#e2a832', { skip: 'b' });
    }
    box('s', xs, Y + 1.8, Z0, xs + 6, Y + 2, -8.5, '#d6d0c1');
    lamps.push({ x: xs + 3, y: Y + 3.6, z: -9.6, f, c: [1.05, 1, .9], i: 1.1 });
  }
  box('s', xs + 2.9, 0, -8.5, xs + 3.1, 8, -3.5, '#e9dfc8'); solid(xs + 2.9, 0, -8.5, xs + 3.1, 9.2, -3.5);
  box('s', xs + 2.88, 8, -8.5, xs + 3.12, 9.1, -3.5, '#e9dfc8');
  box('s', xs + 3, 0, -3.62, xs + 6, 3.86, -3.48, id => id === 's' ? '#e9dfc8' : WBAND[0]); solid(xs + 3, 0, -3.6, xs + 6, 3.2, -3.5);
  box('s', xs, 8, -3.6, xs + 2.9, 9.1, -3.5, '#2f63a8', { solid: 1 });
  lamp(2, xs + 3, -6, 1.2);
  // kat yönlendirmeleri
  const g = (x, y, s, bg) => panel('a', x, y, -3.48, 2.5, .5, 's', txt(s, bg, '#fff', 'Paytone One', .62), 128);
  g(xs + 1.45, 3.25, '↑ ORTAOKUL', BAND[1]);
  g(xs + 1.45, 7.25, '↑ LİSE · KANTİN', BAND[2]); g(xs + 4.5, 7.25, '↓ LOBİ', BAND[0]); g(xs + 4.5, 11.2, '↓ ORTAOKUL', BAND[1]);
  for (const y of [3, 7]) { box('s', xs, y - .02, -3.5, xs + 6, y + .7, -3.49, CREAM); }
  for (const y of [3.7, 7.7]) { box('s', xs, y, Z0, xs + 6, y + .3, Z0 + TW, CREAM); for (const x of [xs, xs + 6]) box('s', x - TW, y, Z0, x + TW, y + .3, -3.48, CREAM); }
  box('s', xs, 10.9, -3.52, xs + 6, 11.7, -3.49, CREAM);
  for (let f = 0; f < 2; f++) { // sahanlık penceresi
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), winMat()); m.position.set(xs + 3, f * H + 3.2, Z0 + TW + .02); always.add(m);
  }
}

/* ---------- mobilya ---------- */
function desk(f, x, z) { // tahtaya (batı) bakan sıra
  const Y = f * H;
  box(f, x - .25, Y + .7, z - .6, x + .25, Y + .75, z + .6, '#cf9f63');
  box(f, x - .2, Y + .52, z - .55, x + .2, Y + .55, z + .55, '#a87443', { skip: 't' });
  for (const s of [-.55, .5]) { box(f, x - .2, Y, z + s, x - .15, Y + .7, z + s + .05, DARK, { skip: 'tb' }); box(f, x + .6, Y, z + s, x + .65, Y + .85, z + s + .05, DARK, { skip: 'b' }); }
  box(f, x + .38, Y + .43, z - .6, x + .78, Y + .47, z + .6, '#cf9f63'); box(f, x + .76, Y + .6, z - .6, x + .8, Y + .88, z + .6, '#cf9f63');
  solid(x - .25, Y, z - .6, x + .8, Y + .78, z + .6);
}
function classroom(f, x0, x1, z0, z1, name, look) {
  const Y = f * H, zc = (z0 + z1) / 2, out = z0 < 0 ? z0 : z1, s = z0 < 0 ? 1 : -1; let nd = 0;
  box(f, x0 + TW, Y + .95, zc - 1.9, x0 + TW + .05, Y + 2.35, zc + 1.9, DWOOD);
  const board = panel(f, x0 + TW + .07, Y + 1.65, zc, 3.6, 1.24, 'e', (c, w, h) => {
    c.fillStyle = '#23523f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff12'; for (let i = 0; i < 9; i++) c.fillRect((i * 97) % w, (i * 41) % h, 120, 26);
    c.fillStyle = '#f3f1e2'; c.font = `${h * .16}px "Baloo 2"`; look.split('\n').forEach((l, i) => c.fillText(l, w * .07, h * (.25 + i * .22)));
  });
  panel(f, x0 + TW + .04, Y + 2.85, zc, .8, .55, 'e', (c, w, h) => { flag(c, 0, 0, w, h); });
  for (const [o, t] of [[-1.35, 'İSTİKLÂL\nMARŞI'], [1.35, 'GENÇLİĞE\nHİTABE']]) panel(f, x0 + TW + .04, Y + 2.85, zc + o, .62, .62, 'e', txt(t, '#fffdf2', '#8d1c1c', 'Baloo 2', .5, '#c79a3a'), 160);
  box(f, x0 + 1.3, Y + .72, zc + 1.2 * -s - .7, x0 + 1.95, Y + .78, zc + 1.2 * -s + .7, WOOD); box(f, x0 + 1.35, Y, zc + 1.2 * -s - .65, x0 + 1.9, Y + .72, zc + 1.2 * -s + .65, '#8f6238', { skip: 'tb' });
  solid(x0 + 1.3, Y, zc + 1.2 * -s - .7, x0 + 1.95, Y + .8, zc + 1.2 * -s + .7);
  for (let x = x0 + 4; x < x1 - 1.8; x += 1.9) for (const o of [-2.4, 0, 2.4]) { const z = zc + o - s * .15; desk(f, x, z); for (const q of [-.3, .3]) seats.push({ f, x: x + .58, y: Y, z: z + q, cls: name }); if (name === '10-B' ? nd !== 4 : nd % 4 === 1) prop(f, x - .05, .75, z + (nd % 2 ? .3 : -.3), nd % 3 ? ['kalem', 'defter', 'hesap'] : ['telefon', 'kalem', 'hesap'], 'sinif', nd); nd++; }
  if (name === '10-B') { prop(f, x0 + 1.6, .78, zc + 1.2 * -s, ['sinav'], 'sinif'); prop(f, x0 + 1.6, .78, zc + 1.2 * -s - .45, ['cay', 'kalem'], 'sinif'); }
  for (let x = x0 + 2.4; x < x1 - 1; x += 3.4) windowAt(f, 'x', out, x, 2.2, s);
  lamp(f, x0 + (x1 - x0) * .3, zc, 1.05); lamp(f, x0 + (x1 - x0) * .72, zc, 1.05);
  panel(f, (z0 < 0 ? x0 + 1.7 : x0 + 1.7), Y + 2.75, z0 < 0 ? z1 + TW + .03 : z0 - TW - .03, 1, .42, z0 < 0 ? 's' : 'n', txt(name, BAND[f], '#fff', 'Paytone One', .75), 140);
  return board;
}
function flag(c, x, y, w, h) { // Türk bayrağı oranları (G = yükseklik)
  c.fillStyle = '#e30a17'; c.fillRect(x, y, w, h); const G = h;
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x + G * .5, y + h / 2, G * .25, 0, 7); c.fill();
  c.fillStyle = '#e30a17'; c.beginPath(); c.arc(x + G * .5625, y + h / 2, G * .2, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); const cx = x + G * .8208, cy = y + h / 2, R = G * .125;
  for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, r = i % 2 ? R * .382 : R; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.fill();
}
const hides = [];
function lockers(f, x0, n, z, s, hideAt) { // s: ön yüz yönü
  const Y = f * H, w = .62, d = .5, zb = z + s * TW, C = ['#4c8f80', '#d98f3f', '#5b86bd'][f];
  const lo = Math.min(zb, zb + s * d), hi = Math.max(zb, zb + s * d);
  solid(x0, Y, lo, x0 + n * w, Y + 2, hi);
  box(f, x0, Y + 2, lo, x0 + n * w, Y + 2.04, hi, '#e9e4d6');
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, hd = i === hideAt, c = hd ? '#e9b52c' : C, zf = zb + s * d;
    const fz = (xa, ya, xb, yb, t, cc) => box(f, xa, Y + ya, Math.min(zf, zf + s * t), xb, Y + yb, Math.max(zf, zf + s * t), cc, { skip: s > 0 ? 'n' : 's' });
    box(f, a, Y, lo, a + w, Y + 2, hi, DARK, { skip: 'tb' + (s > 0 ? 'n' : 's') });
    fz(a + .02, .06, a + w - .02, 1.97, .025, c);
    for (let k = 0; k < 4; k++) fz(a + .16, 1.55 + k * .08, a + w - .16, 1.58 + k * .08, .03, '#22272b');
    fz(a + w - .13, .95, a + w - .09, 1.13, .05, '#e8e8e8');
    if (hd) hides.push({ f, x: a + w / 2, y: Y, z: zb + s * d / 2, s });
  }
}
function plant(f, x, z, k = 1) {
  const Y = f * H; geo(f, cyl(.24 * k, .17 * k, .42 * k), x, Y + .21 * k, z, '#c4673f'); geo(f, cyl(.21 * k, .21 * k, .03), x, Y + .42 * k, z, '#4a3423');
  for (let i = 0; i < 9; i++) { const a = i * 2.4, t = .5 + (i % 3) * .22; geo(f, new THREE.ConeGeometry(.07 * k, .95 * k, 4), x + Math.cos(a) * .2 * k * t, Y + (.85) * k, z + Math.sin(a) * .2 * k * t, i % 2 ? '#3f8a45' : '#57a552', Math.sin(a) * t * .7, 0, -Math.cos(a) * t * .7); }
  solid(x - .2 * k, Y, z - .2 * k, x + .2 * k, Y + .6, z + .2 * k);
}
function bench(f, x, z) { const Y = f * H; box(f, x - .9, Y + .42, z - .2, x + .9, Y + .48, z + .2, WOOD); for (const s of [-.75, .65]) box(f, x + s, Y, z - .17, x + s + .1, Y + .42, z + .17, DARK, { skip: 'tb' }); solid(x - .9, Y, z - .2, x + .9, Y + .5, z + .2); }
function poster(f, x, y, z, dir, w, h, s, bg, fg) { panel(f, x, f * H + y, z, w, h, dir, txt(s, bg, fg, 'Paytone One', .6, fg), 128); }

/* ---------- bina ---------- */
function build() {
  // döşemeler ve tavanlar
  const tops = [[X0, Z0, X1, Z1]], holes = [[-18, Z0, 18, Z1], [X0, -3.5, -18, Z1], [18, -3.5, X1, Z1]];
  for (const r of tops) box(0, r[0], -.3, r[1], r[2], 0, r[3], '#efe7da', { mat: 'gloss', skip: 'bnsew' });
  for (const f of [1, 2]) for (const r of holes) {
    box(f, r[0], f * H - .3, r[1], r[2], f * H, r[3], FLOORC[f], { mat: 'tile', skip: 'bnsew' });
    box(f - 1, r[0], f * H - .3, r[1], r[2], f * H, r[3], CEIL, { skip: 'tnsew' });
  }
  for (const f of [1, 2]) for (const xs of STX) box('s', xs, f * H - .3, -3.5, xs + 6, f * H, -3.48, CEIL, { skip: 'tbs' });
  box(2, X0, 11.7, Z0, X1, 12, Z1, CEIL, { skip: 'tnsew' });
  STX.forEach(stairs);
  // dış duvarlar ve merdiven yan duvarları (her katta)
  for (let f = 0; f < 3; f++) {
    
    for (const x of [X0, X1]) wall(f, 'z', x, Z0, Z1);
    wall(f, 'x', Z0, X0, X1);
    if (f) wall(f, 'x', Z1, X0, X1);
    for (const x of [-18, 18]) wall(f, 'z', x, Z0, -2.5);
    for (const xs of STX) { box(f, xs, f * H + 3.3, -2.6, xs + 6, f * H + 3.7, -2.4, CREAM); }
    for (const x of [X0, X1]) windowAt(f, 'z', x, 0, 2.6, x < 0 ? 1 : -1);
    for (let x = -21; x <= 21; x += 6) lamp(f, x, 0, 1.05);
    // koridor zemininde renkli yol çizgisi
    for (const z of [-1.9, 1.86]) box(f, X0, f * H, z, X1, f * H + .006, z + .06, BAND[f], { skip: 'bnsew' });
  }
  lobby(); bahce(); sink = mcol; SK.mahalle.build({ box, geo, cyl, panel, txt, solid, tree, softRect }); sink = colliders; ortaokul(); lise(); shadows(); finishFx();
}
// Okulun amblemi: elmas içinde açık kitap
function emblem(c, x, y, r) {
  const dia = (k, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y - r * k); c.lineTo(x + r * k, y); c.lineTo(x, y + r * k); c.lineTo(x - r * k, y); c.fill(); };
  dia(1, '#fff'); dia(.9, '#d3202a'); c.save(); c.beginPath(); c.moveTo(x, y + r * .9); c.lineTo(x + r * .9, y); c.lineTo(x - r * .9, y); c.clip(); c.fillStyle = '#4f9fd6'; c.fillRect(x - r, y + r * .3, r * 2, r); c.restore();
  c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * .04, y - r * .16); c.quadraticCurveTo(x + s * r * .2, y - r * .34, x + s * r * .44, y - r * .22); c.lineTo(x + s * r * .44, y + r * .2); c.quadraticCurveTo(x + s * r * .2, y + r * .08, x + s * r * .04, y + r * .26); c.fill(); }
}
function easel(f, x, z, w, h, dir, draw, base = .85) {
  const Y = f * H, s = dir === 's' ? 1 : -1; for (const o of [-1, 1]) geo(f, new THREE.BoxGeometry(.05, 1.75, .04), x + o * w * .32, Y + .87, z - s * .06, WOOD, -s * .1, 0, o * .06);
  geo(f, new THREE.BoxGeometry(.04, 1.6, .04), x, Y + .78, z - s * .32, WOOD, s * .28); box(f, x - w / 2 - .04, Y + base - .04, z - .03, x + w / 2 + .04, Y + base + h + .04, z + .03, '#4a3423');
  panel(f, x, Y + base + h / 2, z + s * .04, w, h, dir, draw, 200); solid(x - w / 2, Y, z - .2, x + w / 2, Y + 1.2, z + .2);
}
function armchair(f, x, z, w, c, ry) { // ry: 0 → -z'ye bakar, 1 → -x'e bakar
  const Y = f * H, q = (a, y0, b, c1, y1, d, k) => ry ? box(f, x + b, Y + y0, z + a, x + d, Y + y1, z + c1, k) : box(f, x + a, Y + y0, z + b, x + c1, Y + y1, z + d, k), h = w / 2;
  q(-h, .14, -.38, h, .44, .38, c); q(-h, .44, .2, h, .86, .4, c); for (const s of [-1, 1]) { q(s < 0 ? -h : h - .14, .44, -.38, s < 0 ? -h + .14 : h, .64, .3, c); for (const o of [-.32, .3]) q(s * (h - .1) - .02, 0, o, s * (h - .1) + .02, .14, o + .04, METAL); }
  ry ? solid(x - .38, Y, z - h, x + .4, Y + .86, z + h) : solid(x - h, Y, z - .38, x + h, Y + .86, z + .4);
}
function lobby() {
  const dr = (c, s) => ({ c, w: 1.4, leaf: s }); wall(0, 'x', -2.5, -18, 18, [dr(-15, -1), dr(-9.5, -1), dr(3.3, -1), dr(9.5, -1), dr(15, -1)]);
  giris0();
  wall(0, 'x', 2.5, X0, -12, [dr(-18, 1)]); wall(0, 'x', 2.5, 12, X1, [dr(18, 1)]); wall(0, 'z', -12, 2.5, Z1); wall(0, 'z', 12, 2.5, Z1);
  wall(0, 'x', Z1, X0, -2.4); wall(0, 'x', Z1, 2.4, X1); wallSeg(0, 'x', Z1, -2.4, 2.4, 2.7, 3.7);
  // cam giriş: ortası açık
  for (const s of [-1, 1]) { const a = s < 0 ? -2.4 : 1.35, b = a + 1.05; solid(a, 0, 10.4, b, 2.7, 10.6); glass(0, a + .52, 1.35, 10.5, 1.05, 2.7); for (const x of [a, b - .08]) box(0, x, 0, 10.44, x + .08, 2.7, 10.56, '#eef0f1'); box(0, a, 0, 10.45, b, .1, 10.55, '#eef0f1'); box(0, a, 1.02, 10.46, b, 1.08, 10.54, '#eef0f1'); }
  box(0, -2.4, 2.62, 10.42, 2.4, 2.72, 10.58, '#eef0f1');
  panel(0, 0, 3.15, 10.37, 2.4, .42, 'n', txt('BAHÇE', '#1f7a3d', '#fff', 'Paytone One', .7), 128);
  lamps.push({ x: 0, y: 2, z: 9.4, f: 0, c: [.8, .95, 1.15], i: 1.4 });
  for (const x of [-7.6, 7.6]) windowAt(0, 'x', Z1, x, 3, -1);
  for (const x of [-9.5, -3.2, 3.2, 9.5]) for (const z of [4.4, 8.4]) lamp(0, x, z, .85);
  // asma tavan ve gizli LED şerit
  const ring = (x0, z0, x1, z1) => { const st = (a, b, c, d2) => { box(0, a, 3.5, b, c, 3.7, d2, '#fbf9f4', { skip: 't' }); }; const g = (a, b, c, d2) => { box(0, a, 3.56, b, c, 3.62, d2, '#f2efff', { mat: 'glow' }); mirror((a + c) / 2, (b + d2) / 2, c - a, d2 - b); };
    st(x0, z0, x1, z0 + .3); st(x0, z1 - .3, x1, z1); st(x0, z0, x0 + .3, z1); st(x1 - .3, z0, x1, z1); g(x0 + .3, z0 + .3, x1 - .3, z0 + .36); g(x0 + .3, z1 - .36, x1 - .3, z1 - .3); g(x0 + .3, z0 + .3, x0 + .36, z1 - .3); g(x1 - .36, z0 + .3, x1 - .3, z1 - .3); };
  ring(-11.2, 2.7, -.9, 10.1); ring(.9, 2.7, 11.2, 10.1);
  // mor pano: ayçiçeği resimleri, kırmızı halı
  box(0, -6.6, 0, 5.6, -3.1, .015, 8.6, '#b3161d', { skip: 'b' });
  box(0, -6.2, .12, 6.3, -3.5, 2.55, 6.42, '#4b2a86', { solid: 1 }); for (const x of [-6.1, -3.7]) box(0, x, 0, 6, x + .1, .12, 6.72, '#e9e9ee');
  for (const dir of ['n', 's']) panel(0, -4.85, 1.35, dir === 'n' ? 6.28 : 6.44, 2.6, 2.3, dir, (c, w, h) => {
    c.fillStyle = '#4b2a86'; c.fillRect(0, 0, w, h); const cw = w / 4, ch = h / 4;
    for (let i = 0; i < 16; i++) { const x = (i % 4 + .5) * cw, y = ((i >> 2) + .5) * ch, r = cw * .2; c.save(); c.translate(x, y); c.rotate(Math.sin(i * 7) * .04); c.fillStyle = ['#fffdf5', '#f3f8ee', '#fff7e2'][i % 3]; c.fillRect(-cw * .4, -ch * .44, cw * .8, ch * .88);
      c.strokeStyle = '#4c9a3f'; c.lineWidth = r * .16; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, ch * .38); c.stroke(); c.fillStyle = '#5bb04b'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * .5, ch * .26, r * .5, r * .2, -s * .5, 0, 7); c.fill(); }
      c.translate(0, -ch * .09); c.fillStyle = ['#ffd21f', '#ffbf12', '#f4e04a'][i % 3]; for (let k = 0; k < 11; k++) { c.rotate(Math.PI * 2 / 11); c.beginPath(); c.ellipse(0, -r * .82, r * .24, r * .46, 0, 0, 7); c.fill(); } c.fillStyle = ['#5a3417', '#7a4a1e', '#3f2a18'][i % 3]; c.beginPath(); c.arc(0, 0, r * .52, 0, 7); c.fill(); c.restore(); }
  }, 220);
  // yılbaşı ağacı
  const tx = -7.4, tz = 4; geo(0, cyl(.09, .11, .4), tx, .2, tz, '#5a3b22'); geo(0, cyl(.34, .26, .3, 12), tx, .15, tz, '#b3161d');
  for (let i = 0; i < 6; i++) geo(0, new THREE.ConeGeometry(1.02 - i * .15, .72, 14), tx, .72 + i * .36, tz, i % 2 ? '#1f5a35' : '#28683e', 0, i * .4);
  for (let i = 0; i < 46; i++) { const t = i / 46, y = .52 + t * 2.05, r = (1.02 - t * .86) * .93, a = i * 2.4; geo(0, new THREE.SphereGeometry(i % 3 ? .055 : .035, 8, 6), tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, ['#d3202a', '#f0c23c', '#f6f1e6'][i % 3]); }
  geo(0, idx(new THREE.OctahedronGeometry(.17, 0)), tx, 2.98, tz, '#ffd34a', 0, .4, 0); solid(tx - .75, 0, tz - .75, tx + .75, 2.4, tz + .75);
  for (let q = 0; q < 3; q++) { const P = [], C = []; for (let i = q; i < 66; i += 3) { const t = i / 66, y = .5 + t * 2.2, r = (1.02 - t * .84) * .99, a = i * .62; P.push(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r); C.push(...col(['#ffcf6a', '#ff6a5a', '#7fd0ff', '#9dff9a'][i % 4])); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); glowBall(0, tx, 2.98, tz, .01, '#ffd97a', 0); const m = new THREE.Points(g, new THREE.PointsMaterial({ size: .2, map: SK.soft, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); floorsG[0].add(m); anims.push(t => m.material.opacity = .45 + .55 * Math.sin(t * 2.4 + q * 2.1)); }
  glowBall(0, tx, 2.98, tz, .55, '#ffd97a', .7); glowBall(0, -4.86, 1.42, 4.3, .5, '#ffb35c', .25);
  // beyaz ev ve çit
  const hx = -5.1, hz = 3.7; box(0, hx - .75, 0, hz - .5, hx + .75, 1.25, hz + .5, '#fbf8f2', { skip: 'b' });
  for (const s of [-1, 1]) geo(0, new THREE.BoxGeometry(1.18, .09, 1.24), hx + s * .42, 1.6, hz, '#ffffff', 0, 0, -s * .72); for (let i = 0; i < 6; i++) box(0, hx - .7 + i * .117, 1.25 + i * .12, hz - .45, hx + .7 - i * .117, 1.37 + i * .12, hz + .45, '#fbf8f2');
  for (const s of [-1, 1]) { const z = hz + s * .5, bz = (a, y0, b, y1, t, c) => box(0, hx + a, y0, Math.min(z, z + s * t), hx + b, y1, Math.max(z, z + s * t), c); bz(-.2, 0, .2, .82, .03, '#b3161d'); bz(-.62, .5, -.34, .85, .03, '#b3161d'); bz(.34, .5, .62, .85, .03, '#b3161d'); for (const o of [-.62, .34]) { bz(o + .12, .5, o + .16, .85, .045, '#fff'); bz(o, .66, o + .28, .69, .045, '#fff'); } geo(0, cyl(.16, .16, .05, 14), hx, 1.42, z + s * .02, '#b3161d', Math.PI / 2); }
  box(0, hx + .35, 1.5, hz - .1, hx + .55, 2.15, hz + .1, '#b3161d'); solid(hx - .8, 0, hz - .55, hx + .8, 2, hz + .55);
  for (let i = 0; i < 17; i++) { const x = -8.6 + i * .33; box(0, x, 0, 5.02, x + .2, .62 + (i % 2) * .06, 5.07, '#fff'); } box(0, -8.6, .2, 5.07, -3.1, .27, 5.1, '#fff'); box(0, -8.6, .45, 5.07, -3.1, .52, 5.1, '#fff'); solid(-8.6, 0, 5, -3.05, .7, 5.12);
  for (const [x, y, z, r] of [[-8.7, 3, 5.6, .12], [-6.3, 2.75, 5, .15], [-5.2, 3.05, 5.6, .11], [-4, 2.7, 4.6, .14], [-2.9, 3, 5.3, .12], [-9.4, 2.8, 4.6, .13]]) { geo(0, new THREE.SphereGeometry(r, 14, 10), x, y, z, '#c8161f'); box(0, x - .006, y, z - .006, x + .006, 3.7, z + .006, '#e8d9a8', { skip: 'tb' }); geo(0, cyl(.04, .04, .05, 8), x, y + r, z, '#e8b93a'); }
  // sütun, saat, ekran
  for (const [x, z] of [[4.6, 4]]) { box(0, x - .38, 0, z - .38, x + .38, 3.7, z + .38, '#cfc8bd', { skip: 'tb', solid: 1 }); clock(0, x, 2.6, z + .4); box(0, x + .4, 2.1, z + .1, x + 1.9, 2.95, z + .18, DARK); panel(0, x + 1.15, 2.525, z + .2, 1.4, .78, 's', (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0b3f9c'); g.addColorStop(1, '#1f86d8'); c.fillStyle = g; c.fillRect(0, 0, w, h); emblem(c, w / 2, h * .42, h * .27); c.fillStyle = '#fff'; c.font = `${h * .14}px "Paytone One"`; c.textAlign = 'center'; c.fillText('KANTİN KOLEJİ', w / 2, h * .88); }, 200); }
  easel(0, 3.3, 5.9, 1.25, 1.05, 's', (c, w, h) => { c.fillStyle = '#23272a'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#f3efe6'; c.font = `${h * .17}px "Paytone One"`; c.fillText('HOŞ GELDİNİZ', w / 2, h * .28); c.fillStyle = '#ff9d8c'; c.font = `${h * .14}px "Paytone One"`; c.fillText('Yılbaşı kermesi', w / 2, h * .54); c.fillStyle = '#9fe0b4'; c.fillText('CUMA · KANTİN', w / 2, h * .76); c.strokeStyle = '#f3efe6'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * .2, h * .36); c.quadraticCurveTo(w / 2, h * .42, w * .8, h * .36); c.stroke(); });
  // danışma: beyaz, yeşil-kırmızı şeritli
  box(0, 6, 0, 2.9, 10.4, 1.08, 3.6, '#fbf8f2', { solid: 1, skip: 'b' }); box(0, 5.98, .62, 2.88, 10.42, .78, 3.62, '#1f7a46'); box(0, 5.98, .4, 2.88, 10.42, .56, 3.62, '#c1272d'); box(0, 5.95, 1.08, 2.85, 10.45, 1.12, 3.65, '#e6e0d6');
  panel(0, 8.2, .92, 3.63, 1.5, .24, 's', txt('DANIŞMA', '#fbf8f2', '#33383d', 'Paytone One', .8), 200); box(0, 8.9, 1.12, 3.1, 9.4, 1.5, 3.16, DARK);
  // turkuaz ve kırmızı koltuklar, beyaz sehpa
  armchair(0, 7.2, 6, .95, '#128a94', 0); armchair(0, 10.6, 7.3, 1.9, '#b3161d', 1);
  box(0, 7.6, .4, 7, 9.2, .46, 7.8, '#fff'); for (const [x, z] of [[7.65, 7.05], [9.1, 7.05], [7.65, 7.7], [9.1, 7.7]]) box(0, x, 0, z, x + .05, .4, z + .05, METAL); box(0, 8.1, .46, 7.2, 8.45, .49, 7.45, '#c1272d'); solid(7.6, 0, 7, 9.2, .5, 7.8);
  // cam bölmeli ofis (sağ duvar)
  panel(0, 11.88, 1.55, 6.9, 5.6, 3, 'w', (c, w, h) => {
    c.fillStyle = '#d9d2c5'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe9dd'; c.fillRect(0, 0, w, h * .4); c.fillStyle = '#6b4a34'; c.fillRect(w * .1, h * .62, w * .28, h * .05); c.fillRect(w * .62, h * .6, w * .26, h * .05); c.fillStyle = '#33383d'; c.fillRect(w * .17, h * .47, w * .1, h * .13); c.fillRect(w * .7, h * .45, w * .1, h * .13); c.fillStyle = '#c1272d'; c.fillRect(w * .5, h * .3, w * .03, h * .34);
    c.fillStyle = '#cfe6ec59'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff9c'; for (const y of [.36, .44, .52, .6]) c.fillRect(0, h * y, w, h * .045); c.fillStyle = '#ffffff4d'; for (const x of [.08, .4, .73]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * (x + .07), 0); c.lineTo(w * (x - .05), h); c.lineTo(w * (x - .12), h); c.fill(); }
    c.fillStyle = '#9aa3a8'; for (let i = 0; i <= 4; i++) c.fillRect(i * w / 4 - 7, 0, 14, h); c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14);
  }, 150);
  panel(0, 0, 2.2, -2.37, 1.5, 1, 's', (c, w, h) => flag(c, 0, 0, w, h), 200);
  panel(0, 0, 1.38, -2.37, 2.6, .42, 's', txt('"Hayatta en hakiki mürşit ilimdir."', '#fffdf2', '#7a1717', 'Baloo 2', .7), 200);
  plant(0, -1.9, -2, .9); plant(0, 1.9, -2, .9); plant(0, 11.3, 9.8, 1.2); plant(0, -11.4, 9.8, 1.2); bench(0, -9, 9.8);
  // oyuncunun dolabı
  SK.locker = { x: -11.3, y: 0, z: 5.5 };
  for (let i = 0; i < 7; i++) { const z = 3.4 + i * .7, me = i === 3, c = me ? '#d8322a' : '#7d858d'; box(0, -11.9, 0, z - .35, -11.35, 2.1, z + .35, DARK, { skip: 'bw' }); box(0, -11.35, .06, z - .32, -11.32, 2.06, z + .32, c); for (let k = 0; k < 4; k++) box(0, -11.32, 1.6 + k * .08, z - .16, -11.31, 1.63 + k * .08, z + .16, '#22272b'); box(0, -11.32, .95, z + .2, -11.27, 1.14, z + .24, '#eee'); }
  solid(-11.9, 0, 3.05, -11.32, 2.1, 7.95);
  panel(0, -11.3, 2.4, 5.5, 1.7, .42, 'e', txt('DOLABIM', '#d8322a', '#fff', 'Paytone One', .78));
  box(0, -11.32, 0, 4.7, -9.9, .012, 6.3, '#d8322a', { skip: 'b' }); box(0, -11.32, 0, 4.78, -9.98, .016, 6.22, '#f6b420', { skip: 'b' });
  poster(0, -11.88, 1.95, 9.1, 'e', 1.1, 1.3, 'KOŞMAK\nYASAK!', '#f6b420', '#7d1a14');
  poster(0, 5, 1.9, -2.37, 's', 1.4, 1, 'KERMES\nCUMA GÜNÜ', '#2f63a8', '#fff'); poster(0, -5, 1.9, -2.37, 's', 1.4, 1, 'KANTİN\nLİSE KATINDA', '#d8322a', '#fff3cf');
  lockers(0, 13, 6, 2.5, -1, 2);
  // parlak zemin: lambaların aşağıda yansıması
  for (const l of lamps) if (l.f === 0 && l.y > 3) mirror(l.x, l.z, 1.5, .4);
  for (const [x, w] of [[0, 4.6], [-7.6, 3], [7.6, 3]]) mirror(x, 10.2, w, .5, '#cfe4f2');
  const base = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ color: '#cfc4b2' })); base.rotation.x = -Math.PI / 2; base.position.y = -4; floorsG[0].add(base);
}
function idx(g) { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return g; }
let _soft; function mirror(x, z, w, d, c = '#ffffff') {
  _soft = _soft || canvasTex(64, 64, (k, W) => { const im = k.createImageData(W, W); for (let i = 0; i < W * W; i++) { const a = Math.abs(i % W / (W - 1) * 2 - 1), b = Math.abs((i / W | 0) / (W - 1) * 2 - 1), v = (1 - a ** 3) * (1 - b ** 2); im.data.set([255, 255, 255, 255 * v], i * 4); } k.putImageData(im, 0, 0); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + .9, d + .9), new THREE.MeshBasicMaterial({ map: _soft, color: c, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, -3.6, z); m.renderOrder = -2; floorsG[0].add(m);
}
let _gl; function glass(f, x, y, z, w, h) { _gl = _gl || new THREE.MeshBasicMaterial({ color: '#d4ecf2', transparent: true, opacity: .2, depthWrite: false, side: 2 }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), _gl); m.position.set(x, y, z); grp(f).add(m); }
function clock(f, x, y, z) { panel(f, x, f * H + y, z, .5, .5, 's', (c, w) => { const r = w / 2; c.fillStyle = '#cfc8bd'; c.fillRect(0, 0, w, w); c.fillStyle = '#2b2f33'; c.beginPath(); c.arc(r, r, r, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(r, r, r * .84, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { c.lineWidth = 3; const a = i * Math.PI / 6; c.beginPath(); c.moveTo(r + Math.cos(a) * r * .7, r + Math.sin(a) * r * .7); c.lineTo(r + Math.cos(a) * r * .78, r + Math.sin(a) * r * .78); c.stroke(); } for (const [a, l, k] of [[-.4, .45, 7], [1.2, .62, 4]]) { c.lineWidth = k; c.beginPath(); c.moveTo(r, r); c.lineTo(r + Math.cos(a) * r * l, r + Math.sin(a) * r * l); c.stroke(); } }, 200); }

/* ---------- bahçe ve dış cephe ---------- */
const ANT = '#4d525b', LGR = '#9aa3b0', KIR = '#c1202b', BEY = '#f6f6f4', WX = 13;
let _fw; function facWin(ax, k, c, y, w, h, n) { // kırmızı-gri cephedeki beyaz çerçeveli pencere grubu
  _fw = _fw || new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g, W, Hh) => { const q = g.createLinearGradient(0, 0, W * .5, Hh); q.addColorStop(0, '#a9c3d6'); q.addColorStop(.5, '#6f8799'); q.addColorStop(1, '#3f505e'); g.fillStyle = q; g.fillRect(0, 0, W, Hh); g.fillStyle = '#e9eef0'; g.fillRect(0, 0, W, Hh * .3); g.fillStyle = '#ffffff30'; g.beginPath(); g.moveTo(W * .5, 0); g.lineTo(W * .8, 0); g.lineTo(W * .4, Hh); g.lineTo(W * .1, Hh); g.fill(); }) });
  const L = c - w / 2, b = (a, y0, d, y1, t) => ax === 'x' ? box('o', a, y0, k, d, y1, k + t, BEY, { skip: 'n' }) : box('o', k - t, y0, a, k, y1, d, BEY, { skip: 'e' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), _fw); ax === 'x' ? m.position.set(c, y + h / 2, k + .03) : (m.position.set(k - .03, y + h / 2, c), m.rotation.y = -Math.PI / 2); outG.add(m);
  b(L - .1, y - .1, L + w + .1, y, .1); b(L - .1, y + h, L + w + .1, y + h + .1, .1); for (let i = 0; i <= n; i++) { const a = L + i * w / n; b(a - .05, y, a + .05, y + h, .09); } b(L, y + h * .32, L + w, y + h * .32 + .05, .07);
}
function tree(x, z, k, f = 'o') { geo(f, cyl(.13 * k, .2 * k, 2 * k), x, k, z, '#6b4c35'); for (const [a, b, c, r] of [[0, 2.7, 0, 1], [.6, 2.3, .3, .7], [-.6, 2.4, -.2, .75], [.1, 3.3, -.2, .7]]) geo(f, new THREE.SphereGeometry(r * k, 10, 8), x + a * k, b * k, z + c * k, b > 3 ? '#6fae55' : '#558f45'); }
function bahce() {
  box('o', -40, -.3, Z1 + .1, 40, 0, GZ, '#ffffff', { mat: 'brick', skip: 'bnsew' }); box('o', -60, -.4, Z0, -40, -.02, GZ, '#86a06c', { skip: 'bnsew' });
  const zf = 10.62, zf2 = 10.78;
  // ana cephe: alt kat açık gri, üst iki kat antrasit; giriş boşluğu
  const F = (a, b, y0, y1, c, t = zf2) => box('o', a, y0, zf, b, y1, t, c, { skip: 'n' });
  F(-24.4, -5.6, 0, 4, LGR); F(-24.4, -5.6, 4, 12.2, ANT); F(-5.6, -2.5, 0, 12.6, KIR, 11.1); F(-2.5, 2.5, 3.6, 12.2, ANT); F(2.5, 4.4, 0, 12.6, KIR, 11.1); F(4.4, WX, 0, 4, LGR); F(4.4, WX, 4, 12.2, ANT);
  F(-2.5, -2.38, 0, 3.6, BEY); F(2.38, 2.5, 0, 3.6, BEY); solid(-5.6, 0, 10.6, -2.42, 4, 11.1); solid(2.42, 0, 10.6, 4.4, 4, 11.1); solid(-24.4, 0, 10.6, -5.6, 4, 10.8); solid(4.4, 0, 10.6, WX, 4, 10.8);
  F(-24.4, -5.6, 3.92, 4.08, BEY, 10.86); F(4.4, WX, 3.92, 4.08, BEY, 10.86); for (const x of [-24.4, -15.2, -5.8, 4.4]) F(x, x + .2, 0, 12.2, BEY, 10.88);
  for (let f = 0; f < 3; f++) { for (const x of [-22, -18, -12.8, -8.4]) facWin('x', zf2, x, f * 4 + 1.35, 3, 1.6, 4); for (const x of [6.7, 10.6]) facWin('x', zf2, x, f * 4 + 1.35, 2.7, 1.6, 4); if (f) facWin('x', zf2, 0, f * 4 + .9, 4.2, 2.2, 5); facWin('x', 11.1, 3.45, f * 4 + 1.5, 1.2, 1.2, 2); }
  // giriş saçağı
  box('o', -2.9, 3.2, 10.7, 2.9, 3.42, 13.2, '#3a3f46'); for (const x of [-2.6, 2.45]) { box('o', x, 0, 12.9, x + .15, 3.2, 13.05, BEY, { skip: 'tb' }); solid(x, 0, 12.9, x + .15, 3.2, 13.05); }
  // tabela
  panel('o', -4.05, 8.9, 11.12, 2.9, 4.4, 's', (c, w, h) => { c.fillStyle = KIR; c.fillRect(0, 0, w, h); emblem(c, w / 2, h * .3, w * .27); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `${w * .21}px "Paytone One"`; c.fillText('Kantin', w / 2, h * .66); c.fillText('Koleji', w / 2, h * .8); }, 110);
  // yan kanat (batıya bakar)
  const W = (z0, z1, y0, y1, c, t = 0) => box('o', WX - t, y0, z0, WX + 9, y1, z1, c, { skip: 'n' });
  W(10.8, 29.6, 0, 4, LGR); W(10.8, 29.6, 4, 12.2, ANT); W(10.8, 13.2, 0, 12.4, KIR, .25); W(10.8, 29.6, 3.92, 4.08, BEY, .08); for (const z of [13.2, 21.2, 29.4]) W(z, z + .2, 0, 12.2, BEY, .1); solid(WX - .25, 0, 10.8, WX + 9, 4, 29.7);
  for (let f = 0; f < 3; f++) { facWin('z', WX - .25, 12, f * 4 + 1.5, 1.4, 1.1, 2); for (const z of [15.3, 19.2, 23.5, 27.4]) facWin('z', WX, z, f * 4 + 1.35, 3, 1.6, 4); }
  // kırmızı çatı saçağı ve kuleler
  box('o', -25, 12.2, 9, WX + .2, 12.75, 11.9, KIR); box('o', WX - 1.1, 12.2, 9, WX + 9.6, 12.75, 30.4, KIR); box('o', -24.6, 12.1, 10.6, WX - .9, 12.2, 11.8, BEY, { skip: 't' }); box('o', WX - 1, 12.1, 10.8, WX + 1, 12.2, 30.2, BEY, { skip: 't' });
  for (const [x, w] of [[-8.5, 4.4], [2.6, 4]]) { box('o', x, 12.7, 5.5, x + w, 15.2, 9.5, '#525964'); box('o', x - .15, 15.2, 5.3, x + w + .15, 15.4, 9.7, '#6b737e'); }
  for (const x of [-6.4, 5.2]) { box('o', x - .5, 0, 11.6, x + .5, .95, 12.6, '#235233', { solid: 1, skip: 'b' }); }
  // yerdeki amblem
  const e = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.6), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 512, (c, w) => { c.globalAlpha = .9; emblem(c, w / 2, w / 2, w / 2); }) })); e.rotation.x = -Math.PI / 2; e.position.set(-7.5, .015, 20.5); outG.add(e);
  // bayrak direkleri, büst
  box('o', 8, 0, 15.6, 11.6, .22, 23.6, '#2a2c30', { solid: 1, skip: 'b' });
  const cloth = (x, z, y, draw) => { const g = new THREE.PlaneGeometry(1.7, 1.13, 8, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 3.4) * .1); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: 2, map: canvasTex(192, 128, draw) })); m.position.set(x - .9, y, z); outG.add(m); (SK.flags = SK.flags || []).push(m); };
  [[16.2, '#2f6fb5'], [18, 0], [21.6, KIR], [23, '#2f8a4a']].forEach(([z, c], i) => { geo('o', cyl(.035, .05, 7.4, 8), 8.6, 3.9, z, '#e4e7e9'); geo('o', new THREE.SphereGeometry(.08, 8, 6), 8.6, 7.62, z, '#e8c23c'); cloth(8.6, z, 6.95, (k, w, h) => { if (!c) flag(k, 0, 0, w, h); else { k.fillStyle = c; k.fillRect(0, 0, w, h); emblem(k, w / 2, h / 2, h * .34); } }); });
  box('o', 9.3, .22, 19.3, 10.3, 1.7, 20.3, '#f4f2ec', { skip: 'b', solid: 1 }); geo('o', new THREE.CapsuleGeometry(.26, .16, 4, 12), 9.8, 1.95, 19.8, '#b48a35', 0, 0, 0); geo('o', new THREE.SphereGeometry(.2, 14, 12), 9.8, 2.42, 19.8, '#b48a35');
  for (let z = 13.6; z < 29; z += .5) box('o', 11.9, 0, z, 11.95, 1.05, z + .05, '#c9ced2', { skip: 'b' }); box('o', 11.86, 1.02, 13.6, 11.99, 1.09, 29, '#c9ced2'); solid(11.85, 0, 13.6, 12, 1.1, 29);
  // bahçe duvarı ve kapı
  const fence = (ax, k, a, b) => { ax === 'x' ? box('o', a, 0, k - .1, b, .7, k + .1, LGR) : box('o', k - .1, 0, a, k + .1, .7, b, LGR); for (let u = a + .1; u < b; u += .28) ax === 'x' ? box('o', u, .7, k - .02, u + .05, 2, k + .02, ANT, { skip: 'b' }) : box('o', k - .02, .7, u, k + .02, 2, u + .05, ANT, { skip: 'b' }); ax === 'x' ? box('o', a, 1.85, k - .03, b, 1.93, k + .03, ANT) : box('o', k - .03, 1.85, a, k + .03, 1.93, b, ANT); ax === 'x' ? solid(a, 0, k - .15, b, 2, k + .15) : solid(k - .15, 0, a, k + .15, 2, b); };
  fence('x', 30, -23.6, -2.2); fence('x', 30, 2.2, WX); fence('z', -23.6, 10.8, 30); solid(-2.2, 0, 29.95, 2.2, 2.4, 30.2); gateC = colliders[colliders.length - 1];
  for (const x of [-2.5, 2.1]) box('o', x, 0, 29.8, x + .4, 2.9, 30.2, KIR, { solid: 1 }); box('o', -2.6, 2.9, 29.75, 2.6, 3.6, 30.25, KIR); panel('o', 0, 3.25, 29.73, 4.6, .55, 'n', txt('OKUL ÇIKIŞI', KIR, '#fff', 'Paytone One', .8), 128);
  for (let x = -2; x < 2; x += .25) box('g', x, .1, 29.98, x + .05, 2.3, 30.03, ANT); box('g', -2.1, 1.2, 29.96, 2.1, 1.28, 30.05, ANT); panel('o', 0, 3.25, 30.27, 4.6, .55, 's', txt('KANTİN KOLEJİ', KIR, '#fff', 'Paytone One', .8), 128);
  for (const [x, z, k] of [[-20.5, 14.5, 1], [-20.8, 21.5, 1.15], [-20.3, 27, .95], [-13, 27.8, 1]]) { tree(x, z, k); box('o', x - .7, 0, z - .7, x + .7, .3, z + .7, LGR, { skip: 'b' }); solid(x - .7, 0, z - .7, x + .7, 2, z + .7); }
  for (const x of [-16.5, -9.5]) { box('o', x - .9, .42, 27.6, x + .9, .48, 28, WOOD); for (const s of [-.75, .65]) box('o', x + s, 0, 27.65, x + s + .1, .42, 27.95, DARK); solid(x - .9, 0, 27.6, x + .9, .5, 28); }
  // kaçış noktası: duvarın iki yanında kasalar
  for (const [x, z, h] of [[-18.8, 29.5, .5], [-18.05, 29.5, .9], [-18.8, 30.55, .5], [-18.05, 30.55, .9]]) { box('o', x - .34, 0, z - .3, x + .34, h, z + .3, '#b98a55', { solid: 1, skip: 'b' }); for (let y = .12; y < h; y += .2) box('o', x - .35, y, z - .31, x + .35, y + .03, z + .31, '#8a6236'); }
  // güneşin gölgeleri
  const D = [.03, .04, .09], fg = (a, b, y1, h, z, al) => fxq('o', 'dark', [[a, y1, z], [b, y1, z], [b, y1 - h, z], [a, y1 - h, z]], D, [al, al, 0, 0]);
  fg(-24.4, -5.6, 12.1, 1.5, zf2 + .115, .5); fg(4.4, WX, 12.1, 1.5, zf2 + .115, .5); fg(-5.6, -2.5, 12.1, 1.2, 11.13, .42); fg(2.5, 4.4, 12.1, 1.2, 11.21, .42); fg(-2.5, 2.5, 12.1, 1.5, zf2 + .115, .5); fg(-5.6, 4.4, 3.25, 1.1, 11.22, .3);
  fxq('o', 'dark', [[WX - .3, 12.1, 10.8], [WX - .3, 12.1, 29.6], [WX - .3, 10.8, 29.6], [WX - .3, 10.8, 10.8]], D, [.45, .45, 0, 0]);
  softRect('o', -2.5, 10.8, 3, 12.6, .03, .5, .34);
  for (const [x, z, k] of [[-20.5, 14.5, 1], [-20.8, 21.5, 1.15], [-20.3, 27, .95], [-13, 27.8, 1]]) for (const [a, b, r] of [[1.5, -1.8, 1.15], [2.1, -2.2, .85], [1, -2.2, .8]]) { const n = 14, X = x + a * k, Z = z + b * k; for (let i = 0; i < n; i++) { const p = i / n * 6.283, q = (i + 1) / n * 6.283, c = (u, v) => [X + Math.cos(u) * r * k * v * 1.2, .025, Z + Math.sin(u) * r * k * v]; fxq('o', 'dark', [[X, .025, Z], [X, .025, Z], c(q, .7), c(p, .7)], D, .3); fxq('o', 'dark', [c(p, .7), c(q, .7), c(q, 1.1), c(p, 1.1)], D, [.3, .3, 0, 0]); } }
  for (const z of [16.2, 18, 21.6, 23]) fxq('o', 'dark', [[8.6, .24, z - .03], [8.6, .24, z + .05], [11.6, .24, z - 3.7], [11.6, .24, z - 3.8]], D, .35);
  // çiçeklikler
  for (const [x0, x1] of [[-23.2, -7.2], [6, 11.2]]) { box('o', x0, 0, 10.8, x1, .35, 11.7, '#c9ced2', { skip: 'b', solid: 1 }); box('o', x0 + .08, .35, 10.88, x1 - .08, .37, 11.62, '#5a4030', { skip: 'b' }); for (let x = x0 + .3, i = 0; x < x1 - .2; x += .42, i++) { const z = 11.05 + (i % 3) * .2; geo('o', new THREE.SphereGeometry(.2, 7, 6), x, .46, z, i % 2 ? '#3f7d3c' : '#56934a'); for (const o of [-.1, .08]) geo('o', new THREE.SphereGeometry(.06, 6, 5), x + o, .63 + o * .3, z + .08, ['#e33a3f', '#ffd34a', '#ffffff'][i % 3]); } }
  // çevre: sokak, evler, ağaçlar
  [[-34, 44, 9, 9, '#d8c3a0'], [-20, 47, 10, 12, '#c98f78'], [-6, 46, 8, 8, '#e0d3b8'], [8, 48, 11, 13, '#b9c2c4'], [24, 45, 9, 9, '#d9b28c']].forEach(([x, z, w, h, c]) => { box('o', x - w / 2, 0, z, x + w / 2, h, z + 8, c, { skip: 'bs' }); box('o', x - w / 2 - .3, h, z - .3, x + w / 2 + .3, h + .5, z + 8, '#9c4a38'); for (let i = 0; i < 3; i++) for (let j = 0; j < h / 3.2 - .6; j++) box('o', x - w * .34 + i * w * .27, 1.4 + j * 3, z - .04, x - w * .34 + i * w * .27 + 1.3, 2.9 + j * 3, z, '#5d7383', { skip: 's' }); });
  for (let i = 0; i < 4; i++) tree(-30 - (i % 2) * 3, 12 + i * 6, 1.8);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 24, 14), new THREE.MeshBasicMaterial({ side: 1, fog: false, depthWrite: false, map: canvasTex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h * .55); g.addColorStop(0, '#3f86c9'); g.addColorStop(.6, '#8dbfe6'); g.addColorStop(1, '#dfeaf0'); c.fillStyle = g; c.fillRect(0, 0, w, h); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const x = r() * w, y = h * (.12 + r() * .32), q = 18 + r() * 34; for (let k = 0; k < 12; k++) { const X = x + (r() - .5) * q * 4.6, Y = y + (r() - .5) * q * .7, R = q * (.35 + r() * .6); for (const o of [-w, 0, w]) { const G = c.createRadialGradient(X + o, Y, 0, X + o, Y, R); G.addColorStop(0, '#ffffff70'); G.addColorStop(1, '#ffffff00'); c.fillStyle = G; c.fillRect(X + o - R, Y - R, R * 2, R * 2); } } } }) })); sky.renderOrder = -3; outG.add(sky); SK.sky = sky;
}
const d = (c, s) => ({ c, w: 1.4, leaf: s });
function ortaokul() {
  const f = 1;
  wall(f, 'x', -2.5, -18, 18, [d(-16.3, -1), d(-4.3, -1), d(7.7, -1)]);
  for (const x of [-6, 6]) wall(f, 'z', x, Z0, -2.5);
  classroom(f, -18, -6, Z0, -2.5, '5-A', '3/4 + 1/4 = ?\nÖdev: sayfa 42');
  classroom(f, -6, 6, Z0, -2.5, '6-B', 'Özne + Yüklem\n"Ali kantine koştu."');
  classroom(f, 6, 18, Z0, -2.5, '7-C', 'Güneş Sistemi\nMerkür, Venüs, Dünya');
  wall(f, 'x', 2.5, X0, X1, [d(-22.3, 1), d(-9.5, 1), d(-1.2, 1), d(3.6, 1), d(9.5, 1), d(13.7, 1)]);
  for (const x of [-12, 12]) wall(f, 'z', x, 2.5, Z1);
  classroom(f, X0, -12, 2.5, Z1, '8-A', 'LGS\'ye 158 gün!\nTest saati: 14.00');
  classroom(f, 12, X1, 2.5, Z1, '8-B', 'a² + b² = c²\nPisagor');
  atolyeler();
  lockers(f, -7.6, 8, 2.5, -1, 5); lockers(f, -13.6, 8, -2.5, 1, 1); lockers(f, 10.6, 8, -2.5, 1, 6);
  poster(f, 1.6, 1.9, 2.37, 'n', 1, 1.2, 'ELLERİNİ\nYIKA', '#fff', '#2f63a8'); poster(f, 6.2, 1.9, 2.37, 'n', 1.7, 1, 'BİLİM ŞENLİĞİ\n5-6-7-8', '#d9772b', '#fff');
  poster(f, 1.6, 1.9, -2.37, 's', 1.7, 1, 'KİTAP OKU\nDÜNYAN BÜYÜSÜN', '#7a3f8f', '#fff'); plant(f, -17.4, -2.1); plant(f, 17.4, -2.1);
}
function lise() {
  const f = 2, Y = 8;
  wall(f, 'x', -2.5, -18, 18, [d(-16.3, -1), d(-4.3, -1), d(7.7, -1)]);
  for (const x of [-6, 6]) wall(f, 'z', x, Z0, -2.5);
  classroom(f, -18, -6, Z0, -2.5, '9-A', 'Mol = m / MA\nPeriyodik tablo');
  SK.board = classroom(f, -6, 6, Z0, -2.5, '10-B', 'Tanzimat 1839\nIslahat 1856');
  classroom(f, 6, 18, Z0, -2.5, '11-C', 'lim x→0 sin x / x = 1');
  const KD = c => ({ c, w: 2, h: 2.6, frame: '#a3231c' });
  wall(f, 'x', 2.5, X0, -10, [d(-22.3, 1)]); wall(f, 'x', 2.5, -10, 10, [KD(-7.4), KD(7.4)], id => id === 's' ? '#b57a45' : WBAND[2]); wall(f, 'x', 2.5, 10, X1, [d(11.7, 1)]);
  for (const x of [-10, 10]) wall(f, 'z', x, 2.5, Z1, [], id => id === (x < 0 ? 'e' : 'w') ? '#b57a45' : WBAND[2]);
  classroom(f, X0, -10, 2.5, Z1, '12-A', 'YKS geri sayım\nBol paragraf çöz!');
  classroom(f, 10, X1, 2.5, Z1, '12-B', 'F = m · a\nNewton amca');
  lockers(f, -13.6, 7, -2.5, 1, 1); lockers(f, 11, 7, -2.5, 1, 4); lockers(f, -16.4, 6, 2.5, -1, 3); lockers(f, -2.2, 7, -2.5, 1, 3);
  kantin(f, Y);
}
function kantin(f, Y) {
  const RED = '#d8322a', MUS = '#f6b420';
  // koridor tabelası
  box(f, -3.6, Y + 2.65, 2.2, 3.6, Y + 3.6, 2.4, '#8b1d17'); panel(f, 0, Y + 3.12, 2.18, 7, .85, 'n', txt('KANTİN', RED, '#ffe9a8', 'Paytone One', .95, MUS), 128);
  for (let i = 0; i < 12; i++) box(f, -3.6 + i * .6, Y + 2.35, 1.95, -3 + i * .6, Y + 2.65, 2.4, i % 2 ? '#fff4dc' : RED);
  poster(f, -4.9, 1.75, 2.37, 'n', 1.3, 1.5, 'TOST\n+\nAYRAN\n35₺', MUS, '#8b1d17'); poster(f, 4.9, 1.75, 2.37, 'n', 1.3, 1.5, 'VERESİYE\nYOKTUR!', '#1f4a3d', '#fff');
  poster(f, 0, 1.55, 2.37, 'n', 2.6, 1.1, 'BUGÜN BİFTEK VAR', '#fff4dc', RED);
  // damalı fayans duvar altı
  for (let x = -9.9, i = 0; x < 9.85; x += .33, i++) for (let j = 0; j < 2; j++) box(f, x, Y + 1.31 + j * .33, 10.36, Math.min(x + .33, 9.9), Y + 1.64 + j * .33, 10.4, (i + j) % 2 ? '#fff' : RED, { skip: 'btsew' });
  // tezgâh
  box(f, -7, Y, 7.2, 7, Y + 1, 7.9, id => id === 'n' ? RED : '#e9dfc8', { solid: 1, skip: 'b' }); box(f, -7.05, Y + 1, 7.1, 7.05, Y + 1.06, 7.95, '#5a3b22');
  for (let x = -6.8; x < 6.9; x += .7) box(f, x, Y + .12, 7.17, x + .35, Y + .9, 7.2, '#fff4dc', { skip: 's' });
  // vitrin camı
  const gl = new THREE.MeshBasicMaterial({ color: '#cfeaf0', transparent: true, opacity: .16, depthWrite: false, side: 2 });
  const g = (w, h, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), gl); m.position.set(x, y, z); m.rotation.x = rx; floorsG[f].add(m); };
  g(4.6, .42, -3.2, Y + 1.27, 7.12); g(4.6, .45, -3.2, Y + 1.48, 7.34, Math.PI / 2);
  for (const x of [-5.5, -.95]) box(f, x, Y + 1.06, 7.1, x + .04, Y + 1.5, 7.56, METAL); box(f, -5.5, Y + 1.48, 7.54, -.91, Y + 1.51, 7.58, METAL);
  // yazar kasa
  box(f, 5.4, Y + 1.06, 7.35, 6, Y + 1.22, 7.8, '#3d454b'); box(f, 5.45, Y + 1.22, 7.4, 5.95, Y + 1.42, 7.6, '#525c63'); box(f, 5.55, Y + 1.3, 7.38, 5.85, Y + 1.38, 7.4, '#8fe08a', { mat: 'glow' });
  // arka raflar + menü
  box(f, -5, Y, 9.95, -.4, Y + .9, 10.4, '#e9dfc8', { skip: 'bs', solid: 1 }); box(f, -5.05, Y + .9, 9.9, -.35, Y + .96, 10.4, '#5a3b22');
  box(f, -5, Y + 1.5, 10.02, -.4, Y + 1.54, 10.4, '#5a3b22'); solid(-5, Y, 9.95, -.4, Y + 2, 10.4);
  panel(f, 0, Y + 2.82, 10.37, 8.4, 1.15, 'n', (c, w, h) => {
    c.fillStyle = '#1d3a31'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a5a33'; c.lineWidth = 14; c.strokeRect(0, 0, w, h);
    c.fillStyle = '#ffe08a'; c.font = `${h * .24}px "Paytone One"`; c.textAlign = 'center'; c.fillText('MENÜ', w / 2, h * .28);
    c.font = `${h * .15}px "Baloo 2"`; const M = [['Simit', 10], ['Ayran', 12], ['Çikolata', 15], ['Cips', 18], ['Kola', 20], ['Tost', 30], ['Hamburger', 45], ['Döner', 60], ['Biftek', 100]];
    M.forEach(([a, b], i) => { const cx = (i % 3 + .5) * w / 3, y = h * (.5 + Math.floor(i / 3) * .18); c.fillStyle = '#f7f3e4'; c.textAlign = 'left'; c.fillText(a, cx - w * .12, y); c.textAlign = 'right'; c.fillStyle = '#ffb35c'; c.fillText(b + '₺', cx + w * .12, y); });
  });
  // ızgara ve davlumbaz
  box(f, 1, Y, 9.8, 4.2, Y + .9, 10.4, '#b8bfc3', { solid: 1, skip: 'bs' }); box(f, 1.2, Y + .9, 9.88, 4, Y + .94, 10.35, '#2b2f32');
  for (let x = 1.3; x < 4; x += .2) box(f, x, Y + .94, 9.9, x + .04, Y + .955, 10.33, '#8e4b2c');
  box(f, 1.1, Y + 2.02, 9.7, 4.1, Y + 2.2, 10.4, METAL);
  // döner ocağı
  geo(f, cyl(.05, .05, 1), 5, Y + 1.45, 10.1, METAL); geo(f, cyl(.24, .13, .72, 12), 5, Y + 1.42, 10.1, '#9c5a2f'); box(f, 4.55, Y, 9.85, 5.45, Y + .92, 10.4, '#b8bfc3', { solid: 1, skip: 'b' }); box(f, 4.65, Y + .92, 10.32, 5.35, Y + 1.95, 10.38, '#e8732c', { mat: 'glow' });
  // altın tost vitrini
  box(f, -6.5, Y, 9.75, -5.6, Y + 1.05, 10.4, '#1f4a3d', { solid: 1, skip: 'b' }); box(f, -6.55, Y + 1.05, 9.7, -5.55, Y + 1.1, 10.4, MUS);
  panel(f, -6.05, Y + .75, 9.73, .8, .3, 'n', txt('ALTIN TOST', '#1f4a3d', '#ffd34a', 'Paytone One', .7), 200);
  // içecek dolabı (sol taraf kapatır)
  box(f, -9.9, Y, 7.35, -7, Y + 2.1, 8, id => id === 'n' ? '#eaf6fa' : '#b3221b', { skip: 'b' }); solid(-9.9, Y, 7.2, -7, Y + 2.1, 8);
  for (const y of [.35, .95, 1.55, 2.1]) box(f, -9.9, Y + y, 7.02, -7, Y + y + .05, 7.35, '#f2f2f2'); for (const x of [-9.9, -8.48, -7.06]) box(f, x, Y + .1, 7, x + .06, Y + 2.15, 7.35, '#b3221b'); box(f, -9.9, Y, 7, -7, Y + .35, 7.35, '#b3221b', { skip: 'b' }); solid(-9.9, Y, 7, -7, Y + .9, 7.36);
  panel(f, -8.45, Y + 2.36, 7.0, 2.9, .4, 'n', txt('BUZ GİBİ', '#b3221b', '#fff', 'Paytone One', .8)); lamps.push({ x: -8.45, y: Y + 1.6, z: 6.4, f, c: [.7, .95, 1.1], i: .5 });
  // yan raflar
  for (const s of [-1, 1]) {
    const a = s < 0 ? -9.88 : 9.48, b = a + .4;
    for (const y of [.1, .75, 1.35]) box(f, a, Y + y, 3.6, b, Y + y + .05, 6.1, '#d8dcdd'); box(f, s < 0 ? a : b - .04, Y, 3.6, s < 0 ? a + .04 : b, Y + 1.95, 6.1, MUS); for (const z of [3.56, 6.1]) box(f, a, Y, z, b, Y + 1.95, z + .04, RED);
    solid(a, Y, 3.56, b, Y + 1.95, 6.14);
  }
  // ahşap çıta kaplama
  box(f, -9.9, Y, 10.37, 9.9, Y + 1.27, 10.4, '#b57a45', { skip: 'btsew' });
  for (let z = 2.75; z < 10.3; z += .24) for (const x of [-9.9, 9.87]) box(f, x, Y + .1, z, x + .03, Y + 1.25, z + .1, '#9c6334', { skip: 'b' });
  for (let x = -6.1; x < 6.1; x += .24) box(f, x, Y + .1, 2.6, x + .1, Y + 1.25, 2.63, '#9c6334', { skip: 'b' });
  // sarkıt lambalar
  for (const x of [-5, -2.5, 0, 2.5, 5]) { box(f, x - .01, Y + 2.62, 7.24, x + .01, Y + 3.7, 7.26, '#22262a', { skip: 'tb' }); geo(f, new THREE.CylinderGeometry(.05, .27, .24, 16, 1), x, Y + 2.52, 7.25, RED); geo(f, cyl(.235, .235, .01, 16), x, Y + 2.397, 7.25, '#ffffff'); geo(f, cyl(.055, .055, .06, 10), x, Y + 2.66, 7.25, MUS); const g = glowBall(f, x, Y + 2.34, 7.25, .5, '#ffcf85', .5); g.name = 'g'; pool(f, x, Y + 1.075, 7.5, 1, .42, '#ffd48a', .34); pool(f, x, Y + .03, 6.3, 1.5, 1.1, '#ffcf8a', .22); lamps.push({ x, y: Y + 2.2, z: 7.2, f, c: [1.15, .85, .5], i: .32 }); }
  // flama süsleri
  for (const z of [4.2, 6]) for (let i = 0; i < 34; i++) { const x = -9.6 + i * .57, y = Y + 3.42 - Math.sin((i % 11.33) / 11.33 * Math.PI) * .3; const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([-.2, 0, 0, .2, 0, 0, 0, -.34, 0, -.2, 0, 0, .2, 0, 0, 0, -.34, 0], 3)); t.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3)); t.setIndex([0, 2, 1, 3, 4, 5]); geo(f, t, x, y, z, [RED, '#fff4dc', MUS, '#2f7fc9'][i % 4]); }
  // arka raf ve tezgâh üstü süsler (çalınmaz)
  for (let i = 0; i < 9; i++) { const x = 6.1 + i * .38; for (const y of [1.55, 2.05]) { geo(f, i % 3 ? cyl(.085, .085, .22, 12) : new THREE.BoxGeometry(.2, .26, .14), x, Y + y + .13, 10.2, [RED, MUS, '#3f8a45', '#fff4dc', '#7a3f8f'][(i + (y > 2 ? 2 : 0)) % 5]); geo(f, cyl(.09, .09, .03, 12), x, Y + y + .265, 10.2, '#e9e9e4'); } }
  for (const y of [1.5, 2]) box(f, 5.9, Y + y, 10.02, 9.7, Y + y + .04, 10.38, '#5a3b22');
  for (const [x, c] of [[-.75, '#ef6aa8'], [4.6, '#4fb6a5'], [4.95, '#ffb52e']]) { geo(f, cyl(.1, .1, .2, 14), x, Y + 1.16, 7.68, c); geo(f, cyl(.105, .105, .04, 14), x, Y + 1.28, 7.68, '#c1272d'); }
  for (const x of [-4, -.2, 3.6]) { box(f, x - .09, Y + .765, 4.86, x + .09, Y + .87, 4.96, METAL); box(f, x - .08, Y + .87, 4.88, x + .08, Y + .9, 4.94, '#fff'); }
  plant(f, 9.5, 2.95, .9); plant(f, -9.5, 2.95, .9);
  // döner ve ızgara buharı
  glowBall(f, 5, Y + 1.45, 10.0, .8, '#ff8a3a', .4);
  for (let i = 0; i < 7; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: SK.soft, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); floorsG[f].add(m); fxObj.push(m); const x0 = 1.7 + (i % 3) * .85, o = i / 7; anims.push(t => { const u = (t * .22 + o) % 1; m.position.set(x0 + Math.sin(t + i * 2) * .07, Y + 1 + u * 1, 10.05); m.scale.setScalar(.25 + u * .6); m.material.opacity = Math.sin(u * Math.PI) * .2; m.updateMatrix(); }); }
  // masalar
  for (const x of [-4, -.2, 3.6]) {
    geo(f, cyl(.55, .55, .05, 18), x, Y + .74, 4.9, '#fff4dc'); geo(f, cyl(.05, .05, .72, 8), x, Y + .37, 4.9, METAL); geo(f, cyl(.3, .32, .04, 14), x, Y + .02, 4.9, DARK); solid(x - .42, Y, 4.48, x + .42, Y + .77, 5.32);
    for (const s of [-1, 1]) { geo(f, cyl(.2, .2, .05, 12), x + s * .85, Y + .46, 4.9, s > 0 ? RED : MUS); geo(f, cyl(.03, .03, .45, 6), x + s * .85, Y + .23, 4.9, METAL); geo(f, cyl(.18, .2, .03, 12), x + s * .85, Y + .015, 4.9, DARK); }
  }
  for (const x of [-6, 0, 6]) { lamp(f, x, 5, 1.15); lamp(f, x, 9, 1); }
  for (const x of [-8.6, 7.8]) windowAt(f, 'x', Z1, x, 1.8, -1);
}

/* ---------- diğer odalar ---------- */
const props = [], seats = [];
// çalınabilir eşya yeri: kat, konum, olası eşyalar, bölge
function prop(f, x, y, z, pool, zone, ry = 0) { props.push({ f, x, y: f * H + y, z, pool, zone, ry }); }
function sign(f, x, z, s, name) { panel(f, x, f * H + 2.66, z + s * .13, 1.7, .34, s > 0 ? 's' : 'n', txt(name, '#fbf6e8', '#2a2f33', 'Baloo 2', .7, BAND[f]), 160); }
function table(f, x, z, w, d, c = WOOD, h = .74) { const Y = f * H; box(f, x - w / 2, Y + h, z - d / 2, x + w / 2, Y + h + .05, z + d / 2, c); for (const a of [-1, 1]) for (const b of [-1, 1]) box(f, x + a * (w / 2 - .06) - .03, Y, z + b * (d / 2 - .06) - .03, x + a * (w / 2 - .06) + .03, Y + h, z + b * (d / 2 - .06) + .03, DARK, { skip: 'tb' }); solid(x - w / 2, Y, z - d / 2, x + w / 2, Y + h + .05, z + d / 2); }
function chair(f, x, z, c, back) { // back: arkalığın yönü (z)
  const Y = f * H; box(f, x - .2, Y + .42, z - .2, x + .2, Y + .47, z + .2, c); box(f, x - .2, Y + .47, z + back * .2 - .02, x + .2, Y + .9, z + back * .2 + .02, c); for (const a of [-.17, .14]) for (const b of [-.17, .14]) box(f, x + a, Y, z + b, x + a + .03, Y + .42, z + b + .03, DARK, { skip: 'tb' }); }
function shelf(f, x, z, w, d, books, h = 2.1) { // ortada duran veya duvara dayalı raf
  const Y = f * H, C = ['#a83a32', '#2f63a8', '#3f8a45', '#d9a23a', '#7a3f8f', '#d9d2c5', '#33605a']; for (const e of [-1, 1]) box(f, x + e * (w / 2) - .03, Y, z - d / 2, x + e * (w / 2) + .03, Y + h, z + d / 2, DWOOD);
  for (let k = 0; k < 5; k++) { const y = .08 + k * (h - .1) / 4; box(f, x - w / 2, Y + y, z - d / 2, x + w / 2, Y + y + .04, z + d / 2, WOOD); if (books && k < 4) for (let a = -w / 2 + .06, i = k * 3; a < w / 2 - .12; i++) { const t = .05 + (i * 7 % 5) * .012, q = .27 + (i * 5 % 4) * .025; if (i % 11 !== 7) box(f, x + a, Y + y + .04, z - d / 2 + .04, x + a + t, Y + y + .04 + q, z + d / 2 - .04, C[i * 3 % 7], { skip: 'b' }); a += t + .006; } }
  solid(x - w / 2, Y, z - d / 2, x + w / 2, Y + h, z + d / 2);
}
function crate(f, x, y, z, s, c = '#b98a55') { const Y = f * H + y; box(f, x - s / 2, Y, z - s / 2, x + s / 2, Y + s * .8, z + s / 2, c, { solid: y < .1 ? 1 : 0 }); box(f, x - .05, Y, z - s / 2 - .005, x + .05, Y + s * .805, z + s / 2 + .005, '#e0c79a'); }
function zemin(f, x0, z0, x1, z1, c) { box(f, x0, f * H, z0, x1, f * H + .008, z1, c, { skip: 'bnsew' }); }
function giris0() { // lobi katı: idare koridoru, kütüphane, spor salonu
  const f = 0; for (const x of [-12, -6, 6, 12]) wall(f, 'z', x, Z0, -2.5);
  [[-15, 'MÜDÜR ODASI'], [-9.5, 'ÖĞRETMENLER ODASI'], [3.3, 'DEPO'], [9.5, 'REHBERLİK'], [15, 'REVİR']].forEach(([x, n]) => sign(f, x, -2.5, 1, n));
  sign(f, -18, 2.5, -1, 'KÜTÜPHANE'); sign(f, 18, 2.5, -1, 'SPOR SALONU');
  // müdür odası
  zemin(f, -17.9, -10.4, -12.1, -2.6, '#8a5f3d'); zemin(f, -16.8, -9, -13.2, -4.6, '#7a1f26'); lamp(f, -15, -6.5, 1.1); windowAt(f, 'x', Z0, -15, 2.4, 1);
  table(f, -15, -8, 2.2, .9, DWOOD); box(f, -15.3, 0, -9.1, -14.7, 1.25, -8.98, DARK); box(f, -15.3, .45, -9.1, -14.7, .52, -8.6, DARK); for (const x of [-15.7, -14.3]) armchair(f, x, -5.6, .9, '#5a2f22', 0);
  shelf(f, -17.55, -6, .5, 2.4, 1); panel(f, -12.14, 2.3, -6.5, 1.5, 1, 'w', (c, w, h) => flag(c, 0, 0, w, h)); panel(f, -15, .5, -7.53, 1.1, .3, 's', txt('MÜDÜR', '#2a1a10', '#ffd34a'), 160);
  prop(f, -14.4, .79, -8, ['kupa'], 'idare'); prop(f, -15.6, .79, -7.9, ['cay', 'kalem'], 'idare'); prop(f, -15.1, .79, -8.15, ['telefon', 'defter'], 'idare');
  // öğretmenler odası
  zemin(f, -11.9, -10.4, -6.1, -2.6, '#b8a88c'); lamp(f, -9, -6.5, 1.1); windowAt(f, 'x', Z0, -9, 2.4, 1); table(f, -9, -7, 3.2, 1.2); for (const x of [-10, -9, -8]) { chair(f, x, -6.05, '#2f63a8', 1); chair(f, x, -7.95, '#2f63a8', -1); }
  box(f, -11.85, 0, -10, -11.2, .95, -8, '#e9dfc8', { solid: 1, skip: 'b' }); geo(f, cyl(.12, .14, .3), -11.5, 1.1, -8.5, '#c0392b'); geo(f, cyl(.09, .11, .2), -11.5, 1.35, -8.5, '#b8bfc3'); poster(f, -6.13, 1.9, -6.5, 'w', 1.5, 1.1, 'NÖBET\nÇİZELGESİ', '#fff', '#2f63a8');
  prop(f, -9.8, .79, -7, ['sinav'], 'idare'); prop(f, -8.3, .79, -6.8, ['cay'], 'idare'); prop(f, -9, .79, -7.2, ['kalem', 'defter'], 'idare'); prop(f, -11.5, .95, -9.4, ['cay', 'simit'], 'idare');
  // depo: karanlık, raflar ve koliler
  zemin(f, -5.9, -10.4, 5.9, -2.6, '#7d766b'); lamps.push({ x: 3.3, y: 3, z: -3.4, f, c: [1, .8, .5], i: .5 });
  shelf(f, -3.4, -4.6, 3.6, .5, 0); shelf(f, 1.4, -6.6, 4.4, .5, 0); shelf(f, -3.6, -8.4, 3, .5, 0);
  for (const [x, z, s, c] of [[5.2, -5.6, .8], [5.1, -6.7, .7, '#8f7350'], [5.2, -9.8, 1], [-5.3, -6.2, .8, '#8f7350'], [-.2, -9.9, .9], [.8, -9.8, .7, '#8f7350'], [.2, -4, .7]]) crate(f, x, 0, z, s, c); crate(f, 5.2, .64, -5.6, .55); crate(f, -.1, .72, -9.9, .6);
  for (const [x, y, z] of [[-4.6, .57, -4.6], [-2.6, 1.07, -4.6], [.3, .57, -6.6], [2.5, 1.07, -6.6], [-4.2, 1.07, -8.4], [-2.8, .57, -8.4]]) crate(f, x, y, z, .42, y > 1 ? '#a07a4c' : '#c79a62');
  for (const [x, z] of [[-1.2, -4.2], [4.2, -8.9]]) { geo(f, cyl(.02, .02, 1.5, 6), x, .8, z, '#b9834e', .12); geo(f, new THREE.SphereGeometry(.14, 8, 6), x, .1, z + .1, '#d8d2c4'); }
  table(f, 2.6, -9.6, 1.4, .8); table(f, -5.1, -9.6, 1.2, .9); prop(f, 2.4, .79, -9.6, ['kupa'], 'depo'); prop(f, 3, .79, -9.5, ['top', 'fener'], 'depo'); prop(f, -5, .79, -9.6, ['kaset'], 'depo'); prop(f, -5.3, .64, -6.2, ['fener', 'kitap'], 'depo'); prop(f, 5.1, .56, -6.7, ['kitap', 'kaset'], 'depo');
  // rehberlik
  zemin(f, 6.1, -10.4, 11.9, -2.6, '#c9b48f'); lamp(f, 9, -6.5, 1.1); windowAt(f, 'x', Z0, 9, 2.4, 1); armchair(f, 7.4, -5.4, 1, '#3f8a7d', 0); armchair(f, 10.6, -5.4, 1, '#d9a23a', 0); table(f, 9, -7.6, 1.8, .8); chair(f, 9, -8.5, '#33383d', -1); plant(f, 11.3, -9.8); plant(f, 6.7, -9.8);
  poster(f, 6.13, 1.9, -6.5, 'e', 1.6, 1.1, 'SENİ\nDİNLİYORUZ', '#3f8a7d', '#fff'); prop(f, 8.7, .79, -7.5, ['cikolata', 'sakiz'], 'oda'); prop(f, 9.4, .79, -7.6, ['kalem', 'defter'], 'oda');
  // revir
  zemin(f, 12.1, -10.4, 17.9, -2.6, '#dfeeee'); lamp(f, 15, -6.5, 1.25); windowAt(f, 'x', Z0, 15, 2.4, 1); for (const z of [-8.6, -6.2]) { box(f, 15.7, .3, z - .45, 17.7, .55, z + .45, '#ffffff', { solid: 1 }); box(f, 17.1, .55, z - .35, 17.6, .66, z + .35, '#bcdff0'); box(f, 15.7, .55, z - .46, 16.8, .59, z + .46, '#5bb0a5'); box(f, 17.7, .1, z - .45, 17.76, 1, z + .45, METAL); }
  box(f, 12.12, 0, -9.6, 12.6, 1.9, -8.2, '#f4f7f7', { solid: 1, skip: 'b' }); box(f, 12.6, 1.1, -8.98, 12.62, 1.5, -8.82, '#2f9a5a'); box(f, 12.6, 1.22, -9.1, 12.62, 1.38, -8.7, '#2f9a5a'); table(f, 13.6, -5, 1.3, .7, '#e8eeee'); prop(f, 13.4, .79, -5, ['su', 'meyve'], 'oda'); prop(f, 13.9, .79, -5, ['kalem', 'cikolata'], 'oda');
  // kütüphane
  zemin(f, -23.9, 2.6, -12.1, 10.4, '#a87a4c'); lamp(f, -21, 6.5, 1.1); lamp(f, -15, 6.5, 1.1); for (const x of [-21.5, -14.5]) windowAt(f, 'x', Z1, x, 2.4, -1); for (const z of [4.6, 6.6, 8.6]) shelf(f, -21.6, z, 3.6, .5, 1); shelf(f, -12.45, 7, .5, 5, 1);
  for (const z of [5.2, 8]) { table(f, -16, z, 2.4, 1.1); for (const x of [-16.7, -15.3]) { chair(f, x, z - .85, '#8b4a2b', -1); chair(f, x, z + .85, '#8b4a2b', 1); } } geo(f, new THREE.SphereGeometry(.17, 14, 10), -15.1, 1, 8, '#3f8fc0'); geo(f, cyl(.08, .1, .06), -15.1, .82, 8, DWOOD);
  poster(f, -23.88, 2.2, 3.4, 'e', 1.2, .8, 'SESSİZ\nOLALIM', '#1f4a3d', '#ffe08a'); prop(f, -16.4, .79, 5.2, ['kitap'], 'oda'); prop(f, -15.6, .79, 5, ['kalem', 'defter'], 'oda'); prop(f, -16.6, .79, 8, ['kitap', 'defter'], 'oda'); prop(f, -15.9, .79, 8.2, ['hesap', 'telefon'], 'oda');
  // spor salonu
  zemin(f, 12.1, 2.6, 23.9, 10.4, '#d39a55'); lamp(f, 15, 6.5, 1.2); lamp(f, 21, 6.5, 1.2); for (const x of [14.5, 21]) windowAt(f, 'x', Z1, x, 2.4, -1);
  box(f, 13, .01, 3.4, 23, .02, 3.46, '#fff', { skip: 'b' }); box(f, 13, .01, 9.6, 23, .02, 9.66, '#fff', { skip: 'b' }); box(f, 17.97, .01, 3.4, 18.03, .02, 9.66, '#fff', { skip: 'b' }); for (const x of [12.2, 23.72]) { box(f, x, 2, 5.7, x + .08, 3.1, 7.3, '#ffffff'); const g = x < 18 ? .45 : -.4; geo(f, new THREE.TorusGeometry(.23, .02, 6, 18), x + g, 2.35, 6.5, '#e8632c', Math.PI / 2); }
  for (let i = 0; i < 3; i++) box(f, 21.6, i * .12, 8.5, 23.6, i * .12 + .11, 10, i % 2 ? '#2f63a8' : '#d8322a'); solid(21.6, 0, 8.5, 23.6, .36, 10); bench(f, 14.4, 10); lockers(f, 19.6, 5, 2.5, 1, 2); prop(f, 22.4, .36, 9.2, ['top'], 'oda'); prop(f, 14, .48, 10, ['top', 'su'], 'oda'); prop(f, 14.8, .48, 10, ['duduk'], 'oda');
}
function atolyeler() { // ortaokul katı güney odaları
  const f = 1, Y = 4; for (const x of [-6, 1, 6]) wall(f, 'z', x, 2.5, Z1); [[-9.5, 'RESİM ATÖLYESİ'], [-1.2, 'WC'], [3.6, 'FEN LABORATUVARI'], [9.5, 'MÜZİK SINIFI']].forEach(([x, n]) => sign(f, x, 2.5, -1, n));
  // resim
  lamp(f, -9, 6.5, 1.2); windowAt(f, 'x', Z1, -9, 2.6, -1); table(f, -9, 6.6, 2.6, 1.3, '#d8c4a0');
  [[-11, 5.2, 0], [-11, 8.6, 1], [-7.2, 8.8, 2]].forEach(([x, z, i]) => easel(f, x, z, .8, .9, 'n', (c, w, h) => { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, w, h); if (i === 0) { c.fillStyle = '#8fc9ee'; c.fillRect(0, 0, w, h * .6); c.fillStyle = '#5bb04b'; c.fillRect(0, h * .6, w, h * .4); c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(w * .75, h * .2, w * .1, 0, 7); c.fill(); } else for (let k = 0; k < 14; k++) { c.fillStyle = ['#d8322a', '#f6b420', '#2f63a8', '#3f8a45'][(k + i) % 4]; c.beginPath(); c.arc(w * (.2 + (k * .37) % .6), h * (.2 + (k * .23) % .6), w * .09, 0, 7); c.fill(); } }));
  for (const [x, c] of [[-9.9, '#d8322a'], [-9.75, '#f6b420'], [-9.6, '#2f63a8']]) geo(f, cyl(.05, .05, .1), x, Y + .84, 6.9, c); prop(f, -9.2, .79, 6.4, ['boya'], 'oda'); prop(f, -8.4, .79, 6.7, ['boya', 'kalem'], 'oda');
  // wc
  zemin(f, -5.9, 2.6, .9, 10.4, '#cfe3e6'); lamp(f, -2.5, 5, .8); windowAt(f, 'x', Z1, -2.5, 1.6, -1); for (let i = 0; i <= 3; i++) box(f, -5.9, Y, 4.2 + i * 1.7, -4.2, Y + 2.1, 4.26 + i * 1.7, '#4f8fa0', { solid: 1, skip: 'b' }); for (let i = 0; i < 3; i++) { const z = 5.05 + i * 1.7; if (i !== 1) box(f, -4.26, Y + .15, z - .75, -4.2, Y + 2.05, z + .75, '#6fb0bf', { solid: 1 }); geo(f, cyl(.2, .15, .4), -5.4, Y + .2, z, '#ffffff'); box(f, -5.88, Y + .35, z - .22, -5.65, Y + .85, z + .22, '#ffffff'); }
  box(f, .35, Y + .75, 4, .9, Y + .85, 8.4, '#f4f1ea'); solid(.35, Y, 4, .9, Y + .9, 8.4); for (const z of [4.8, 6.2, 7.6]) { geo(f, cyl(.2, .15, .1), .62, Y + .87, z, '#ffffff'); box(f, .74, Y + .85, z - .02, .78, Y + 1.08, z + .02, METAL); box(f, .58, Y + 1.05, z - .02, .78, Y + 1.08, z + .02, METAL); }
  panel(f, .87, Y + 1.75, 6.2, 4.2, 1.1, 'w', (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#b9d6dd'); g.addColorStop(.5, '#e4f1f4'); g.addColorStop(1, '#9fc2cb'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(0, 0, w, h); });
  // laboratuvar
  lamp(f, 3.5, 6.5, 1.2); windowAt(f, 'x', Z1, 3.5, 2.4, -1); table(f, 3.5, 6.4, 2.6, 1, '#e9efef', .85); table(f, 3.5, 9, 2.6, .8, '#e9efef', .85); for (const [x, z, c] of [[2.6, 6.4, '#57c77a'], [2.8, 6.6, '#e06aa8'], [4.4, 9, '#4aa3e0'], [4.1, 9.1, '#f0a51e']]) { geo(f, new THREE.SphereGeometry(.08, 10, 8), x, Y + .98, z, c); geo(f, cyl(.025, .025, .14), x, Y + 1.1, z, '#dff0f5'); }
  prop(f, 3.4, .9, 6.3, ['deney'], 'oda'); prop(f, 4.2, .9, 6.5, ['deney', 'hesap'], 'oda'); prop(f, 3, .9, 9, ['deney'], 'oda');
  // müzik
  lamp(f, 9, 6.5, 1.2); windowAt(f, 'x', Z1, 9, 2.6, -1); box(f, 6.15, Y, 6, 6.8, Y + 1.2, 8, '#2a1a14', { solid: 1, skip: 'b' }); box(f, 6.8, Y + .7, 6.05, 7.1, Y + .76, 7.95, '#fff'); for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) box(f, 6.8, Y + .76, 6.16 + i * .14, 6.98, Y + .785, 6.22 + i * .14, '#17110e'); solid(6.8, Y, 6, 7.1, Y + .8, 8);
  geo(f, cyl(.32, .32, .4, 18), 10.6, Y + .38, 9.2, '#b3161d', Math.PI / 2); for (const [x, z] of [[10.1, 8.9], [11.1, 8.9]]) geo(f, cyl(.18, .18, .2, 14), x, Y + .75, z, '#e8e2d4'); for (const x of [9.9, 11.3]) { geo(f, cyl(.012, .012, 1.1, 6), x, Y + .55, 9.5, METAL); geo(f, cyl(.22, .22, .012, 16), x, Y + 1.12, 9.5, '#e2b43c', .15); } solid(9.8, Y, 8.7, 11.4, Y + .9, 9.7);
  table(f, 9.2, 5.6, 1.6, .7); prop(f, 8.9, .79, 5.6, ['flut'], 'oda'); prop(f, 9.6, .79, 5.6, ['kaset', 'defter'], 'oda');
}

/* ---------- yumuşak gölge ve ışık lekeleri ---------- */
const fxObj = [];   // düşük kalitede gizlenen süsler
const fx = {}, anims = [];   // fx: kat+tür -> birleşik saydam yüzeyler
function fxq(f, kind, pts, col3, al, uv) { // dört köşe, köşe başına saydamlık
  const k = f + ':' + kind, b = fx[k] || (fx[k] = { f, kind, p: [], c: [], uv: [], i: [] }), n = b.p.length / 3;
  pts.forEach((q, i) => { b.p.push(...q); b.c.push(...col3, Array.isArray(al) ? al[i] : al); b.uv.push(...(uv ? [[0, 0], [1, 0], [1, 1], [0, 1]][i] : [0, 0])); }); b.i.push(n, n + 2, n + 1, n, n + 3, n + 2);
}
function softRect(f, x0, z0, x1, z1, y, m, a) { // kenarı yumuşayan koyu dikdörtgen
  const K = [.05, .04, .06], ring = (e0, a0, e1, a1) => {
    const o = [[x0 - e1, z0 - e1], [x1 + e1, z0 - e1], [x1 + e1, z1 + e1], [x0 - e1, z1 + e1]], n = [[x0 - e0, z0 - e0], [x1 + e0, z0 - e0], [x1 + e0, z1 + e0], [x0 - e0, z1 + e0]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fxq(f, 'dark', [[o[i][0], y, o[i][1]], [o[j][0], y, o[j][1]], [n[j][0], y, n[j][1]], [n[i][0], y, n[i][1]]], K, [a1, a1, a0, a0]); }
  };
  fxq(f, 'dark', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], K, a); ring(0, a, m * .4, a * .45); ring(m * .4, a * .45, m, 0);
}
function pool(f, x, y, z, rx, rz, c, a) { fxq(f, 'pool', [[x - rx, y, z - rz], [x + rx, y, z - rz], [x + rx, y, z + rz], [x - rx, y, z + rz]], col(c), a, 1); }
function shadows() {
  for (const c of mcol) if (c.z1 > 30 && c.y1 > .4 || c.x1 < 82 && c.y1 > .4) softRect('m', c.x0, c.z0, c.x1, c.z1, (c.z0 > 32.95 && c.z1 < 40 ? -.1 : .02), .35, .3);
  for (const c of colliders) {
    const f = Math.round(c.y0 / H), Y = f * H; if (Math.abs(c.y0 - Y) > .1 || c.y1 < Y + .3 || f > 2) continue;
    const tall = c.y1 > Y + 3.4, out = c.z0 > 10.55; let { x0, x1, z0, z1 } = c;
    if (Math.max(Math.abs(x0), Math.abs(x1)) > 17.8 && z0 < -3.5) { if (z1 < -3) continue; z0 = -3.1; }
    softRect(out ? 'o' : f, x0, z0, x1, z1, Y + .02, tall ? .55 : .3, tall ? .3 : .34);
  }
  for (const l of lamps) if (l.y - l.f * H > 3 && l.f && Math.abs(l.z) < 10.4) { pool(l.f, l.x, l.f * H + .025, l.z, 2.3, 1.7, '#fff0cf', .2); }
  for (const l of lamps) if (l.y - l.f * H > 3 && Math.abs(l.z) < 9.5) pool(l.f, l.x, l.f * H + 3.69, l.z, 1.7, 1, '#fff6dd', .3);
}
function finishFx() {
  const soft = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ffffff8c'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const win = canvasTex(128, 128, (c, w) => { c.filter = 'blur(5px)'; c.fillStyle = '#fff'; for (const [x, y, a, b] of [[14, 14, 46, 30], [68, 14, 46, 30], [14, 52, 46, 60], [68, 52, 46, 60]]) c.fillRect(x, y, a, b); });
  const M = { dark: { vertexColors: true, transparent: true, depthWrite: false, side: 2 }, pool: { vertexColors: true, transparent: true, depthWrite: false, side: 2, map: soft, blending: THREE.AdditiveBlending }, win: { vertexColors: true, transparent: true, depthWrite: false, side: 2, map: win, blending: THREE.AdditiveBlending } };
  for (const k in M) M[k] = new THREE.MeshBasicMaterial({ ...M[k], fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  for (const k in fx) { const b = fx[k], G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 4)); G.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); G.setIndex(b.i); const q = new THREE.Mesh(G, M[b.kind]); if (b.kind !== 'dark') fxObj.push(q); grp(b.f).add(q); }
  SK.soft = soft;
}
function glowBall(f, x, y, z, r, c, a = .5) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: SK.soft || (SK.soft = canvasTex(64, 64, (k, w) => { const g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#ffffff80'); g.addColorStop(1, '#ffffff00'); k.fillStyle = g; k.fillRect(0, 0, w, w); })), color: c, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(r * 2); grp(f).add(m); fxObj.push(m); return m; }

/* ---------- ışık pişirme ---------- */
function segHitsWall(ws, x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0;
  for (const w of ws) {
    let a = 0, b = 1;
    if (Math.abs(dx) < 1e-6) { if (x0 < w.x0 || x0 > w.x1) continue; } else { let p = (w.x0 - x0) / dx, q = (w.x1 - x0) / dx; if (p > q) [p, q] = [q, p]; a = Math.max(a, p); b = Math.min(b, q); }
    if (a >= b) continue;
    if (Math.abs(dz) < 1e-6) { if (z0 < w.z0 || z0 > w.z1) continue; } else { let p = (w.z0 - z0) / dz, q = (w.z1 - z0) / dz; if (p > q) [p, q] = [q, p]; a = Math.max(a, p); b = Math.min(b, q); }
    if (a < b) return true;
  }
  return false;
}
function finish() {
  const walls = [0, 1, 2].map(f => colliders.filter(c => c.y0 <= f * H + .1 && c.y1 >= f * H + 3.5 && c.y0 >= f * H - .1));
  const byF = [0, 1, 2].map(f => lamps.filter(l => l.f === f));
  const tile = canvasTex(256, 256, (c, w) => {
    c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, w); const h = w / 2;
    for (let i = 0; i < 4; i++) { c.fillStyle = (i === 0 || i === 3) ? '#e2dccf' : '#f6f3ec'; c.fillRect((i % 2) * h, (i >> 1) * h, h, h); }
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) { c.fillStyle = ['#b9ad97', '#8f8676', '#d6b793', '#ffffff'][i % 4] + '66'; c.fillRect(R() * w, R() * w, 1 + R() * 3, 1 + R() * 3); }
    c.strokeStyle = '#b5ab98'; c.lineWidth = 2; c.strokeRect(0, 0, h, h); c.strokeRect(h, h, h, h); c.strokeRect(0, 0, w, w);
  }); tile.wrapS = tile.wrapT = 1000;
  const gloss = canvasTex(256, 256, (c, w) => { c.fillStyle = '#fbf8f2'; c.fillRect(0, 0, w, w); c.strokeStyle = '#e4dccd'; c.lineWidth = 2; c.strokeRect(0, 0, w, w); }); gloss.wrapS = gloss.wrapT = 1000;
  const brick = canvasTex(256, 256, (c, w) => { c.fillStyle = '#77716b'; c.fillRect(0, 0, w, w); let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647, C = ['#a49c94', '#978f88', '#b0a79c', '#8f8a86', '#a8998c']; for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { c.fillStyle = C[R() * 5 | 0]; c.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); } }); brick.wrapS = brick.wrapT = 1000;
  const mats = { plain: new THREE.MeshBasicMaterial({ vertexColors: true }), tile: new THREE.MeshBasicMaterial({ vertexColors: true, map: tile }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }), gloss: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .74, map: gloss }), brick: new THREE.MeshBasicMaterial({ vertexColors: true, map: brick }) };
  for (const k in buckets) {
    const b = buckets[k], P = b.p, N = b.n, C = b.c;
    if (b.f === 'h') for (let i = 0; i < P.length; i += 3) { // evin içi: yumuşak sabah ışığı, pencereye bakan yüzler daha aydınlık
      const e = b.mat === 'glow' ? 1 : N[i + 1] > .5 ? .9 : N[i + 1] < -.5 ? .86 : (.74 + .1 * N[i + 2] + .05 * N[i]) * (.8 + .2 * Math.min(1, P[i + 1] / .6)); C[i] *= e; C[i + 1] *= e * .975; C[i + 2] *= e * .92;
    } else if (b.f === 'o' || b.f === 'm' || b.f === 'g') for (let i = 0; i < P.length; i += 3) { // güneş ışığı
      const n = Math.max(0, N[i] * -.42 + N[i + 1] * .74 + N[i + 2] * .52), a = .56 + .1 * N[i + 1], ao = N[i + 1] > .5 ? 1 : .86 + .14 * Math.min(1, P[i + 1] / 1.2); C[i] *= Math.min(1, (a + n * .56) * ao); C[i + 1] *= Math.min(1, (a + n * .53) * ao); C[i + 2] *= Math.min(1, (a * 1.06 + n * .47) * ao);
    } else if (b.mat !== 'glow') for (let i = 0; i < P.length; i += 3) {
      const nx = N[i], ny = N[i + 1], nz = N[i + 2], x = P[i] + nx * .06, y = P[i + 1] + ny * .06, z = P[i + 2] + nz * .06;
      const f = b.f === 's' ? Math.max(0, Math.min(2, Math.floor((y - .1) / H))) : b.f;
      const amb = ny > .5 ? .34 : ny < -.5 ? .42 : (Math.abs(nx) > .5 ? .31 : .36);
      let r = amb * .97, g = amb * .98, bl = amb * 1.06;
      for (const l of byF[f]) {
        const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 110) continue;
        const D = Math.sqrt(d2), nl = Math.max(0, (dx * nx + dy * ny + dz * nz) / D * .8 + .2); if (!nl) continue;
        if (d2 > 1 && segHitsWall(walls[f], l.x, l.z, x, z)) continue;
        const e = l.i * nl * 1.35 / (1 + d2 * .3); r += e * l.c[0]; g += e * l.c[1]; bl += e * l.c[2];
      }
      const ly = y - f * H, ao = ny > .5 ? 1 : (.78 + .22 * Math.min(1, Math.max(0, ly) / .5)) * (ny > -.5 && ly > 3 ? 1 - (ly - 3) * .16 : 1);
      if (f === 0 && Math.abs(x) < 5.95 && z < -2.62) { r *= .34; g *= .36; bl *= .46; } // depo karanlıktır
      const S = e => ao * (e < .8 ? e : .8 + (e - .8) * .35);
      C[i] = Math.min(1, C[i] * S(r)); C[i + 1] = Math.min(1, C[i + 1] * S(g)); C[i + 2] = Math.min(1, C[i + 2] * S(bl));
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    if (b.mat !== 'plain' && b.mat !== 'glow') G.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    G.setIndex(b.idx); G.computeBoundingSphere();
    const ms = new THREE.Mesh(G, mats[b.mat]); if (b.mat === 'gloss') ms.renderOrder = -1; grp(b.f).add(ms); b.p = b.n = b.c = b.uv = b.idx = null;
  }
  buildNav();
  root.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  SK.anims = anims; SK.fxObj = fxObj;
}

/* ---------- zemin, çarpışma, görüş ---------- */
const stairI = x => x < -18 ? 0 : x > 18 ? 1 : -1;
function groundY(x, z, y) {
  if (morn) return z > 33 && z < 40 || x > 49 && x < 55 && z < 33 ? -.12 : 0;
  if (z > Z1) return 0;
  const s = stairI(x); let c;
  if (s >= 0 && z < -3.5) {
    const u = x - STX[s], t = Math.min(1, (-3.5 - z) / 5), o = u < 3 ? 2 * t : 4 - 2 * t;
    c = [o, H + o];
  } else c = [0, H, 2 * H];
  let best = c[0]; for (const v of c) if (v <= y + .6) best = v; return best;
}
function layerOf(x, z, y) {
  if (z > Z1) return 0;
  const s = stairI(x); if (s >= 0 && z < -3.5) return Math.max(0, Math.min(1, Math.floor((y - (z < -8.5 ? 1 : x - STX[s] < 3 ? -.3 : .3)) / H)));
  return Math.max(0, Math.min(2, Math.round(y / H)));
}
function collide(p, r, hgt = 1.6) { // p yerinde düzeltilir
  for (let k = 0; k < 2; k++) for (const c of act) {
    if (p.x < c.x0 - r || p.x > c.x1 + r || p.z < c.z0 - r || p.z > c.z1 + r || c.y1 < p.y + .35 || c.y0 > p.y + hgt) continue;
    const qx = Math.max(c.x0, Math.min(p.x, c.x1)), qz = Math.max(c.z0, Math.min(p.z, c.z1)); let dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-5) { p.x = qx + dx / d * r; p.z = qz + dz / d * r; }
    else { const a = [p.x - c.x0, c.x1 - p.x, p.z - c.z0, c.z1 - p.z], m = a.indexOf(Math.min(...a)); if (m === 0) p.x = c.x0 - r; else if (m === 1) p.x = c.x1 + r; else if (m === 2) p.z = c.z0 - r; else p.z = c.z1 + r; }
  }
}
// Zıplama için: ayak altındaki en yüksek mobilya üstü ve başın üstündeki boşluk (kat zeminine göre)
function hop(x, z, y, h, r) {
  let top = 0, max = 2.1; for (const c of act) {
    if (x < c.x0 - r || x > c.x1 + r || z < c.z0 - r || z > c.z1 + r) continue; const a = c.y1 - y, b = c.y0 - y;
    if (a > .35 && a <= h && a > top && b < h) top = a; if (b > 1.7 && b - 1.75 < max) max = b - 1.75;
  }
  return { top, max: Math.max(top, max) };
}
function losT(ax, ay, az, bx, by, bz) { // ilk engele kadar 0..1. Karede yüzlerce kez çağrılır: nesne üretmez
  const dx = bx - ax, dy = by - ay, dz = bz - az, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz, fx = Math.abs(dx) < 1e-7, fy = Math.abs(dy) < 1e-7, fz = Math.abs(dz) < 1e-7;
  const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), y0 = Math.min(ay, by), y1 = Math.max(ay, by), z0 = Math.min(az, bz), z1 = Math.max(az, bz); let T = 1;
  for (let i = 0, n = act.length; i < n; i++) {
    const c = act[i]; if (c.x1 < x0 || c.x0 > x1 || c.z1 < z0 || c.z0 > z1 || c.y1 < y0 || c.y0 > y1) continue; let a = 0, b = T, p, q;
    if (!fx) { p = (c.x0 - ax) * ix; q = (c.x1 - ax) * ix; if (p > q) { const t = p; p = q; q = t; } if (p > a) a = p; if (q < b) b = q; if (a > b) continue; }
    if (!fy) { p = (c.y0 - ay) * iy; q = (c.y1 - ay) * iy; if (p > q) { const t = p; p = q; q = t; } if (p > a) a = p; if (q < b) b = q; if (a > b) continue; }
    if (!fz) { p = (c.z0 - az) * iz; q = (c.z1 - az) * iz; if (p > q) { const t = p; p = q; q = t; } if (p > a) a = p; if (q < b) b = q; if (a > b) continue; }
    if (a < T) T = a;
  }
  return T;
}

/* ---------- yol bulma ---------- */
const nav = new Uint8Array(NX * NZ * NF);
const cid = (f, ix, iz) => f * NX * NZ + iz * NX + ix;
const cx = i => X0 + (i % NX + .5) * CS, cz = i => Z0 + ((i / NX | 0) % NZ + .5) * CS, cf = i => i / (NX * NZ) | 0;
function cy(i) { const x = cx(i), z = cz(i), f = cf(i), s = stairI(x); if (s >= 0 && z < -3.5) { const t = Math.min(1, (-3.5 - z) / 5); return f * H + (x - STX[s] < 3 ? 2 * t : 4 - 2 * t); } return f * H; }
function buildNav() {
  for (let i = 0; i < nav.length; i++) {
    const x = cx(i), z = cz(i), y = cy(i); let ok = !(cf(i) === 2 && stairI(x) >= 0 && z < -3.5) && (z < Z1 || cf(i) === 0 && x > -23.4 && x < WX && z < 29.7);
    if (ok) for (const c of colliders) if (x > c.x0 - .33 && x < c.x1 + .33 && z > c.z0 - .33 && z < c.z1 + .33 && c.y1 > y + .3 && c.y0 < y + 1.5) { ok = false; break; }
    nav[i] = ok ? 1 : 0;
  }
}
function step(i, dx, dz) { // komşu hücre veya -1
  const f = cf(i), ix = i % NX, iz = (i / NX | 0) % NZ, a = ix + dx, b = iz + dz;
  if (a < 0 || b < 0 || a >= NX || b >= NZ) return -1;
  const s = stairI(cx(i)); let g = f;
  if (s >= 0 && (iz === 13 && b === 14 || iz === 14 && b === 13)) {
    if (dx) return -1; const B = cx(i) - STX[s] > 3;
    if (B) g = b === 14 ? f + 1 : f - 1; if (g < 0 || g > 2) return -1;
  }
  const n = cid(g, a, b); return nav[n] ? n : -1;
}
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const par = new Int32Array(nav.length), stamp = new Int32Array(nav.length), Q = new Int32Array(nav.length); let tick = 0;
function cellAt(x, z, y) {
  const f = layerOf(x, z, y), ix = Math.max(0, Math.min(NX - 1, Math.floor((x - X0) / CS))), iz = Math.max(0, Math.min(NZ - 1, Math.floor((z - Z0) / CS)));
  if (nav[cid(f, ix, iz)]) return cid(f, ix, iz); let best = -1, bd = 1e9;
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const p = ix + a, q = iz + b; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const n = cid(f, p, q); if (nav[n]) { const e = (cx(n) - x) ** 2 + (cz(n) - z) ** 2; if (e < bd) { bd = e; best = n; } } }
  return best;
}
function path(ax, ay, az, bx, by, bz) {
  const s = cellAt(ax, az, ay), g = cellAt(bx, bz, by); if (s < 0 || g < 0) return null;
  tick++; let h = 0, t = 0; Q[t++] = s; stamp[s] = tick; par[s] = -1;
  while (h < t) {
    const i = Q[h++]; if (i === g) break;
    for (let k = 0; k < 8; k++) {
      const [dx, dz] = DIR[k], n = step(i, dx, dz); if (n < 0 || stamp[n] === tick) continue;
      if (k > 3 && (step(i, dx, 0) < 0 || step(i, 0, dz) < 0)) continue;
      stamp[n] = tick; par[n] = i; Q[t++] = n;
    }
  }
  if (stamp[g] !== tick) return null; const r = []; for (let i = g; i >= 0; i = par[i]) r.push(i); r.reverse();
  // düzleştirme
  const out = [r[0]]; let a = 0;
  while (a < r.length - 1) { let b = Math.min(r.length - 1, a + 24); while (b > a + 1 && !clear(r[a], r[b])) b--; out.push(r[b]); a = b; }
  return out.map(i => ({ x: cx(i), y: cy(i), z: cz(i) }));
}
function clear(i, j) {
  const f = cf(i); if (f !== cf(j)) return false; const x0 = cx(i), z0 = cz(i), x1 = cx(j), z1 = cz(j);
  if (stairI(x0) >= 0 && Math.min(z0, z1) < -3.5 && Math.max(z0, z1) > -3.5) return false;
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .2);
  for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; for (const o of [-.12, .12]) for (const q of [-.12, .12]) if (!nav[cid(f, Math.floor((x + o - X0) / CS), Math.floor((z + q - Z0) / CS))]) return false; }
  return true;
}
Object.assign(SK, { H, BAND, root, floorsG, outG, mornG, colliders, props, seats, hides,
  // sabah açıkken mahallenin çarpışmaları geçerlidir, okul kapısı açıktır
  morning(b, extra, kapali) { morn = b; mornG.visible = b; gateG.visible = !b || !!kapali; act = b ? mcol.concat(extra || [], colliders.filter(c => c.z1 > 29 && (kapali || c !== gateC))) : colliders; if (!b) { SK.sky.position.set(0, 0, 0); SK.sky.updateMatrix(); } }, build() { build(); finish(); }, groundY, hop, layerOf, collide, losT, path, cellAt, canvasTex, nav });
}
