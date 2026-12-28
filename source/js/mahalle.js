// Mahalle: ev, sokak, apartmanlar, durak, park ve araç modelleri. Yalnızca sabah bölümünde çizilir.
// Koordinatlar okulla ortaktır: okul kapısı (0, 30), sokak x boyunca z 33..40 arasında, ev x 84..96.
{
const ROAD = { z0: 33, z1: 40, y: -.12, west: 34.75, east: 38.25 }, YAN = { x0: 49, x1: 55, lane: 50.5 }, EV = { x0: 84, x1: 96, z0: 20, z1: 30, h: 2.8, kapi: 89 };
const YER = { bag: [84.75, .86, 23.9], bed: [85.6, 22.6], masa: [92.2, 27.2], kapi: [EV.kapi, 1.2, 30], durak: 74, araba: [100.5, 27], okul: [0, 31.2], son: { servis: 5, araba: 7 } };
const AS = '#565b61', KAL = '#b9b4aa', BOR = '#d9d5cb', CIZ = '#eeeeea';

function build(k) {
  const { box, geo, cyl, panel, txt, solid, tree, softRect } = k, S = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);
  /* ---------- yol ve kaldırım ---------- */
  const yol = (f, a, b) => {
    box(f, a, -.4, ROAD.z0, b, ROAD.y, ROAD.z1, AS, { skip: 'bnsew' });
    for (let x = a + 1; x < b - 1; x += 4) if (x < YAN.x0 - 3 || x > YAN.x1 + 1) box(f, x, ROAD.y, 36.42, x + 2, ROAD.y + .01, 36.56, CIZ, { skip: 'bnsew' });
  };
  yol('o', -110, 40); yol('m', 40, 150);
  const kal = (f, a, b, z0, z1, s) => { box(f, a, -.4, z0, b, 0, z1, KAL, { skip: 'bnsew', mat: 'brick' }); s === 's' ? box(f, a, -.2, z1 - .18, b, .012, z1 + .01, BOR, { skip: 'b' }) : box(f, a, -.2, z0 - .01, b, .012, z0 + .18, BOR, { skip: 'b' }); };
  kal('o', -110, 40, 30.5, 33, 's'); kal('m', 40, YAN.x0, 30.5, 33, 's'); kal('m', YAN.x1, 150, 30.3, 33, 's');
  kal('o', -110, 40, 40, 43.85, 'n'); kal('m', 40, YAN.x0, 40, 43.85, 'n'); kal('m', YAN.x1, 150, 40, 43.85, 'n');
  box('o', -110, -.4, 43.85, 40, -.01, 60, '#8f9a80', { skip: 'bnsew' }); box('m', 40, -.4, 43.85, YAN.x0, -.01, 60, '#8f9a80', { skip: 'bnsw' }); box('m', YAN.x1, -.4, 43.85, 150, -.01, 60, '#8f9a80', { skip: 'bnse' });
  box('m', 40, -.4, -4, YAN.x0, -.01, 30.5, '#8a9a72', { skip: 'bnsw' }); box('m', YAN.x1, -.4, -4, 150, -.01, 30.5, '#8a9a72', { skip: 'bnse' });
  box('m', YAN.x0, -.4, -4, YAN.x1, ROAD.y, 33, AS, { skip: 'bnsew' }); box('m', YAN.x0, -.4, 40, YAN.x1, ROAD.y, 72, AS, { skip: 'bnsew' });
  for (const z of [30.9, 40.5]) for (let x = YAN.x0 + .35; x < YAN.x1 - .3; x += .95) box('m', x, ROAD.y, z, x + .5, ROAD.y + .012, z + 1.8, CIZ, { skip: 'bnsew' });
  for (let z = 33.4; z < 39.8; z += .95) box('o', 9, ROAD.y, z, 11.4, ROAD.y + .012, z + .5, CIZ, { skip: 'bnsew' });
  box('m', YAN.x1 + .9, ROAD.y, 33.1, YAN.x1 + 1.2, ROAD.y + .012, 36.4, CIZ, { skip: 'bnsew' }); box('m', YAN.x0 - 1.2, ROAD.y, 36.6, YAN.x0 - .9, ROAD.y + .012, 39.9, CIZ, { skip: 'bnsew' });

  /* ---------- apartmanlar ve dükkânlar ---------- */
  const pencere = (x, y, z, w, h, s) => { const t = s === 's' ? 1 : -1, q = (a, b, c) => [Math.min(z, z + t * a), Math.max(z, z + t * a), b, c]; const [a0, a1] = q(.05); box('m', x - w / 2 - .08, y - .08, a0, x + w / 2 + .08, y + h + .08, a1, '#f3f1ea', { skip: s === 's' ? 'n' : 's' }); const [b0, b1] = q(.07); box('m', x - w / 2, y, b0, x + w / 2, y + h, b1, '#6f8ea3', { skip: 'tbew' + (s === 's' ? 'n' : 's') }); const [c0, c1] = q(.09); box('m', x - .03, y, c0, x + .03, y + h, c1, '#f3f1ea', { skip: 'tb' }); };
  const apt = (x0, x1, z, d, kat, c, s, dukkan, dr) => { // z: sokağa bakan yüz, s: baktığı yön
    const z0 = s === 's' ? z - d : z, z1 = s === 's' ? z : z + d, h = 3.2 + kat * 3, t = s === 's' ? 1 : -1, w = x1 - x0, n = Math.max(2, Math.round(w / 3.4)), F = (u, v) => [Math.min(z + t * u, z + t * v), Math.max(z + t * u, z + t * v)];
    box('m', x0, 0, z0, x1, h, z1, i => i === 't' ? '#8b5146' : c, { skip: 'b' }); solid(x0, 0, z0, x1, 4, z1); box('m', x0 - .25, h, z0 - .25, x1 + .25, h + .35, z1 + .25, '#a4533f', { skip: '' });
    for (let j = 0; j < kat; j++) for (let i = 0; i < n; i++) {
      const x = x0 + (i + .5) * w / n, y = 3.2 + j * 3 + .95; pencere(x, y, z, 1.5, 1.45, s);
      if ((i + j) % 3 === 1) { const [a, b] = F(0, 1); box('m', x - 1.25, y - .95, a, x + 1.25, y - .8, b, '#e7e2d6'); const [e, g] = F(.92, 1); box('m', x - 1.25, y - .8, e, x + 1.25, y - .02, g, '#c9d2d6'); for (const q of [-1.25, 1.17]) box('m', x + q, y - .8, a, x + q + .08, y - .02, b, '#c9d2d6'); }
    }
    if (!dukkan) { for (let i = 0; i < n; i++) if (i !== (n >> 1)) pencere(x0 + (i + .5) * w / n, 1, z, 1.5, 1.4, s); const x = x0 + ((n >> 1) + .5) * w / n, [a, b] = F(0, .06); box('m', x - .7, 0, a, x + .7, 2.3, b, '#5a3a28'); box('m', x - .5, .3, F(0, .08)[0], x + .5, 2.1, F(0, .08)[1], '#8fb0bf'); return; }
    dukkan.forEach(([ad, r], i) => { const a = x0 + i * w / dukkan.length + .3, b = x0 + (i + 1) * w / dukkan.length - .3, [g0, g1] = F(0, .05), [u0, u1] = F(0, 1.15), [k0, k1] = F(.05, .09); box('m', a, .5, g0, b, 2.35, g1, '#5f7f8c'); box('m', a, 0, g0, b, .5, g1, r); for (let q = a; q < b; q += (b - a) / 3) box('m', q, .5, k0, q + .07, 2.35, k1, '#f1efe8');
      box('m', a - .1, 2.42, u0, b + .1, 2.52, u1, r); for (let q = 0, m = Math.round((b - a) / .5); q < m; q++) box('m', a + q * (b - a) / m, 2.2, F(1.1, 1.15)[0], a + (q + 1) * (b - a) / m, 2.44, F(1.1, 1.15)[1], q % 2 ? '#fbf7ec' : r);
      panel('m', (a + b) / 2, 2.86, z + t * .08, b - a, .58, s, txt(ad, r, '#fff', 'Paytone One', .7), 64); });
  };
  apt(25.5, 47.5, 29.6, 9, 3, '#dcc9a6', 's'); apt(105, 119, 29.6, 9, 4, '#c7b7c4', 's');
  apt(40, 47.6, 43.8, 9, 3, '#cf9f86', 'n', [['FIRIN', '#b5652b']]); apt(56.4, 72, 43.8, 9, 4, '#d9d2c0', 'n', [['BAKKAL', '#c1202b'], ['KIRTASİYE', '#2f63a8']]); apt(74, 88, 43.8, 9, 3, '#b8c4b4', 'n', [['BERBER', '#3a7a6a'], ['ECZANE', '#c1202b']]); apt(90, 106, 43.8, 9, 4, '#e0c79a', 'n'); apt(108, 122, 43.8, 9, 3, '#c98f78', 'n');
  apt(28, 47.5, 4, 8, 3, '#c9bfae', 's'); // yan sokağın dibi
  // sokağın iki ucu
  const gecit = (f, ax, k, t, a, b, h, c) => { const q = (u, v, y0, y1, d0, d1, cc, sk) => { const e = [Math.min(k + t * d0, k + t * d1), Math.max(k + t * d0, k + t * d1)]; ax === 'x' ? box(f, e[0], y0, u, e[1], y1, v, cc, { skip: sk }) : box(f, u, y0, e[0], v, y1, e[1], cc, { skip: sk }); }; const [m0, m1] = ax === 'x' ? [ROAD.z0, ROAD.z1] : [YAN.x0, YAN.x1]; q(a, m0, 0, h, 0, 8, c, 'b'); q(m1, b, 0, h, 0, 8, c, 'b'); q(m0, m1, 4.2, h, 0, 8, c, ''); q(m0, m1, -.2, 4.2, 7.6, 8, '#1b1d20', ''); };
  gecit('m', 'x', 124, 1, 16, 60, 12, '#d2c3ac'); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if (j || i < 3 || i > 4) box('m', 123.94, 1.2 + j * 2.9, 18 + i * 4.4, 124, 2.7 + j * 2.9, 19.8 + i * 4.4, '#6f8ea3', { skip: 'e' });
  gecit('m', 'z', 66, 1, 40, 64, 10, '#c9bfae'); gecit('m', 'z', 2, -1, 40, 64, 9, '#cdbb9f');
  gecit('o', 'x', -98, -1, 20, 60, 11, '#cdbba4'); for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) if (j || i < 2 || i > 3) box('o', -98, 1.2 + j * 3, 22 + i * 4.6, -97.94, 2.8 + j * 3, 24 + i * 4.6, '#6f8ea3', { skip: 'w' });
  for (const [a, b, h, c] of [[-90, -76, 12, '#b9c2c4'], [-73, -60, 8, '#d9b28c'], [-57, -43, 11, '#c98f78']]) { box('o', a, 0, 44, b, h, 52, c, { skip: 'bs' }); box('o', a - .3, h, 43.7, b + .3, h + .45, 52, '#9c4a38', { skip: 's' }); for (let x = a + 1.4; x < b - 1.5; x += 3) for (let y = 1.3; y < h - 1.8; y += 2.9) box('o', x, y, 43.95, x + 1.4, y + 1.4, 44, '#6f8ea3', { skip: 's' }); }

  /* ---------- park ---------- */
  box('m', 57, -.01, 14, 81, .015, 30.4, '#7fa35f', { skip: 'bnsew' }); box('m', 63, .015, 16, 66, .025, 30.4, '#cbb994', { skip: 'bnsew' });
  for (const [x, z, q] of [[59, 27, 1.2], [60.5, 20, 1.4], [70, 18, 1.5], [78.5, 26.5, 1.25], [77, 18.5, 1.4]]) { tree(x, z, q, 'm'); solid(x - .25, 0, z - .25, x + .25, 2, z + .25); }
  for (const [a, b] of [[57, 62.6], [66.4, 81]]) { for (let x = a; x < b; x += .5) box('m', x, 0, 30.2, x + .08, .75, 30.26, '#f0ece0', { skip: 'b' }); box('m', a, .55, 30.18, b, .63, 30.28, '#f0ece0'); solid(a, 0, 30.1, b, 1.2, 30.35); }
  // kaydırak ve salıncak
  for (const [x, z] of [[72, 23], [73.2, 23], [72, 24.2], [73.2, 24.2]]) geo('m', cyl(.05, .05, 1.9, 8), x, .95, z, '#2f63a8'); box('m', 71.9, 1.5, 22.9, 73.3, 1.58, 24.3, '#f6b420'); { const g = new THREE.BoxGeometry(.8, .06, 3.1); geo('m', g, 72.6, .8, 25.65, '#d8322a', .52); } solid(71.9, 0, 22.9, 73.3, 2, 26.9);
  for (const x of [67.6, 70.4]) for (const s of [-1, 1]) geo('m', cyl(.05, .05, 2.6, 8), x, 1.2, 21.5 + s * .55, '#d8322a', -s * .42); geo('m', cyl(.05, .05, 3, 8), 69, 2.35, 21.5, '#d8322a', 0, 0, Math.PI / 2); for (const x of [68.4, 69.6]) { for (const s of [-.2, .2]) box('m', x + s - .01, .55, 21.49, x + s + .01, 2.35, 21.51, '#777'); box('m', x - .25, .5, 21.35, x + .25, .55, 21.65, '#2b3340'); }
  const bank = (x, z) => { box('m', x - .8, .4, z - .2, x + .8, .46, z + .2, '#a9713f'); box('m', x - .8, .6, z - .24, x + .8, .95, z - .19, '#a9713f'); for (const s of [-.65, .6]) box('m', x + s, 0, z - .2, x + s + .06, .9, z + .15, '#33383d'); solid(x - .8, 0, z - .25, x + .8, .5, z + .2); };
  bank(61, 28.6); bank(68.5, 28.6); panel('m', 64.5, 2.55, 30.33, 2.8, .5, 's', txt('ÇINAR PARKI', '#2f7a4a', '#fff', 'Paytone One', .7), 96); for (const x of [63, 65.85]) box('m', x, 0, 30.2, x + .15, 2.8, 30.32, '#7c5230');

  // evin yanındaki garaj yolu
  box('m', 98.6, -.02, 21, 102.6, .014, 30.35, '#a8a39a', { skip: 'bnsew' }); for (let z = 21.5; z < 30; z += 2.2) box('m', 98.6, .014, z, 102.6, .018, z + .06, '#8f8a82', { skip: 'bnsew' }); box('m', 96.4, 0, 20.6, 104.8, 1.5, 20.9, '#c9b79c', { solid: 1, skip: 'b' }); box('m', 96.4, 1.5, 20.5, 104.8, 1.62, 21, '#a4533f'); for (const [x, z] of [[97.6, 18], [101, 17.4], [104, 18.2]]) tree(x, z, 1.7, 'm');
  for (const x of [97.2, 104]) for (let z = 21.6; z < 29.5; z += .8) geo('m', S(.42, 8, 6), x, .35, z, (z * 10 | 0) % 2 ? '#3f7d3c' : '#56934a'); solid(96.8, 0, 21, 97.6, .8, 29.8); solid(103.6, 0, 21, 104.4, .8, 29.8);
  for (const [x, z] of [[53, 6], [30, 14], [40, 16], [45, 20], [34, 19], [86, 12], [92, 13], [112, 14]]) if (x < 48 || x > 56) tree(x, z, 1.7, 'm');

  /* ---------- sokak eşyaları ---------- */
  for (const x of [27, 36, 45, 59, 68.5, 82.5, 106, 116]) { tree(x, 32.3, 1.55, x < 40 ? 'o' : 'm'); solid(x - .2, 0, 32.1, x + .2, 2, 32.5); } for (const x of [-30, -20, -10, 16, 28, 44, 62, 80, 94, 112]) tree(x, 41, 1.6, x < 40 ? 'o' : 'm');
  for (const x of [20, 41, 63.5, 85, 110]) { const f = x < 40 ? 'o' : 'm'; geo(f, cyl(.05, .08, 5.4, 8), x, 2.7, 32.7, '#5b636a'); box(f, x - .06, 5.3, 32.7, x + .06, 5.4, 34.1, '#5b636a'); box(f, x - .14, 5.24, 33.7, x + .14, 5.32, 34.3, '#fff3cf'); solid(x - .1, 0, 32.6, x + .1, 3, 32.8); }
  // durak
  { const x = YER.durak; for (const [a, z] of [[-1.7, 30.75], [1.62, 30.75], [-1.7, 32], [1.62, 32]]) box('m', x + a, 0, z, x + a + .08, 2.4, z + .08, '#33383d'); box('m', x - 1.85, 2.4, 30.6, x + 1.85, 2.5, 32.25, '#d8322a'); box('m', x - 1.6, .45, 30.85, x + 1.6, .52, 31.2, '#a9713f'); solid(x - 1.7, 0, 30.7, x + 1.7, .55, 31.2); box('m', x - 1.7, .7, 30.74, x + 1.7, 2.2, 30.78, '#a9c6d1'); panel('m', x, 2.68, 32.22, 2.4, .36, 's', txt('OKUL SERVİSİ', '#f6b420', '#2b211b', 'Paytone One', .72), 110); panel('m', x, 1.5, 30.81, 1.4, .9, 's', txt('SERVİS SAATİ\n08.00', '#ffffff', '#2f63a8', 'Paytone One', .62), 96); }
  // ışık direkleri (lambaları sabah.js yakar)
  for (const [x, z] of [[55.5, 32.75], [48.5, 32.75], [48.5, 40.25], [55.5, 30.2]]) { geo('m', cyl(.05, .06, 2.7, 8), x, 1.35, z, '#33383d'); box('m', x - .14, 2.3, z - .12, x + .14, 3, z + .12, '#1d2023'); solid(x - .1, 0, z - .1, x + .1, 3, z + .1); }
  for (const x of [47.2, 57.4]) { box('m', x - .35, 0, 30.6, x + .35, 1, 31.1, '#3a7a4a', { solid: 1 }); }
  panel('m', 24.2, 2.2, 30.62, 1.5, .7, 'e', txt('OKUL\n← 25 m', '#2f63a8', '#fff', 'Paytone One', .7), 96); geo('m', cyl(.04, .04, 2.6, 8), 24.14, 1.3, 30.62, '#5b636a');

  ev(k);
}

