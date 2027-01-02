// Karakterler ve çalınacak eşyalar.
{
const M = new THREE.MeshLambertMaterial({ vertexColors: true });
// kenar ışığı: karakterler ve eşyalar arka plandan ayrılsın
M.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 3.0); outgoingLight += (outgoingLight * 1.1 + vec3(0.05, 0.04, 0.02)) * rim * 0.55;
#include <opaque_fragment>`); };
const mtx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
function merge(parts) { // [geometri, renk, matris]
  const p = [], n = [], c = [], idx = [];
  for (const [g0, color, m] of parts) {
    const g = g0.clone(); if (m) g.applyMatrix4(m); const b = p.length / 3, C = new THREE.Color(color), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); c.push(C.r, C.g, C.b); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(b + i);
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.setIndex(idx); return G;
}
const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), S = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), Y = (a, b, h, s = 14) => new THREE.CylinderGeometry(a, b, h, s), K = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10), T = (r, t, a = Math.PI * 2, s = 18) => new THREE.TorusGeometry(r, t, 8, s, a);
const mesh = parts => new THREE.Mesh(merge(parts), M);

/* ---------- karakter ---------- */
function char(o) { // yüzü +z yönüne bakar
  const g = new THREE.Group(), sk = o.skin || '#e8b48c', fat = o.fat || 1, body = [];
  body.push([K(.2, .3), o.shirt, mtx(0, 1.12, 0, 0, 0, 0, fat, 1, .78 * fat)], [K(.17, .1), o.pants, mtx(0, .86, 0, 0, 0, 0, fat, 1, .8 * fat)], [Y(.07, .08, .12), sk, mtx(0, 1.42, 0)]);
  if (o.apron) body.push([B(.34, .62, .04), '#fffaf0', mtx(0, .98, .17 * fat, -.05)], [B(.2, .22, .03), '#fffaf0', mtx(0, 1.3, .165)], [B(.16, .12, .02), '#d8322a', mtx(0, .95, .2 * fat)], [T(.21 * fat, .012), '#fffaf0', mtx(0, 1.02, 0, Math.PI / 2, 0, 0, 1, .82, 1)]);
  if (o.tie) body.push([B(.05, .3, .02), o.tie, mtx(0, 1.18, .165)], [B(.14, .1, .02), '#fff', mtx(0, 1.36, .13)]);
  if (o.jacket) body.push([K(.2, .3), o.jacket, mtx(0, 1.12, -.028, 0, 0, 0, fat * 1.05, 1.01, .78 * fat)], [B(.13, .5, .05), o.jacket, mtx(-.11, 1.1, .15, 0, .15)], [B(.13, .5, .05), o.jacket, mtx(.11, 1.1, .15, 0, -.15)]);
  if (o.pack) body.push([B(.3, .38, .16), o.pack, mtx(0, 1.12, -.23)], [B(.22, .16, .06), '#ffffff', mtx(0, 1.04, -.32)]);
  if (o.sash) body.push([T(.24, .025), '#d8322a', mtx(0, 1.13, 0, .2, 0, .75, 1, 1.15, 1)]);
  // Small clothing details make role silhouettes easier to read at gameplay distance.
  body.push([B(.105,.075,.018), o.shirt, mtx(-.075,1.34,.16,.18,0,.12)], [B(.105,.075,.018), o.shirt, mtx(.075,1.34,.16,.18,0,-.12)]);
  if (o.apron) body.push([B(.09,.075,.012), '#e8e2d5', mtx(0,.86,.195)]);
  if (o.tie) body.push([B(.035,.045,.025), '#e8e2d5', mtx(0,1.37,.17)]);
  const b = mesh(body); g.add(b);
  const h = [[S(.165, 18, 14), sk, mtx(0, 1.6, 0, 0, 0, 0, 1, 1.12, 1)], [S(.03), sk, mtx(0, 1.58, .165)], [S(.035), sk, mtx(-.165, 1.6, 0)], [S(.035), sk, mtx(.165, 1.6, 0)]];
  // Ears and nose add a more dimensional, readable face without expensive skeletal assets.
  h.push([S(.038,12,8),sk,mtx(-.168,1.59,.005,0,0,0,1,1.15,.72)],
    [S(.038,12,8),sk,mtx(.168,1.59,.005,0,0,0,1,1.15,.72)],
    [S(.026,10,8),sk,mtx(0,1.59,.169,0,0,0,.82,1.15,1.05)]);
  for (const s of [-1, 1]) h.push([S(.041), '#ffffff', mtx(s * .063, 1.635, .13, 0, 0, 0, 1, 1.2, .7)], [S(.025), o.eye || '#4a2f1d', mtx(s * .06, 1.632, .15, 0, 0, 0, 1, 1.15, .6)], [S(.014), '#120d0b', mtx(s * .06, 1.632, .161, 0, 0, 0, 1, 1.1, .6)], [S(.007, 6, 5), '#ffffff', mtx(s * .06 + .009, 1.645, .168)], [S(.03, 10, 8), '#e8836f', mtx(s * .098, 1.567, .118, 0, 0, 0, 1, .6, .35)], [B(.065, .016, .02), o.brow || o.hair || '#2b211b', mtx(s * .062, 1.705, .15, 0, 0, s * (o.angry ? .35 : -.08))]);
  h.push(o.angry ? [B(.07, .012, .02), '#8c4236', mtx(0, 1.515, .148)] : [T(.036, .007, Math.PI, 10), '#8c4236', mtx(0, 1.535, .15, .25, 0, Math.PI)]);
  if (o.stache) h.push([K(.022, .07), o.hair, mtx(-.04, 1.545, .165, 0, 0, 1.25)], [K(.022, .07), o.hair, mtx(.04, 1.545, .165, 0, 0, -1.25)]);
  if (o.style === 'long') h.push([S(.178, 16, 12), o.hair, mtx(0, 1.645, -.03, 0, 0, 0, 1.03, 1.02, 1)], [K(.13, .2), o.hair, mtx(0, 1.48, -.1, 0, 0, 0, 1.15, 1, .6)]);
  else if (o.style === 'bald') h.push([T(.15, .035, Math.PI), o.hair, mtx(0, 1.6, -.02, Math.PI / 2, 0, Math.PI)]);
  else if (o.style === 'cap') h.push([Y(.17, .165, .12), '#ffffff', mtx(0, 1.78, -.01)], [Y(.172, .172, .03), '#d8322a', mtx(0, 1.735, -.01)], [S(.17, 14, 8), o.hair, mtx(0, 1.62, -.035)]);
  else h.push([S(.175, 14, 10), o.hair, mtx(0, 1.655, -.028, 0, 0, 0, 1.02, 1, 1)], [B(.2, .05, .06), o.hair, mtx(.02, 1.75, .11, .3)]);
  if (o.glasses) for (const s of [-1, 1]) h.push([T(.042, .007), '#222', mtx(s * .06, 1.638, .165)]);
  const head = mesh(h); g.add(head);
  const limb = (x, y, parts) => { const m = mesh(parts); m.position.set(x, y, 0); g.add(m); return m; };
  const legP = [[K(.075, .55), o.pants, mtx(0, -.38, 0)], [B(.12, .08, .24), o.shoe || '#2a2522', mtx(0, -.79, .04)]];
  if (o.skirt) { body.push([]); legP[0][1] = '#f4efe6'; b.geometry = merge(body.filter(p => p.length).concat([[Y(.17, .29, .36, 14), o.skirt, mtx(0, .74, 0)]])); }
  const armP = [[K(.052, .4), o.shirt, mtx(0, -.23, 0)], [S(.055), sk, mtx(0, -.5, 0)]]; if (o.jacket) armP[0][1] = o.jacket;
  const L = limb(-.09 * fat, .84, legP), R = limb(.09 * fat, .84, legP), AL = limb(-.255 * fat, 1.35, armP), AR = limb(.255 * fat, 1.35, armP.concat(o.prop === 'spatula' ? [[Y(.01, .01, .3), '#7c5230', mtx(0, -.5, .16, 1.57)], [B(.09, .01, .12), '#c5cdd1', mtx(0, -.5, .36)]] : o.prop === 'book' ? [[B(.05, .24, .18), '#2f63a8', mtx(.02, -.52, .02)]] : []));
  AL.rotation.z = -.12; AR.rotation.z = .12;
  const sh = new THREE.Mesh(SK._sg || (SK._sg = new THREE.CircleGeometry(.36, 20)), SK._sm || (SK._sm = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .26, depthWrite: false }))); sh.rotation.x = -Math.PI / 2; sh.position.y = .015; g.add(sh);
  g.scale.setScalar(o.size || 1); let ph = Math.random() * 6;
  g.userData.anim = (dt, sp, mode) => {
    ph += dt * (3 + sp * 2.3); const a = Math.min(.95, sp * .24), s = Math.sin(ph) * a; L.rotation.x = s; R.rotation.x = -s; b.position.y = head.position.y = sp > .1 ? Math.abs(Math.cos(ph)) * .03 : Math.sin(ph * .5) * .006;
    if (mode === 'chase') { AL.rotation.x = -1.5 + s * .4; AR.rotation.x = -1.7 - s * .4; } else if (mode === 'work') { AL.rotation.x = -.9; AR.rotation.x = -1 + Math.sin(ph * 2) * .25; } else if (mode === 'sit') { L.rotation.x = R.rotation.x = -1.5; AL.rotation.x = -.7; AR.rotation.x = -.8 + Math.max(0, Math.sin(ph * .4)) * -.8; } else { AL.rotation.x = -s; AR.rotation.x = s; }
    head.rotation.y = mode === 'look' ? Math.sin(ph * .7) * .6 : mode === 'sit' ? Math.sin(ph * .3) * .5 : 0;
  };
  return g;
}

