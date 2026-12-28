// Okuldan kaçış ve arkadaşlarla alışveriş. Sokağı ve trafiği sabah.js canlandırır.
{
const T = (...a) => SK.T(...a), V3 = THREE.Vector3, C = SK.cfg.firar, DUVAR = { x: -18.4, z: 30 };
const pick = a => a[Math.random() * a.length | 0];
// kim: kimin istediği; ben: oyuncunun kendisi için aldığı
const DUK = {
  firin: { n: 'Fırın', x: 43.8, isci: 0, satir: [{ id: 'simit', kim: 'elif', n: 'Simit', p: 10 }, { id: 'pogaca', ben: 'Karnın doyar, daha uzun koşarsın', n: 'Poğaça', p: 12 }] },
  bakkal: { n: 'Bakkal', x: 60.3, isci: 1, satir: [{ id: 'kola', kim: 'can', n: 'Kola', p: 20 }, { id: 'cikolata', ben: 'Enerjin hemen dolar', n: 'Çikolata', p: 15 }] },
  kirtasiye: { n: 'Kırtasiye', x: 68.1, isci: 2, satir: [{ id: 'defter', kim: 'ece', n: 'Defter', p: 15 }, { id: 'sapka', ben: 'Görevliler seni bugün daha zor tanır', n: 'Şapka', p: 40 }] }
};
const AD = { ece: 'Ece', can: 'Can', elif: 'Elif' }, ROTA = [[0, 31.5], [66.3, 31.5], [66.3, 42], [10.2, 42], [10.2, 31.5]];
let K, dyn, out = false, alindi = {}, kolla = false, sapka = false, friends = [], g = null, bub = null, bubT = 6, kez = 0;
function init(k) {
  K = k; dyn = new THREE.Group(); dyn.visible = false; K.scene.add(dyn); const L = SK.data.looks, st = SK.data.pupils;
  friends = [['ece', L.ece, -14.4, 31.6], ['can', st[0], -13.2, 32.2], ['elif', st[1], -12.6, 31.2]].map(([id, look, x, z]) => { const m = SK.char(look); dyn.add(m); return { id, m, x, z, x0: x, z0: z, r: -1.5, v: 0 }; });
  const E = [{ shirt: '#f4efe4', pants: '#4a5058', apron: 1, hair: '#8b8580', stache: 1, style: 'cap', fat: 1.15 }, { shirt: '#3d6b4a', pants: '#3b4654', hair: '#2b211b', stache: 1, fat: 1.2 }, { shirt: '#7a3f8f', pants: '#2f2d38', hair: '#7b3f22', style: 'long', glasses: 1 }];
  for (const k in DUK) { const m = SK.char(E[DUK[k].isci]); m.position.set(DUK[k].x + 1.3, 0, 43.2); m.rotation.y = Math.PI; dyn.add(m); DUK[k].m = m; }
}
function reset() { alindi = {}; kolla = sapka = false; kez = 0; if (out) close(); if (g) { K.dropGuard(g); g = null; } }
function open() {
  if (K.seen()) return; K.S.rustle(); K.fade(() => {
    out = true; kez++; SK.sabah.open(); dyn.visible = true; Object.assign(K.P, { x: DUVAR.x, y: 0, z: 31.2, yaw: -1.4, pitch: 0, vx: 0, vz: 0, h: 0, vh: 0, air: false });
    friends.forEach(f => Object.assign(f, { x: f.x0, z: f.z0 })); if (!g) g = K.newGuard('m', 'm', ROTA.map(([x, z]) => ({ x, y: 0, z })), { range: 10, half: .8, walk: 1.5 }); Object.assign(g, { i: 1, x: 30, y: 0, z: 31.5, r: Math.PI / 2, st: 'patrol', sus: 0, sayT: 0, seen: 9 }); g.m.visible = true;
    talk(friends[0], 'Kaçtın mı? Hadi çarşıya!', 4); K.msg(T('Okuldan kaçtın! Müdür yardımcısı sokakta, görünme.'), 4); K.quest('firar');
  });
}
function close() { if (!out) return; out = false; dyn.visible = false; bub = null; if (g) { g.m.visible = g.cone.visible = false; } SK.sabah.stop(); }
function back() { K.S.rustle(); K.fade(() => { close(); Object.assign(K.P, { x: DUVAR.x, y: 0, z: 28.5, yaw: 0, pitch: 0, vx: 0, vz: 0, h: 0, vh: 0, air: false }); K.msg(T('Bahçeye döndün. Kimse fark etmedi.')); }); }
function talk(f, s, t = 3) { bub = { f, text: T(s), t }; }

/* ---------- yapılabilecekler ---------- */
function wall(test) { if (K.P.y < 1 && K.P.z > 25) test(DUVAR.x, 1.3, DUVAR.z, 2.6, () => ({ k: 'duvar', t: 1, lab: 'Atla', txt: T('Duvardan atla, okuldan kaç'), fn: open })); }
function target(test) {
  if (g.st !== 'chase') test(DUVAR.x, 1.3, DUVAR.z, 2.8, () => ({ k: 'duvar', t: 1, lab: 'Atla', txt: T('Duvardan okula dön'), fn: back }));
  for (const k in DUK) test(DUK[k].x, 1.3, 43.8, 3.2, () => ({ k: 'dukkan-' + k, t: .25, lab: 'Gir', txt: T('{0}: alışveriş yap', T(DUK[k].n)), fn: () => g.st === 'chase' ? (K.S.no(), K.msg(T('Peşindeyken olmaz, kaç!'))) : shop(k) }));
}
function shop(k) {
  K.enterShop(); const d = DUK[k], draw = () => {
    const w = K.save.money; K.G.show(`<div class="card"><h2>${T(d.n)}</h2><div class="money">${T('Cüzdan: {0}₺', w)}</div><div class="shop carsi">${d.satir.map(r => `<div><b>${T(r.n)}</b><small>${r.kim ? T('{0} istiyor', AD[r.kim]) : T(r.ben)}</small><button id="al-${r.id}" ${alindi[r.id] || w < r.p ? 'disabled' : ''}>${alindi[r.id] ? '✓' : r.p + '₺'}</button></div>`).join('')}</div><p>${kolla ? T('Arkadaşların bugün seni kolluyor.') : T('Üç arkadaşına da istediğini alırsan bir yakalanmanı kurtarırlar.')}</p><div class="btns"><button id="go" class="red">${T('Çık')}</button></div></div>`);
    for (const r of d.satir) K.G.on('al-' + r.id, () => { buy(r); draw(); }); K.G.on('go', () => K.leaveShop());
  }; draw();
}
function buy(r) {
  if (alindi[r.id] || K.save.money < r.p) return false; K.save.money -= r.p; alindi[r.id] = true; K.persist(); K.S.bank(1);
  if (r.kim) { const f = friends.find(q => q.id === r.kim); talk(f, pick(['Sen bir tanesin, sağ ol!', 'Yarın da ben ısmarlarım!']), 4); if (['simit', 'kola', 'defter'].every(i => alindi[i])) { kolla = true; K.S.win(); K.quest('ismarla'); } }
  else if (r.id === 'pogaca') K.feed(); else if (r.id === 'cikolata') { K.P.stam = 1; K.P.tired = false; } else sapka = true;
  return true;
}

/* ---------- akış ---------- */
function tick(dt) {
  const P = K.P; SK.sabah.trafik(dt);
  friends.forEach((f, i) => { // oyuncunun arkasında yürürler
    const b = [2, 2.9, 3.2][i], a = P.yaw + [.35, -.45, .05][i], tx = P.x + Math.sin(a) * b, tz = P.z + Math.cos(a) * b, dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz), v = d < .5 ? 0 : Math.min(d > 4 ? 6 : 3.4, d * 2.2); f.v += (v - f.v) * Math.min(1, dt * 8);
    if (d > .05) { f.x += dx / d * f.v * dt; f.z += dz / d * f.v * dt; } const o = { x: f.x, y: 0, z: f.z }; SK.collide(o, .25, 1.6); f.x = o.x; f.z = o.z; if (d > 14) { f.x = tx; f.z = tz; }
    const w = f.v > .3 ? Math.atan2(dx, dz) : Math.atan2(P.x - f.x, P.z - f.z); f.r += Math.atan2(Math.sin(w - f.r), Math.cos(w - f.r)) * Math.min(1, dt * 7); f.m.position.set(f.x, SK.groundY(f.x, f.z, 0), f.z); f.m.rotation.y = f.r; f.m.userData.anim(dt, f.v > .3 ? f.v : 0);
  });
  for (const k in DUK) DUK[k].m.userData.anim(dt, 0, 'look');
  if ((bubT -= dt) <= 0) { bubT = 14 + Math.random() * 8; const e = friends.filter(f => !alindi[{ ece: 'defter', can: 'kola', elif: 'simit' }[f.id]]); if (g.st !== 'chase') { const f = pick(e.length ? e : friends); talk(f, e.length ? { ece: 'Kırtasiyeden bana defter alır mısın?', can: 'Bakkaldan bir kola içsek mi?', elif: 'Fırından simit kokusu geliyor!' }[f.id] : pick(['Zil çalmadan dönelim.', 'Bugün çok güzel geçti!']), 4); } }
  if (bub && (bub.t -= dt) <= 0) bub = null;
  // müdür yardımcısı
  const v = K.sees(g); g.sayT -= dt; g.sp = 0; const run = (tx, tz, sp) => { const dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz); if (d < .3) return true; g.x += dx / d * Math.min(d, sp * dt); g.z += dz / d * Math.min(d, sp * dt); g.want = Math.atan2(dx, dz); g.sp = sp; const o = { x: g.x, y: 0, z: g.z }; SK.collide(o, .28, 1.6); g.x = o.x; g.z = o.z; return false; };
  if (g.st === 'chase') { if (v) { g.seen = 0; g.last = [P.x, P.z]; } else g.seen += dt; if (Math.hypot(P.x - g.x, P.z - g.z) < 1.05) return K.caught(g); run(...g.last, C.chase); if (g.seen > C.lose) { g.st = 'patrol'; g.sus = 0; K.say(g, T('Nereye kayboldu bu?')); } }
  else { g.sus = v ? g.sus + v * dt * C.sus * (P.cr > .5 ? .6 : 1) * (sapka ? C.hat : 1) : Math.max(0, g.sus - dt * .3); if (g.sus > .35 && g.sayT <= 0) { K.say(g, T('Sen bizim okuldan mısın?')); K.S.hm(); } if (g.sus >= 1) { g.st = 'chase'; g.seen = 0; g.last = [P.x, P.z]; K.say(g, T('Okuldan mı kaçtın? Dur orada!')); K.S.spot(); } else if (v && g.sus > .35) g.want = Math.atan2(P.x - g.x, P.z - g.z); else { const q = g.pts[g.i]; const px = g.x, pz = g.z; if (run(q.x, q.z, g.walk) || (g.stk = Math.hypot(g.x - px, g.z - pz) < .2 * g.walk * dt ? (g.stk || 0) + dt : 0) > 1.5) { g.i = (g.i + 1) % g.pts.length; g.stk = 0; } } }
  g.y = SK.groundY(g.x, g.z, 0); g.r += Math.atan2(Math.sin(g.want - g.r), Math.cos(g.want - g.r)) * Math.min(1, dt * 6); g.m.position.set(g.x, g.y, g.z); g.m.rotation.y = g.r; g.m.userData.anim(dt, g.sp, g.st === 'chase' ? 'chase' : ''); K.cone(g); return true;
}
function marks(proj, $) {
  const P = K.P, W = [['simit', 'firin'], ['kola', 'bakkal'], ['defter', 'kirtasiye']].filter(([i]) => !alindi[i]), M = (id, x, z, s, c) => { const e = $(id); e.lastElementChild.textContent = s; proj(e, x, 2, z, c); };
  if (W.length) { const d = DUK[W[0][1]]; M('mark', Math.abs(P.x - d.x) > 14 ? P.x + 14 * Math.sign(d.x - P.x) : d.x, Math.abs(P.x - d.x) > 14 ? 38 : 43.5, `${T(d.n)} ${Math.round(Math.hypot(P.x - d.x, P.z - 43.5))} m`, true); } else $('mark').style.opacity = 0;
  M('mark2', Math.max(DUVAR.x, P.x - 14), 30.6, `${T('Okula dön')} ${Math.round(Math.hypot(P.x - DUVAR.x, P.z - 30))} m`, !W.length); { const a = $('mark').getBoundingClientRect(), e = $('mark2'), b = e.getBoundingClientRect(); if ($('mark').style.opacity > 0 && Math.abs(a.x + a.width / 2 - b.x - b.width / 2) < (a.width + b.width) / 2 && Math.abs(a.y - b.y) < 34) e.style.opacity = 0; }
  if (bub && !(g.sayT > 0)) { const e = $('say'); e.textContent = `${AD[bub.f.id]}: ${bub.text}`; e.style.transform = `translate(${innerWidth / 2}px,${innerHeight * (innerWidth < innerHeight ? .56 : .74)}px) translate(-50%,-50%)`; e.style.opacity = 1; }
}
SK.firar = { init, reset, open, close, back, wall, target, tick, marks, shop, buy, DUK, bounds: [-22.5, 118, 14, 43.6], get out() { return out; }, get kolla() { return kolla; }, set kolla(v) { kolla = v; }, get sapka() { return sapka; }, get guard() { return g; }, get friends() { return friends; }, get kez() { return kez; }, get alindi() { return alindi; }, DUVAR };
}