/* ---------- ev ---------- */
function ev({ box, geo, cyl, panel, txt, solid }) {
  const { x0, x1, z0, z1, h } = EV, W = '#efe3c8', W2 = '#bcd3de', DIS = '#e2a77c', S = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b), b = (...a) => box('h', ...a);
  // dış kabuk: üstte üç kat daha var
  box('m', x0 - .2, h + .2, z0 - .2, x1 + .2, 12.4, z1 + .2, DIS, { skip: 'b' }); box('m', x0 - .45, 12.4, z0 - .45, x1 + .45, 12.8, z1 + .45, '#a4533f'); box('m', x0 - .2, 0, z0 - .2, x0, h + .2, z1 + .2, DIS, { skip: 'be' }); box('m', x1, 0, z0 - .2, x1 + .2, h + .2, z1 + .2, DIS, { skip: 'bw' });
  const K = EV.kapi, on = (a, c, y0, y1) => { box('m', a, y0, z1, c, y1, z1 + .2, DIS, { skip: 'bn' }); b(a, y0, z1 - .02, c, y1, z1, W, { skip: 's' }); };
  on(x0 - .2, K - .55, 0, h + .2); on(K - .55, K + .55, 2.2, h + .2); on(K + .55, 92, 0, h + .2); on(92, 94.6, 0, 1); on(92, 94.6, 2.3, h + .2); on(94.6, x1 + .2, 0, h + .2);
  for (const [a, c, y0, y1] of [[91.92, 92, .95, 2.35], [94.6, 94.68, .95, 2.35], [92, 94.6, .92, 1], [92, 94.6, 2.3, 2.38], [93.27, 93.33, 1, 2.3]]) box('m', a, y0, z1 - .04, c, y1, z1 + .26, '#fbf9f2'); for (const [a, c, y0, y1] of [[K - .63, K - .55, 0, 2.28], [K + .55, K + .63, 0, 2.28], [K - .55, K + .55, 2.2, 2.28]]) box('m', a, y0, z1 - .05, c, y1, z1 + .26, '#6b4530');
  for (let j = 0; j < 3; j++) for (const x of [86, 90, 94]) { const y = 4 + j * 3; box('m', x - .9, y - .08, z1 + .2, x + .9, y + 1.5, z1 + .25, '#fbf9f2'); box('m', x - .8, y, z1 + .25, x + .8, y + 1.42, z1 + .27, '#6f8ea3', { skip: 'tbew' }); if (x === 90) { box('m', x - 1.4, y - .95, z1 + .2, x + 1.4, y - .8, z1 + 1.1, '#efe8da'); box('m', x - 1.4, y - .8, z1 + 1.03, x + 1.4, y - .05, z1 + 1.1, '#c98a62'); } }
  panel('m', K, 2.6, z1 + .22, 1.9, .34, 's', txt('LALE APT.  No: 12', '#2f63a8', '#fff', 'Baloo 2', .72), 128); box('m', K - .8, 0, z1 + .2, K + .8, .015, z1 + .6, '#8a857c', { skip: 'b' }); panel('m', 86.4, 1.6, z1 + .21, 1.5, 1.3, 's', (c, w, q) => { c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, q); c.fillStyle = '#6f8ea3'; c.fillRect(w * .07, q * .08, w * .4, q * .84); c.fillRect(w * .53, q * .08, w * .4, q * .84); }, 64);
  solid(x0 - .2, 0, z0 - .2, x0, 3, z1 + .2); solid(x1, 0, z0 - .2, x1 + .2, 3, z1 + .2); solid(x0, 0, z0 - .2, x1, 3, z0); solid(x0, 0, z1, K - .55, 3, z1 + .2); solid(K + .55, 0, z1, x1, 3, z1 + .2);
  // iç yüzeyler
  b(x0, -.2, z0, x1, .005, 25, '#b98a58', { skip: 'bnsew' }); b(x0, -.2, 25, x1, .005, z1 + .2, '#c79a68', { skip: 'bnsew' }); for (let x = x0 + .5; x < x1; x += .5) b(x, .005, z0, x + .012, .008, z1, '#9a6e42', { skip: 'bnsew' }); b(x0, h, z0, x1, h + .1, z1, '#f6f2e8', { skip: 'tnsew' });
  b(x0, 0, z0, x0 + .02, h, 25, W2, { skip: 'wtb' }); b(x0, 0, 25, x0 + .02, h, z1, W, { skip: 'wtb' }); b(x1 - .02, 0, 25, x1, h, z1, W, { skip: 'etb' }); b(x0, 0, z0, 90, h, z0 + .02, W2, { skip: 'ntb' });
  const ara = (a, c, y0, y1) => b(a, y0, 24.94, c, y1, 25.06, i => i === 'n' ? W2 : W, { skip: 'tb' }); ara(x0, 86.9, 0, h); ara(87.9, x1, 0, h); ara(86.9, 87.9, 2.1, h); solid(x0, 0, 24.94, 86.9, 3, 25.06); solid(87.9, 0, 24.94, x1, 3, 25.06); b(89.9, 0, z0, 90, h, 25, W2, { skip: 'etb' }); solid(89.9, 0, z0, 90.1, 3, 25);
  for (const [a, c, y1] of [[86.84, 86.92, 2.16], [87.88, 87.96, 2.16]]) b(a, 0, 24.88, c, y1, 25.12, '#f8f5ec'); b(86.84, 2.08, 24.88, 87.96, 2.16, 25.12, '#f8f5ec'); b(86.94, 0, 24.05, 86.99, 2.05, 24.92, '#f1ece0'); for (const [a, c, z] of [[x0, x1, z1 - .05], [x0, 86.84, 25.06], [87.96, x1, 25.06], [x0, 86.84, 24.9], [87.96, 89.9, 24.9]]) if (z < 29) b(a, 0, z, c, .1, z + .04, '#f8f5ec'); 
  // yatak odası
  b(84.1, .12, 20.1, 86, .42, 22.5, '#8a5a35', { solid: 1 }); b(84.15, .42, 20.15, 85.95, .6, 22.45, '#f4efe4'); b(84.12, .5, 20.95, 85.98, .66, 22.48, '#d8483a'); b(84.12, .665, 20.95, 85.98, .67, 21.15, '#fff'); b(84.45, .6, 20.2, 85.65, .74, 20.75, '#ffffff'); b(84.1, 0, 20.02, 86, 1, 20.1, '#7c4a2a');
  b(84.08, .74, 23.2, 84.95, .8, 24.75, '#a9713f'); for (const [x, z] of [[84.12, 23.25], [84.85, 23.25], [84.12, 24.65], [84.85, 24.65]]) b(x, 0, z, x + .06, .74, z + .06, '#7c5230'); solid(84.05, 0, 23.15, 84.98, .8, 24.8); b(84.2, .8, 24.3, 84.5, 1.1, 24.7, '#2b3340'); b(84.28, .84, 24.33, 84.51, 1.06, 24.67, '#7fc4e8', { mat: 'glow' });
  b(88.6, 0, 20.05, 89.85, 2.1, 20.7, '#c99a66', { solid: 1 }); b(89.2, .1, 20.7, 89.23, 2, 20.72, '#7c5230'); for (const x of [89.12, 89.3]) geo('h', S(.03), x, 1.05, 20.73, '#e8c23c'); b(88.9, 0, 23.6, 89.85, 1, 24.7, '#b9834e', { solid: 1 }); for (let i = 0; i < 9; i++) b(89.4, 1, 23.65 + i * .1, 89.8, 1.22 + (i % 3) * .05, 23.73 + i * .1, ['#c1272d', '#2f63a8', '#f6b420', '#2f8a4a'][i % 4]);
  b(86.3, .005, 21.4, 88.5, .02, 23.6, '#3f6fa5', { skip: 'b' }); b(86.5, .02, 21.6, 88.3, .024, 23.4, '#e9dfc8', { skip: 'b' });
  panel('h', 87.2, 1.65, z0 + .03, 1.5, 1.2, 's', (c, w, q) => { const g = c.createLinearGradient(0, 0, 0, q); g.addColorStop(0, '#ffd9a0'); g.addColorStop(.6, '#ffeccb'); g.addColorStop(1, '#a9c79a'); c.fillStyle = g; c.fillRect(0, 0, w, q); c.fillStyle = '#fff7d8'; c.beginPath(); c.arc(w * .7, q * .42, q * .13, 0, 7); c.fill(); c.fillStyle = '#fbf9f2'; c.fillRect(0, 0, w, q * .06); c.fillRect(0, q * .94, w, q * .06); c.fillRect(0, 0, w * .05, q); c.fillRect(w * .95, 0, w * .05, q); c.fillRect(w * .475, 0, w * .05, q); }, 128); b(86.2, .9, z0 + .02, 86.45, 2.4, z0 + .1, '#e8c86a'); b(87.95, .9, z0 + .02, 88.2, 2.4, z0 + .1, '#e8c86a');
  panel('h', x0 + .03, 1.75, 23.95, 1, .7, 'e', txt('GEZEGENLER', '#1d2b52', '#ffd34a', 'Paytone One', .3), 128); panel('h', x0 + .03, 1.6, 21.4, .8, 1.1, 'e', txt('KANTİN\nSPOR', '#c1202b', '#fff', 'Paytone One', .36), 128);
  // salon ve mutfak
  b(84.1, .15, 26.4, 85, .48, 28.9, '#4d7a78', { solid: 1 }); b(84.05, .48, 26.4, 84.3, .95, 28.9, '#43706e'); for (const z of [26.25, 28.85]) b(84.1, .15, z, 85, .66, z + .2, '#43706e'); for (const z of [26.8, 28.1]) b(84.32, .48, z, 84.5, .82, z + .45, '#f6b420'); b(85.5, .32, 27.1, 86.2, .38, 28.2, '#a9713f', { solid: 1 }); b(85.8, 0, 27.6, 85.9, .32, 27.7, '#7c5230'); b(85.1, .005, 26.2, 87.4, .02, 29.1, '#a8443a', { skip: 'b' }); b(85.3, .02, 26.4, 87.2, .024, 28.9, '#e3c793', { skip: 'b' });
  panel('h', x0 + .03, 1.8, 27.6, 1.4, .8, 'e', (c, w, q) => { c.fillStyle = '#7c5230'; c.fillRect(0, 0, w, q); c.fillStyle = '#bfe0ee'; c.fillRect(w * .05, q * .08, w * .9, q * .84); c.fillStyle = '#5f8f55'; c.beginPath(); c.moveTo(w * .05, q * .92); c.lineTo(w * .35, q * .4); c.lineTo(w * .6, q * .75); c.lineTo(w * .75, q * .5); c.lineTo(w * .95, q * .92); c.fill(); }, 128);
  b(95.3, 0, 25.1, x1 - .02, .88, 28.6, '#efe9dc', { solid: 1 }); b(95.25, .88, 25.1, x1 - .02, .94, 28.6, '#6d6a66'); for (let z = 25.75; z < 28.6; z += .7) b(95.28, .08, z, 95.3, .82, z + .02, '#a49d8f'); b(95.55, .94, 26, 95.9, .96, 26.6, '#23262a'); geo('h', cyl(.13, .11, .2, 14), 95.7, 1.06, 26.3, '#c1272d'); b(95.45, 1.6, 25.1, x1 - .02, 2.3, 27.6, '#e2b98a'); for (let z = 25.7; z < 27.5; z += .62) b(95.43, 1.63, z, 95.45, 2.27, z + .02, '#a9713f'); b(95.2, 0, 28.7, x1 - .02, 1.9, 29.5, '#e9eef0', { solid: 1 }); b(95.17, 1.2, 28.72, 95.2, 1.22, 29.48, '#8f9aa0'); b(95.12, .8, 28.8, 95.17, 1.1, 28.84, '#8f9aa0');
  const [mx, mz] = YER.masa; geo('h', cyl(.75, .75, .05, 24), mx, .74, mz, '#f4efe4'); geo('h', cyl(.05, .08, .72, 10), mx, .36, mz, '#7c5230'); geo('h', cyl(.35, .38, .04, 16), mx, .02, mz, '#7c5230'); solid(mx - .6, 0, mz - .6, mx + .6, .76, mz + .6); for (const [dx, dz] of [[-1, 0], [0, -1.05], [.3, 1.05]]) { b(mx + dx - .2, .42, mz + dz - .2, mx + dx + .2, .46, mz + dz + .2, '#c98a4a'); for (const [q, r] of [[-.18, -.18], [.14, -.18], [-.18, .14], [.14, .14]]) b(mx + dx + q, 0, mz + dz + r, mx + dx + q + .04, .42, mz + dz + r + .04, '#8a5a35'); }
  geo('h', cyl(.13, .1, .02, 14), mx + .3, .775, mz - .2, '#ffffff'); for (let i = 0; i < 5; i++) geo('h', S(.025, 8, 6), mx + .3 + Math.cos(i * 1.3) * .06, .8, mz - .2 + Math.sin(i * 1.3) * .06, '#2a2a22'); geo('h', cyl(.13, .1, .02, 14), mx + .1, .775, mz + .3, '#ffffff'); b(mx + .03, .785, mz + .25, mx + .17, .82, mz + .36, '#f3e9c2');
  geo('h', cyl(.09, .12, .16, 14), mx + .35, .85, mz + .15, '#b9c2c6'); geo('h', cyl(.08, .09, .12, 14), mx + .35, .99, mz + .15, '#b9c2c6');
  b(90.6, 0, 29.6, 91.6, .42, 29.95, '#8a5a35', { solid: 1 }); for (const [x, c] of [[90.7, '#2b3340'], [90.95, '#2b3340'], [91.2, '#c1202b'], [91.4, '#c1202b']]) b(x, .42, 29.65, x + .11, .5, 29.9, c); for (let i = 0; i < 3; i++) b(87.6 + i * .2, 1.65, 29.9, 87.63 + i * .2, 1.7, 29.97, '#e8c23c'); b(87.5, 1.68, 29.93, 88.2, 1.74, 29.97, '#7c5230'); b(87.62, .95, 29.82, 87.9, 1.66, 29.93, '#33605a');
}