/* ---------- eşyalar ---------- */
const bun = '#d9953f', I = {
  sakiz: () => [[B(.13, .03, .05), '#ef6aa8', mtx(0, .015, 0, 0, .4)], [B(.13, .03, .05), '#4fb6a5', mtx(.02, .045, .01, 0, -.2)]],
  simit: () => [[T(.1, .032), '#b8651f', mtx(0, .035, 0, Math.PI / 2)], ...Array.from({ length: 16 }, (_, i) => [S(.008, 5, 4), '#f6e3b4', mtx(Math.cos(i * .393) * (.1 + (i % 3 - 1) * .012), .066, Math.sin(i * .393) * (.1 + (i % 3 - 1) * .012))])],
  pogaca: () => [[S(.09), bun, mtx(0, .045, 0, 0, 0, 0, 1.15, .6, 1)], ...[[0, 0], [.04, .03], [-.04, .02], [.01, -.045]].map(([a, b]) => [S(.008, 5, 4), '#2b211b', mtx(a, .096, b)])],
  su: () => [[Y(.04, .042, .2), '#bfe6f5', mtx(0, .1, 0)], [Y(.043, .043, .07), '#2f7fc9', mtx(0, .11, 0)], [Y(.018, .036, .04), '#bfe6f5', mtx(0, .22, 0)], [Y(.02, .02, .025), '#2f63a8', mtx(0, .25, 0)]],
  ayran: () => [[Y(.055, .042, .13), '#ffffff', mtx(0, .065, 0)], [Y(.053, .046, .06), '#2f7fc9', mtx(0, .065, 0, 0, 0, 0, 1.02, 1, 1.02)], [Y(.058, .058, .008), '#cfd6da', mtx(0, .133, 0)]],
  cikolata: () => [[B(.19, .03, .08), '#7a3f8f', mtx(0, .02, 0, 0, .3)], [B(.05, .025, .078), '#4a2716', mtx(.105, .02, -.033, 0, .3)], [B(.1, .032, .03), '#ffd34a', mtx(-.02, .021, .006, 0, .3)]],
  cips: () => [[S(.1), '#f0a51e', mtx(0, .13, 0, 0, 0, 0, .95, 1.25, .45)], [B(.17, .02, .02), '#d8322a', mtx(0, .25, 0)], [B(.17, .02, .02), '#d8322a', mtx(0, .012, 0)], [S(.06), '#d8322a', mtx(0, .15, .022, 0, 0, 0, 1, .7, .5)], [S(.028), '#ffe08a', mtx(0, .08, .045, 0, 0, 0, 1.3, .8, .4)]],
  kola: () => [[Y(.04, .04, .15), '#c4161c', mtx(0, .08, 0)], [Y(.034, .04, .014), '#d7dcdf', mtx(0, .161, 0)], [Y(.04, .034, .012), '#d7dcdf', mtx(0, .006, 0)], [T(.041, .007), '#ffffff', mtx(0, .08, 0, 1.2)]],
  meyve: () => [[B(.08, .16, .055), '#f28a1c', mtx(0, .08, 0)], [S(.026), '#ffd34a', mtx(0, .08, .02)], [Y(.005, .005, .08, 6), '#fff', mtx(.02, .19, 0, 0, 0, -.25)]],
  tost: () => [[B(.18, .028, .13), '#c98434', mtx(0, .016, 0)], [B(.185, .014, .135), '#ffc93c', mtx(0, .037, 0)], [B(.175, .012, .125), '#d1503a', mtx(0, .049, 0)], [B(.18, .028, .13), '#c98434', mtx(0, .068, 0)], ...[-.05, 0, .05].map(x => [B(.012, .004, .125), '#6e3d14', mtx(x, .083, 0)])],
  hamburger: () => [[Y(.085, .08, .03), bun, mtx(0, .017, 0)], [Y(.093, .093, .025), '#5b2f1a', mtx(0, .044, 0)], [Y(.1, .1, .008), '#ffc93c', mtx(0, .06, 0, 0, 0, 0, 1, 1, 1)], [Y(.1, .1, .01), '#62a83c', mtx(0, .068, 0)], [S(.088), bun, mtx(0, .072, 0, 0, 0, 0, 1, .65, 1)], ...Array.from({ length: 7 }, (_, i) => [S(.007, 5, 4), '#fff1c9', mtx(Math.cos(i * 2.4) * .045, .122, Math.sin(i * 2.4) * .045)])],
  doner: () => [[K(.05, .16), '#f0d3a0', mtx(0, .055, 0, 0, 0, Math.PI / 2)], [Y(.054, .054, .1), '#ffffff', mtx(-.06, .055, 0, 0, 0, Math.PI / 2)], [S(.04), '#8e4b2c', mtx(.11, .06, 0)], [S(.022), '#62a83c', mtx(.125, .085, .015)], [S(.02), '#d8322a', mtx(.13, .06, -.025)]],
  biftek: () => [[S(.13), '#8b3e26', mtx(0, .03, 0, 0, 0, 0, 1.15, .24, .8)], [T(.105, .02), '#f0d9b0', mtx(0, .03, 0, Math.PI / 2, 0, 0, 1.2, .82, 1)], [B(.02, .014, .13), '#f6ead0', mtx(.04, .06, 0)], ...[-.07, -.02, .03, .08].map(x => [B(.01, .006, .14), '#3b1a10', mtx(x, .062, 0, 0, .5)])],
  kasa: () => [[B(.17, .02, .08), '#6fae6a', mtx(0, .012, 0, 0, .2)], [B(.17, .02, .08), '#8bc486', mtx(.01, .032, .005, 0, -.1)], [B(.04, .023, .084), '#fff7dc', mtx(.01, .033, .005, 0, -.1)], [Y(.03, .03, .03), '#f0bf3a', mtx(.12, .016, .03)]],
  kalem: () => [[Y(.008, .008, .16, 8), '#f6b420', mtx(0, .01, 0, 0, .5, Math.PI / 2)], [Y(.008, .001, .025, 8), '#e9cfa0', mtx(-.08, .01, .044, 0, .5, Math.PI / 2)], [Y(.0085, .0085, .02, 8), '#ef6aa8', mtx(.075, .01, -.041, 0, .5, Math.PI / 2)], [B(.05, .02, .03), '#fff', mtx(.02, .01, .06, 0, .3)]],
  defter: () => [[B(.17, .02, .23), '#2f63a8', mtx(0, .011, 0, 0, .15)], [B(.165, .014, .222), '#fffdf5', mtx(.004, .012, .002, 0, .15)], [B(.09, .003, .05), '#fff', mtx(0, .023, -.05, 0, .15)]],
  hesap: () => [[B(.09, .018, .16), '#33383d', mtx(0, .01, 0, 0, -.2)], [B(.07, .004, .035), '#a9d6a0', mtx(.01, .02, -.05, 0, -.2)], ...Array.from({ length: 12 }, (_, i) => [B(.014, .006, .012), i % 4 === 3 ? '#e8732c' : '#e9e9ee', mtx(-.027 + (i % 4) * .018, .021, -.01 + (i >> 2) * .024, 0, -.2)])],
  telefon: () => [[B(.075, .01, .155), '#17191c', mtx(0, .006, 0, 0, .3)], [B(.066, .002, .135), '#5aa7e8', mtx(0, .012, 0, 0, .3)], [B(.03, .003, .03), '#ffd34a', mtx(0, .013, 0, 0, .3)]],
  sinav: () => [[B(.21, .008, .29), '#ffffff', mtx(0, .005, 0, 0, .1)], [B(.21, .008, .29), '#f3f1ea', mtx(.012, .012, .006, 0, -.08)], [B(.09, .002, .03), '#d8322a', mtx(.05, .018, -.11, 0, -.08)], ...[-.04, 0, .04, .08].map(z => [B(.15, .002, .008), '#7d858d', mtx(0, .018, z, 0, -.08)])],
  cay: () => [[Y(.055, .055, .008), '#ffffff', mtx(0, .005, 0)], [Y(.032, .026, .08), '#b5431f', mtx(0, .05, 0)], [Y(.034, .032, .012), '#f7e3d2', mtx(0, .095, 0)], [B(.02, .02, .02), '#fff', mtx(.045, .018, .01)]],
  kitap: () => [[B(.16, .045, .22), '#7a1f26', mtx(0, .024, 0, 0, .2)], [B(.155, .034, .216), '#efe3c4', mtx(.006, .024, 0, 0, .2)], [B(.08, .003, .02), '#ffd34a', mtx(0, .048, -.04, 0, .2)]],
  kupa: () => [[Y(.06, .07, .05), '#5a3b22', mtx(0, .025, 0)], [Y(.015, .025, .09), '#f0bf3a', mtx(0, .09, 0)], [Y(.075, .035, .12), '#f7c52b', mtx(0, .19, 0)], [T(.04, .009), '#f7c52b', mtx(.085, .2, 0)], [T(.04, .009), '#f7c52b', mtx(-.085, .2, 0)]],
  top: () => [[S(.12, 16, 12), '#e07a2c', mtx(0, .12, 0)], [T(.121, .004), '#2a1a10', mtx(0, .12, 0)], [T(.121, .004), '#2a1a10', mtx(0, .12, 0, 0, Math.PI / 2)], [T(.121, .004), '#2a1a10', mtx(0, .12, 0, Math.PI / 2)]],
  duduk: () => [[Y(.025, .025, .03), '#d8322a', mtx(0, .02, 0, Math.PI / 2)], [B(.05, .02, .025), '#d8322a', mtx(.035, .032, 0)], [T(.05, .004), '#2f63a8', mtx(-.05, .006, .03, Math.PI / 2)]],
  boya: () => [[B(.24, .02, .12), '#f4efe6', mtx(0, .01, 0)], ...['#d8322a', '#f6b420', '#3f8a45', '#2f63a8', '#7a3f8f'].map((c, i) => [Y(.018, .018, .012), c, mtx(-.09 + i * .045, .024, -.02)]), [Y(.006, .006, .18, 6), '#b9834e', mtx(0, .026, .035, 0, 0, Math.PI / 2)]],
  deney: () => [[Y(.03, .07, .11), '#57c77a', mtx(0, .057, 0)], [Y(.022, .022, .07), '#dff0f5', mtx(0, .145, 0)], [Y(.028, .028, .012), '#dff0f5', mtx(0, .182, 0)]],
  flut: () => [[Y(.014, .014, .34, 10), '#f4efe0', mtx(0, .016, 0, 0, .2, Math.PI / 2)], [Y(.018, .018, .05, 10), '#c9a27a', mtx(-.12, .016, .024, 0, .2, Math.PI / 2)], ...[0, .035, .07, .105].map(x => [S(.005, 6, 4), '#2a1a10', mtx(x, .03, -x * .2)])],
  fener: () => [[Y(.022, .022, .15), '#33383d', mtx(0, .03, 0, 0, .3, Math.PI / 2)], [Y(.036, .024, .05), '#d8322a', mtx(.09, .036, -.028, 0, .3, -Math.PI / 2)], [Y(.032, .032, .004), '#fff4c0', mtx(.116, .036, -.036, 0, .3, Math.PI / 2)]],
  kaset: () => [[B(.12, .02, .078), '#2b2f33', mtx(0, .011, 0, 0, .25)], [B(.1, .003, .035), '#ffd34a', mtx(0, .022, -.012, 0, .25)], [Y(.012, .012, .004), '#fff', mtx(-.025, .024, 0)], [Y(.012, .012, .004), '#fff', mtx(.025, .024, -.012)]],
  altin: () => [[B(.24, .038, .17), '#f7c52b', mtx(0, .02, 0)], [B(.245, .03, .176), '#fff0a0', mtx(0, .052, 0)], [B(.24, .038, .17), '#f7c52b', mtx(0, .086, 0)], ...[-.07, 0, .07].map(x => [B(.016, .006, .165), '#b97e0e', mtx(x, .107, 0)])]
};
const items = {}; for (const k in SK.data.items) { const [name, val, t] = SK.data.items[k], tier = SK.data.rarity.find(r => val >= r[0]); items[k] = { id: k, name, val, t, tier: tier[1], cls: tier[2], geo: merge(I[k]()) }; }
/* ---------- korku suratları ---------- */
function face(kind) { // yüzü +z yönünde; baş merkezi yaklaşık y=1.6
  const p = [], teeth = (y, z, n, w, h) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * w; p.push([Y(.001, .014, h, 4), '#e9e2c8', mtx(a, y + .034 + Math.abs(a) * .04, z - a * a * 1.6, Math.PI)], [Y(.001, .014, h, 4), '#e9e2c8', mtx(a, y - .034 + Math.abs(a) * .1, z - a * a * 1.6)]); } };
  if (kind === 'golge') {
    p.push([Y(.13, .52, 1.75, 14), '#0b0c12', mtx(0, .8, -.05)], [S(.25, 16, 12), '#0d0e15', mtx(0, 1.66, -.06, 0, 0, 0, 1, 1.25, .95)], [S(.17, 18, 14), '#c9ccd2', mtx(0, 1.62, .06, 0, 0, 0, .95, 1.3, .8)]);
    for (const s of [-1, 1]) p.push([S(.052), '#050508', mtx(s * .066, 1.68, .165, 0, 0, s * .3, 1, 1.35, .5)], [S(.012, 8, 6), '#ffffff', mtx(s * .064, 1.68, .196)], [K(.05, .75), '#0b0c12', mtx(s * .33, 1.15, .22, -.9, 0, s * .25)], ...[-.03, 0, .03].map(a => [Y(.002, .012, .16, 5), '#b9bcc4', mtx(s * .42 + a, .93, .56, 1.9)]));
    p.push([S(.075), '#050508', mtx(0, 1.51, .15, 0, 0, 0, 1.2, .95, .5)]); teeth(1.51, .188, 9, .14, .035);
  } else if (kind === 'maske') {
    p.push([S(.2, 18, 14), '#f4efe2', mtx(0, 1.6, 0, 0, 0, 0, 1, 1.2, .8)], [K(.2, .3), '#7d2230', mtx(0, 1.12, -.02)], [S(.05), '#d8322a', mtx(0, 1.58, .175)], [T(.09, .02, Math.PI, 12), '#d8322a', mtx(0, 1.52, .15, .15, 0, Math.PI)]);
    for (const s of [-1, 1]) p.push([S(.05), '#15100e', mtx(s * .075, 1.67, .13, 0, 0, 0, 1, 1.25, .5)], [S(.014, 8, 6), '#ffe27a', mtx(s * .075, 1.67, .158)], [S(.09), ['#2f63a8', '#f6b420'][(s + 1) / 2], mtx(s * .2, 1.78, -.04)], [K(.05, .3), '#7d2230', mtx(s * .28, 1.35, .12, -1.2, 0, s * .5)], [S(.055), '#f4efe2', mtx(s * .36, 1.52, .3)]);
  } else {
    p.push([S(.17, 18, 14), '#efe8d6', mtx(0, 1.65, 0, 0, 0, 0, 1, 1.05, 1.05)], [B(.19, .1, .16), '#efe8d6', mtx(0, 1.5, .05)], [Y(.028, .028, .5), '#e3dac4', mtx(0, 1.2, -.02)], [Y(.001, .022, .04, 3), '#1a1512', mtx(0, 1.585, .165)]);
    for (const s of [-1, 1]) p.push([S(.046), '#1a1512', mtx(s * .065, 1.655, .135, 0, 0, 0, 1, 1, .6)], [K(.02, .32), '#e3dac4', mtx(s * .24, 1.15, 0, 0, 0, s * .15)]); for (let i = 0; i < 5; i++) p.push([T(.15 - i * .01, .014, Math.PI * 2, 14), '#e3dac4', mtx(0, 1.32 - i * .075, 0, Math.PI / 2, 0, 0, 1, .7, 1)]);
    for (let i = 0; i < 6; i++) p.push([B(.02, .04, .01), '#fffaf0', mtx(-.0625 + i * .025, 1.5, .134)], [B(.004, .09, .012), '#1a1512', mtx(-.05 + i * .025, 1.5, .135)]); p.push([K(.018, .9), '#8f9aa0', mtx(0, .5, -.02)], [Y(.2, .22, .04), '#33383d', mtx(0, .02, 0)]);
  }
  return new THREE.Mesh(merge(p), M);
}
Object.assign(SK, { face, charMat: M, char, items, merge, mtx, prim: { B, S, Y, K, T }, itemMesh: id => new THREE.Mesh(items[id].geo, M) });
}