/* ---------- araçlar (öne: +z) ---------- */
const kutu = (x0, y0, z0, x1, y1, z1, c) => [SK.prim.B(x1 - x0, y1 - y0, z1 - z0), c, SK.mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)];
const teker = (x, z, r, w) => [[SK.prim.Y(r, r, w, 16), '#1f2123', SK.mtx(x, r, z, 0, 0, Math.PI / 2)], [SK.prim.Y(r * .55, r * .55, w + .02, 12), '#c3c9cd', SK.mtx(x, r, z, 0, 0, Math.PI / 2)]];
const koltuk = (x, y, z, w, c) => [kutu(x - w / 2, y - .12, z - .25, x + w / 2, y, z + .25, c), kutu(x - w / 2, y, z - .32, x + w / 2, y + .62, z - .22, c)];
function car(c, ic) { // ic: içi de görünecek
  const p = [], q = (...a) => p.push(kutu(...a)), D = '#23262a';
  q(-.85, .3, -2, .85, .42, 2, D); q(-.87, .42, -2.05, -.77, .88, 2, c); q(.77, .42, -2.05, .87, .88, 2, c); q(-.85, .42, 1, .85, .86, 2.05, c); q(-.85, .42, -2.08, .85, .9, -1.35, c); q(-.72, .86, 1.05, .72, .9, 1.95, c); q(-.88, .4, 2, .88, .56, 2.12, '#d5d9db'); q(-.88, .4, -2.15, .88, .56, -2.05, '#d5d9db');
  for (const s of [-1, 1]) { q(s * .62 - .14, .64, 2.03, s * .62 + .14, .78, 2.08, '#fff6d8'); q(s * .66 - .12, .66, -2.12, s * .66 + .12, .8, -2.07, '#d8322a'); p.push([SK.prim.B(.06, .72, .06), c, SK.mtx(s * .76, 1.17, .77, -.75)]); q(s * .79 - .03, .88, -.18, s * .79 + .03, 1.42, -.1, c); p.push([SK.prim.B(.07, .66, .1), c, SK.mtx(s * .77, 1.14, -1.3, .5)]); p.push(...teker(s * .8, 1.3, .32, .2), ...teker(s * .8, -1.3, .32, .2)); q(s * .97 - .07, .92, .72, s * .97 + .07, 1.04, .78, c); }
  q(-.8, 1.4, -1.15, .8, 1.46, .55, c);
  if (ic) { q(-.77, .84, .72, .77, .98, 1.05, '#3a3d42'); p.push([SK.prim.T(.17, .02), D, SK.mtx(.38, 1, .62, -.35)]); p.push(...koltuk(.38, .58, .1, .52, '#6b625a'), ...koltuk(-.38, .58, .1, .52, '#6b625a'), ...koltuk(0, .56, -.85, 1.4, '#6b625a')); q(-.08, 1.34, .47, .08, 1.4, .49, '#8fa6b2'); }
  else q(-.74, .88, -1.2, .74, 1.38, .5, '#3f505c');
  return new THREE.Mesh(SK.merge(p), SK.charMat);
}
function minibus() {
  const p = [], q = (...a) => p.push(kutu(...a)), B = '#f7f6f1', Y = '#f6b420', D = '#23262a', L = 3.1;
  q(-1, .35, -L, 1, .5, L, D); q(.93, .5, -L, 1, 1.35, L, B); q(-1, .5, -L, -.93, 1.35, 1.35, B); q(-1, .5, 2.25, -.93, 1.35, L, B); q(-1, .5, L - .1, 1, 1.35, L + .1, B); q(-1, .5, -L - .05, 1, 1.35, -L + .05, B); q(1, .95, -L, 1.015, 1.15, L, Y); q(-1.015, .95, -L, -1, 1.15, 1.35, Y); q(-1, .95, -L - .065, 1, 1.15, -L - .05, Y); q(-1, .95, L + .1, 1, 1.15, L + .115, Y);
  q(-1, 2.25, -L, 1, 2.36, L, B); for (const s of [-1, 1]) for (const z of [-L, -1.65, -.15, 1.32, 2.25, L - .1]) q(s * .965 - .035, 1.35, z, s * .965 + .035, 2.25, z + .08, B); q(-1, 1.35, -L - .02, -.55, 2.25, -L + .05, B); q(.55, 1.35, -L - .02, 1, 2.25, -L + .05, B);
  for (const s of [-1, 1]) { q(s * .72 - .16, .68, L + .1, s * .72 + .16, .86, L + .14, '#fff6d8'); q(s * .8 - .1, .7, -L - .09, s * .8 + .1, .9, -L - .05, '#d8322a'); p.push(...teker(s * .92, 2, .38, .22), ...teker(s * .92, -1.9, .38, .22)); q(s * 1.12 - .08, 1.4, L - .15, s * 1.12 + .08, 1.75, L - .1, D); }
  q(-.93, 1.1, L - .55, .93, 1.32, L - .1, '#3a3d42'); p.push([SK.prim.T(.22, .022), D, SK.mtx(.48, 1.42, L - .65, -.6)], ...koltuk(.48, .98, 1.85, .55, '#4a5560')); for (const z of [.65, -.45, -1.55, -2.55]) { p.push(...koltuk(.5, .95, z, .8, '#2f63a8')); if (z < .6) p.push(...koltuk(-.5, .95, z, .8, '#2f63a8')); }
  const g = new THREE.Group(); g.add(new THREE.Mesh(SK.merge(p), SK.charMat));
  const yz = (w, h, x, y, z, ry, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: SK.canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#f6b420'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d1a17'; c.font = '38px "Paytone One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, W / 2, H / 2 + 2); }) })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
  yz(1.2, .28, 0, 2.52, L - .3, 0, 'OKUL TAŞITI'); yz(1.2, .28, 0, 2.52, -L + .25, Math.PI, 'OKUL TAŞITI'); g.add(new THREE.Mesh(SK.merge([kutu(-.62, 2.36, L - .34, .62, 2.68, L - .31, D), kutu(-.62, 2.36, -L + .26, .62, 2.68, -L + .29, D)]), SK.charMat));
  return g;
}
function kedi(c) { const { S, K, B } = SK.prim; return new THREE.Mesh(SK.merge([[K(.085, .2), c, SK.mtx(0, .17, 0, 1.2)], [S(.085), c, SK.mtx(0, .33, .14)], [B(.03, .06, .02), c, SK.mtx(-.05, .42, .14)], [B(.03, .06, .02), c, SK.mtx(.05, .42, .14)], [S(.012, 6, 5), '#1a1a1a', SK.mtx(-.035, .345, .215)], [S(.012, 6, 5), '#1a1a1a', SK.mtx(.035, .345, .215)], [K(.02, .22), c, SK.mtx(0, .12, -.2, 1.3)], [K(.025, .1), '#fff', SK.mtx(-.04, .07, .1)], [K(.025, .1), '#fff', SK.mtx(.04, .07, .1)]]), SK.charMat); }
SK.mahalle = { build, car, minibus, kedi, kutu, ROAD, YAN, EV, YER };
}
