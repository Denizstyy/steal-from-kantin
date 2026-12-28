// Sabah: evden çıkış ve okula gidiş (servis, babanın arabası ya da yürüyerek).
{
const HM = SK.mahalle, { YER, EV, ROAD, YAN } = HM, T = (...a) => SK.T(...a), V3 = THREE.Vector3;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0];
let C, on = false, serbest = false, t = 0, bagOn = false, fed = false, out = false, outT = 0, door = 0, ride = null, how = '', done = false, warnT = 0, light = 0, motorT = 0, birdT = 3, say = null, pets = 0, kizgin = false, gece = null;
let dyn = null, V = [], bus, sofor, dad, bagM, foodM, doorM, doorC, mom, dadC, dadIn, waiters = [], riders = [], ece, walkers = [], cat, lamps = [];
const LANE = { // s: gidilen yol; araç merkezinin yeri ve yönü
  w: { at: s => [130 - s, ROAD.west, -Math.PI / 2], line: 72.6, end: 232, go: () => light < 12 },
  e: { at: s => [-102 + s, ROAD.east, Math.PI / 2], line: 149.4, end: 232, go: () => light < 12 },
  z: { at: s => [YAN.lane, s - 3, 0], line: 33.1, end: 74, go: () => light > 14.5 && light < 19 },
  d: { at: s => s < 4.75 ? [YER.araba[0], 27 + s, 0] : [97.5 + 3 * Math.cos((s - 4.75) / 3), 31.75 + 3 * Math.sin((s - 4.75) / 3), -(s - 4.75) / 3], line: 1e9, end: 1e9, go: () => true }
};
const yaya = () => light < 11; // yayaya yeşil

function veh(m, lane, s, vmax, len, w) { const c = { x0: 0, y0: -.12, z0: 0, x1: 0, y1: 1.5, z1: 0 }, o = { m, lane, s, v: vmax, vmax, len, w, c, on: true, stop: null, horn: 0 }; dyn.add(m); V.push(o); place(o); return o; }
function place(o) { const [x, z, r] = LANE[o.lane].at(o.s); o.x = x; o.z = z; o.r = r; o.m.visible = o.on; o.m.position.set(x, o.lane === 'd' && z < 32.9 ? 0 : ROAD.y, z); o.m.rotation.y = r; const a = Math.abs(Math.sin(r)), hx = o.on ? (o.len * a + o.w * (1 - a)) / 2 : -99, hz = (o.w * a + o.len * (1 - a)) / 2; Object.assign(o.c, { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz }); if (!o.on) Object.assign(o.c, { x0: 999, x1: 999 }); }
function move(o, dt) {
  const L = LANE[o.lane], fr = o.s + o.len / 2; let gap = 99, P = C.P;
  for (const q of V) if (q !== o && q.on && q.lane === o.lane && q.s > o.s) gap = Math.min(gap, q.s - q.len / 2 - fr - 1);
  if (!L.go() && fr < L.line + .5) gap = Math.min(gap, Math.max(0, L.line - fr));
  if (o.stop !== null) gap = Math.min(gap, Math.max(0, o.stop - o.s));
  if (!ride) for (const q of [P, ...C.extra()]) { const s = Math.sin(o.r), c = Math.cos(o.r), dx = q.x - o.x, dz = q.z - o.z, f = dx * s + dz * c, l = Math.abs(dx * c - dz * s); if (l < o.w / 2 + .55 && f > 0 && f < o.len / 2 + 11) { gap = Math.min(gap, Math.max(0, f - o.len / 2 - 1.3)); if (q === P && P.y < -.05 && (o.horn -= dt) <= 0 && f < o.len / 2 + 8) { o.horn = 3.5; C.S.horn(); road(); } } }
  const want = gap > 90 ? o.vmax : Math.min(o.vmax, Math.sqrt(2 * 3.4 * gap)); o.v += cl(want - o.v, -14 * dt, 3 * dt); if (gap < .03) o.v = 0; o.s += Math.min(o.v * dt, Math.max(0, gap)); place(o);
  if (o.s > L.end) { if (o === bus || o === dad) { o.on = false; o.v = 0; place(o); return; } if (!V.some(q => q !== o && q.on && q.lane === o.lane && q.s < 11)) { o.s = 0; o.v = o.vmax; } }
}
function road() { if (warnT > 0) return; warnT = 5; C.msg(T('Dikkat, araba! Kaldırımdan yürü.'), 2.4); }

/* ---------- kurulum ---------- */
function init(c) {
  C = c; dyn = new THREE.Group(); dyn.visible = false; C.scene.add(dyn); const L = SK.data.looks, seatd = (look, x, y, z, k, host) => { const m = SK.char({ ...look, pack: 0, size: k }); m.position.set(x, y - .84 * k, z); m.userData.anim(0, 0, 'sit'); m.children.forEach(q => { if (q.material === SK._sm) q.visible = false; }); host.add(m); return m; };
  const B = m => { const g = new THREE.Group(); g.add(m); return g; }, st = SK.data.pupils;
  const colors = ['#c1272d', '#e8eaec', '#2f5f9a', '#3d6b4a', '#d9a32b']; [['w', 40, 0], ['w', 128, 1], ['e', 30, 2], ['e', 150, 3], ['z', 6, 4]].forEach(([l, s, i]) => veh(B(HM.car(colors[i])), l, s, 7.5 + i * .5, 4.2, 1.8));
  bus = veh(HM.minibus(), 'w', 0, 10, 6.5, 2.1); dad = veh(B(HM.car('#3f6f8f', true)), 'd', 0, 11, 4.2, 1.8);
  sofor = seatd(L.sofor, .48, .98, 1.85, .9, bus.m); sofor.rotation.y = 0; [[-.5, .65 - 1.1 * 2, 0], [.5, .65, 1], [.5, -1.55, 2], [.34, -2.55, 3]].forEach(([x, z, i]) => riders.push(seatd(st[i], x, .95, z, .85, bus.m))); ece = seatd(L.ece, .5, .95, -.45, .85, bus.m); dadIn = seatd(L.baba, .38, .58, .12, .82, dad.m);
  const put = (look, x, z, r, y = 0) => { const m = SK.char(look); m.position.set(x, y, z); m.rotation.y = r; dyn.add(m); return m; };
  mom = put(L.anne, 94.6, 26.4, Math.PI / 2); dadC = put(L.baba, 98.7, 28.4, -.6); waiters = [put(st[1], 73.2, 32.55, .2), put(st[3], 75.3, 32.5, -.3)];
  [[112, -1, 1.35, 31.5, 0], [98, -1, 1.2, 31.6, 2], [66, -1, 1.5, 31.4, 4], [36, -1, 1.3, 31.7, 5], [20, 1, 1.25, 42.1, 6], [90, -1, 1.15, 42, 7]].forEach(([x, d, v, z, i]) => { const m = put(st[i], x, z, d * Math.PI / 2); walkers.push({ m, x, d, v, z, x0: x }); });
  const { B: Bx, S: Sp } = SK.prim, k = HM.kutu; bagM = new THREE.Mesh(SK.merge([k(-.17, 0, -.09, .17, .42, .09, '#2f63a8'), k(-.13, .04, .09, .13, .22, .15, '#244f86'), k(-.17, .3, -.1, .17, .34, .1, '#f6b420'), k(-.12, .02, -.13, -.07, .4, -.09, '#1d3a63'), k(.07, .02, -.13, .12, .4, -.09, '#1d3a63')]), SK.charMat); bagM.position.set(YER.bag[0] - .12, .8, YER.bag[2] - .25); bagM.rotation.y = 1.3; dyn.add(bagM);
  foodM = new THREE.Mesh(SK.merge([[SK.prim.T(.075, .024), '#c98a3a', SK.mtx(0, .03, 0, 1.57)], [SK.prim.Y(.12, .1, .012), '#fff', SK.mtx(0, .005, 0)], [SK.prim.Y(.032, .024, .08), '#b5451c', SK.mtx(.2, .045, .08)], [SK.prim.Y(.05, .05, .008), '#fff', SK.mtx(.2, .004, .08)]]), SK.charMat); foodM.position.set(YER.masa[0] - .35, .765, YER.masa[1]); dyn.add(foodM);
  doorM = new THREE.Group(); doorM.add(new THREE.Mesh(SK.merge([k(0, 0, -.03, 1.08, 2.18, .03, '#7a4a30'), k(.14, 1.2, -.045, .94, 1.95, .045, '#8c5a3c'), k(.14, .2, -.045, .94, .95, .045, '#8c5a3c'), [Sp(.045), '#e8c23c', SK.mtx(.98, 1.05, -.08)], [Sp(.045), '#e8c23c', SK.mtx(.98, 1.05, .08)]]), SK.charMat)); doorM.position.set(EV.kapi - .54, 0, EV.z1 + .06); dyn.add(doorM); doorC = { x0: EV.kapi - .56, y0: 0, z0: EV.z1, x1: EV.kapi + .56, y1: 2.2, z1: EV.z1 + .14 };
  cat = HM.kedi('#d98a3c'); cat.position.set(81.7, 0, 31.1); cat.rotation.y = .5; dyn.add(cat);
  const lamp = (x, y, z, a, b) => { const g = new THREE.SphereGeometry(.085, 12, 8), r = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ff3b2a' })), y2 = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#3ce07a' })); r.position.set(x, y + .17, z); y2.position.set(x, y - .17, z); dyn.add(r, y2); lamps.push([r.material, y2.material, a]); };
  lamp(55.5, 2.65, 32.6, 'w'); lamp(55.68, 2.65, 32.75, 'w'); lamp(48.5, 2.65, 40.4, 'w'); lamp(48.32, 2.65, 40.25, 'w'); lamp(48.68, 2.65, 32.75, 'y'); lamp(48.32, 2.65, 32.75, 'y'); lamp(55.32, 2.65, 30.2, 'y'); lamp(55.68, 2.65, 30.2, 'y');
}
function start(veli) {
  on = true; done = false; t = outT = door = 0; bagOn = fed = out = false; ride = null; how = ''; warnT = 0; light = 0; pets = 0; say = null; birdT = 2; C.P.ride = null;
  kizgin = veli === 1; SK.morning(true, [...V.map(v => v.c), doorC]); dyn.visible = true; doorC.y1 = 2.2; doorM.rotation.y = 0; bagM.visible = foodM.visible = dadC.visible = true; dadIn.visible = false; for (const w of waiters) w.visible = true; ece.visible = true; riders[0].visible = riders[1].visible = false;
  [40, 128, 30, 150, 6].forEach((s, i) => { V[i].s = s; V[i].v = V[i].vmax; V[i].on = true; }); Object.assign(bus, { on: false, s: 0, v: 9, stop: 56, wait: 26, honk: false, late: false }); Object.assign(dad, { on: true, lane: 'd', s: 0, v: 0, stop: 0, leave: false }); V.forEach(place); walkers.forEach((w, i) => { w.x = w.x0; w.m.visible = i < C.crowd(); });
  Object.assign(C.P, { x: 86.6, y: 0, z: 22.9, yaw: 2.2, pitch: 0, vx: 0, vz: 0, hidden: null, seat: false, cr: 0, h: 0, vh: 0, air: false, jq: 0, stam: 1, tired: false });
}
// okuldan kaçınca: aynı sokak, evdekiler ve servis olmadan
function open() {
  const P = { ...C.P }; start('serbest'); Object.assign(C.P, P); on = false; serbest = true; out = done = true; SK.morning(true, [...V.map(v => v.c), doorC], true);
  dadC.visible = dadIn.visible = false; for (const w of waiters) w.visible = false; bus.s = 1; Object.assign(dad, { on: false, leave: true }); place(dad); place(bus);
}
// akşam: evin içi, sokak boş; davranışı aksam.js verir
function aksam(k) { start(0); gece = k; bagOn = true; dadIn.visible = false; for (const o of V) { o.on = false; place(o); } for (const w of [...waiters, ...walkers.map(q => q.m)]) w.visible = false; return { mom, dadC, foodM, soyle: talk }; }
function stop() { if (gece) { gece = null; SK.aksam.bitir(); } if (!on && !serbest) return; on = serbest = false; ride = null; C.P.ride = null; document.body.classList.remove('yolcu'); dyn.visible = false; SK.morning(false); for (const i of ['mark2', 'mark3']) document.getElementById(i).style.opacity = 0; }

/* ---------- yapılabilecekler ---------- */
const near = (x, z, r) => Math.hypot(C.P.x - x, C.P.z - z) < r;
const busDoor = () => [bus.x - 1.8, bus.z - 1.1], busHere = () => bus.on && bus.stop === 56 && bus.v === 0 && bus.s > 55;
function target(test) { // test(x, y, z, yarıçap, üret)
  if (gece) return gece.target(test); if (ride) return ride.end ? { k: 'inis', t: .15, lab: 'İn', txt: T('İn'), fn: getOff } : null;
  if (!bagOn) test(bagM.position.x, 1, bagM.position.z, 2.3, () => ({ k: 'canta', t: .3, lab: 'Al', txt: T('Çantanı al'), fn: () => { bagOn = true; bagM.visible = false; C.S.grab(); C.msg(T('Çantan sırtında. Kahvaltı masada, kapı salonda.')); } }));
  if (!fed) test(foodM.position.x, .8, foodM.position.z, 2.2, () => ({ k: 'kahvalti', t: 1.1, lab: 'Ye', txt: T('Kahvaltı yap'), fn: () => { fed = true; foodM.visible = false; C.S.crunch(); C.msg(T('Karnın doydu. Bugün daha uzun koşabilirsin.')); } }));
  if (!door) test(EV.kapi, 1.15, EV.z1, 2.3, () => ({ k: 'kapi', t: .25, lab: 'Aç', txt: T('Kapıyı aç'), fn: () => { if (!bagOn) { C.S.no(); talk(mom, 'Çantanı unuttun! Odanda, masanın üstünde.', 4); return; } door = .01; C.S.door(); talk(mom, pick(['İyi dersler canım! Yola dikkat et.', 'Güle güle, montunu ilikle!']), 3.5); } }));
  if (dad.stop === 0 && !dad.leave) test(dad.x, 1.1, dad.z + .8, 3.6, () => ({ k: 'araba', t: .3, lab: 'Bin', txt: T('Babanın arabasına bin'), fn: () => board('araba') }));
  if (busHere() && near(...busDoor(), 2.7)) return { k: 'servis', t: .25, lab: 'Bin', txt: T('Servise bin'), fn: () => board('servis') };
  if (near(cat.position.x, cat.position.z, 2)) test(cat.position.x, .3, cat.position.z, 2.4, () => ({ k: 'kedi', t: .5, lab: 'Sev', txt: T('Kediyi sev'), fn: () => { pets++; C.S.purr(); C.msg(T('Mırrr...'), 1.4); } }));
  return null;
}
function talk(m, text, s = 3.4) { say = { m, text: T(text), t: s }; }
function board(k) {
  if (!bagOn) { C.S.no(); return C.msg(T('Çantan evde kaldı!')); } how = k; C.S.door();
  C.fade(() => { const o = k === 'servis' ? bus : dad; ride = { o, seat: k === 'servis' ? [-.52, 1.7, -.42] : [-.38, 1.2, .02], k, t: 0, end: false, r: o.r }; C.P.ride = new V3(); document.body.classList.add('yolcu'); C.msg('', 0); C.P.yaw = o.r + Math.PI; C.P.pitch = -.03; seat(0);
    if (k === 'servis') { bus.stop = 130 - YER.son.servis; waiters.forEach(w => w.visible = false); riders[0].visible = riders[1].visible = true; talk(ece, pick(['Günaydın! Yanım boş, otur.', 'Ödevi yaptın mı? Ben unuttum!', 'Bugün kantinde ne var acaba?']), 5); }
    else { dadC.visible = false; dadIn.visible = true; dad.stop = 9.46; bus.wait = Math.min(bus.wait, 1); talk(dadIn, 'Kemerini tak, gidiyoruz.', 4); } C.S.motor(1); });
}
function getOff() { const o = ride.o; C.S.door(); C.fade(() => { ride = null; C.P.ride = null; document.body.classList.remove('yolcu'); Object.assign(C.P, { x: 3.4, y: 0, z: 31.9, yaw: 1.1, pitch: 0, vx: 0, vz: 0, step: 0 }); o.stop = null; if (o === bus) { riders[0].visible = riders[1].visible = ece.visible = false } say = null; C.msg(T('Okula geldin. Kapıdan gir!')); }); }
function seat(dr) { const o = ride.o, [a, b, c] = ride.seat, s = Math.sin(o.r), k = Math.cos(o.r); C.P.ride.set(o.x + a * k + c * s, o.m.position.y + b, o.z - a * s + c * k); C.P.x = C.P.ride.x; C.P.z = C.P.ride.z; C.P.yaw += dr; }

/* ---------- akış ---------- */
function tick(dt) { // true dönerse okula varıldı
  if (gece) { gece.tick(dt); if (say && (say.t -= dt) <= 0) say = null; return false; } const P = C.P; t += dt; light = (light + dt) % 22; warnT -= dt;
  for (const [r, y, k] of lamps) { const g = k === 'w' ? light < 12 : yaya(); r.color.set(g ? '#3a1512' : '#ff3b2a'); y.color.set(g ? '#3ce07a' : '#12331f'); }
  if (door && door < 1) { door = Math.min(1, door + dt * 2.2); doorM.rotation.y = door * 1.75; doorC.y1 = -1; }
  const was = out; out = out || P.z > 30.4; if (out && !was) C.msg(T('Servis durağa geliyor. Babanla da gidebilirsin, yürüyebilirsin de.'), 5); if (out) outT += dt;
  // servis
  if (!bus.on && bus.s === 0 && !ride && (outT > 2 || t > 75) && !V.some(q => q !== bus && q.on && q.lane === 'w' && q.s < 13)) { bus.on = true; bus.v = 9; }
  if (busHere()) { if ((bus.wait -= dt) < 8 && !bus.honk) { bus.honk = true; C.S.horn(); if (!ride) C.msg(T('Servis kalkıyor!')); } if (bus.wait < 0) { bus.stop = null; waiters.forEach(w => w.visible = false); riders[0].visible = riders[1].visible = true; } else if (!bus.said && near(...busDoor(), 9)) { bus.said = true; } }
  // baba
  if (!ride && !dad.leave && dad.stop === 0 && t > 150) { dad.leave = true; dad.stop = 9.46; dadC.visible = false; dadIn.visible = true; }
  if (dad.on && dad.lane === 'd') { const busy = V.some(q => q !== dad && q.on && q.lane === 'w' && q.s > 14 && q.s < 41); if (dad.stop === 9.46 && dad.s < 3 && busy) dad.v = 0; else if (dad.stop) { const v0 = 3.2; dad.v += (v0 - dad.v) * Math.min(1, dt * 2); dad.s += dad.v * dt; place(dad); } if (dad.s >= 9.46) { dad.lane = 'w'; dad.s = 32.5 + dad.s - 9.46; dad.stop = ride && ride.k === 'araba' ? 130 - YER.son.araba : null; place(dad); } }
  for (const o of V) if (o.on && o.lane !== 'd') move(o, dt);
  if (ride) { const o = ride.o; let d = o.r - ride.r; if (Math.abs(d) > 3) d = 0; ride.r = o.r; seat(d); ride.t += dt;
    if (ride.k === 'araba' && !ride.b && ride.t > 5) { ride.b = 1; talk(dadIn, kizgin ? 'Bir daha okula çağrılmak istemiyorum, tamam mı?' : pick(['Dersleri iyi dinle, olur mu?', 'Kantinde abur cubur yeme!', 'Akşama köfte var.']), 4); }
    if (ride.k === 'servis' && !ride.b && ride.t > 7) { ride.b = 1; talk(ece, pick(['Rıza Usta bugün neşeliymiş.', 'Camdan bak, kedi yine orada!', 'İlk ders kesin sözlü var.']), 4); }
    if (!ride.end && o.lane === 'w' && o.s > o.stop - .1 && o.stop > 100 && o.v < .1) { ride.end = true; ride.w = 0; talk(ride.k === 'araba' ? dadIn : sofor, ride.k === 'araba' ? 'Geldik. İyi dersler!' : 'Okula geldik çocuklar!', 3); } if (ride.end && (ride.w += dt) > 3) { ride.end = false; getOff(); return false; } }
  // yayalar
  walkers.forEach((w, i) => { const wait = (w.d < 0 ? w.x > 55.4 && w.x - w.v * dt * 2 < 55.6 : w.x < 48.6 && w.x + w.v * dt * 2 > 48.4) && !yaya(); const dx = P.x - w.x, dz = P.z - w.m.position.z, d = Math.hypot(dx, dz), v = wait || !ride && d < 1.3 && dx * w.d > 0 && Math.abs(dz) < .7 ? 0 : w.v; if (!ride && w.m.visible && d < .55 && d > .01) { P.x += dx / d * (.55 - d); P.z += dz / d * (.55 - d); } w.x += w.d * v * dt; if (w.x < 1 && w.z < 33) w.x = 113; if (w.x < -30) w.x = 113; if (w.x > 114) w.x = -20; const b = w.z < 33 ? cl(1.6 - Math.abs(w.x - YER.durak) / 3.2, 0, 1) : 0; w.m.position.set(w.x, w.x > YAN.x0 && w.x < YAN.x1 ? -.12 : 0, w.z + b * 1.05); w.m.userData.anim(dt, v); });
  for (const w of waiters) if (w.visible) w.userData.anim(dt, 0, 'look'); if (P.x > 70) { const d = near(mom.position.x, mom.position.z, 3.2); mom.rotation.y += ((d ? Math.atan2(P.x - mom.position.x, P.z - mom.position.z) : Math.PI / 2) - mom.rotation.y) * Math.min(1, dt * 5); mom.userData.anim(dt, 0, d ? '' : 'work'); dadC.userData.anim(dt, 0, 'look'); if (d && !mom.said) { mom.said = true; if (!say) talk(mom, kizgin ? 'Okuldan aradılar, çok utandım. Bugün uslu dur!' : pick(['Günaydın! Kahvaltın masada.', 'Günaydın uykucu! Çayın soğuyor.', 'Simit taze, hadi otur.']), 4); } } if (t < .1) mom.said = dadC.said = false;
  if (out && !ride && dadC.visible && !dadC.said && near(dadC.position.x, dadC.position.z, 9)) { dadC.said = true; talk(dadC, 'Bırakayım mı seni okula?', 4); }
  if (!ride) for (const m of [mom, dadC, ...waiters]) if (m.visible) { const dx = P.x - m.position.x, dz = P.z - m.position.z, d = Math.hypot(dx, dz); if (d < .55 && d > .01) { P.x += dx / d * (.55 - d); P.z += dz / d * (.55 - d); } } // içinden geçilmez
  cat.rotation.y = .5 + Math.sin(t * .5) * .3; if (say && (say.t -= dt) <= 0) say = null;
  // karşıdan karşıya ve sesler
  if (!ride && P.x > YAN.x0 && P.x < YAN.x1 && P.z > 30 && P.z < 33 && !yaya() && warnT <= 0) { warnT = 6; C.msg(T('Yayaya kırmızı! Yeşili bekle.')); }
  if ((motorT -= dt) <= 0) { motorT = .16; if (ride) C.S.motor(.25 + ride.o.v * .05, ride.o.v); else { let m = 0, q = 0; for (const o of V) if (o.on && (o.v > .2 || o === bus)) { const k = 1 / (1 + ((o.x - P.x) ** 2 + (o.z - P.z) ** 2) / 40); if (k > m) { m = k; q = o.v; } } if (m > .06) C.S.motor(m * (out ? .6 : .2), q); } }
  if (out && !ride && (birdT -= dt) <= 0) { birdT = 2.5 + Math.random() * 5; C.S.bird(); }
  SK.sky.position.set(C.cam.position.x, 0, 0); SK.sky.updateMatrix();
  if (!ride && Math.abs(P.x) < 2.2 && P.z < 30.7 && P.z > 29 && !done) { done = true; return true; } return false;
}
const minutes = () => 460 + t / 4; // 07.40'ta başlar, 1 dakika = 4 saniye
function hud(proj, $) {
  const M = (id, x, y, z, s, c) => { const e = $(id); e.lastElementChild.textContent = s; proj(e, x, y, z, c); }; if (gece) { gece.hud(M, $); return soz($); }
  const m = minutes(), late = m >= 500, saat = `${String(m / 60 | 0).padStart(2, '0')}.${String(m % 60 | 0).padStart(2, '0')}`; $('clock').textContent = saat; $('clock').className = m > 494 ? 'low' : ''; $('qbar').style.width = cl((m - 460) / 40 * 100, 0, 100) + '%';
  $('qtxt').textContent = ride ? T(ride.k === 'servis' ? 'Servistesin. Camdan bakabilirsin.' : 'Babanın arabasındasın.') : !bagOn ? T('Odandan çantanı al') : !out ? T('Kapıdan çık') : late ? T('Geç kaldın, acele et!') : T('Okula git: ders 08.20\'de');
  $('quest').textContent = !out && !fed ? T('İstersen kahvaltı yap') : out && !ride ? T(busHere() ? 'Servis durakta bekliyor' : bus.on && bus.stop === 56 ? 'Servis yolda' : bus.on || bus.s ? 'Servis gitti' : 'Servis birazdan gelir') : ''; $('quest').className = '';
  const P = C.P, off = id => $(id).style.opacity = 0;
  if (ride) { off('mark'); off('mark2'); off('mark3'); } else {
    if (!bagOn) M('mark', bagM.position.x, 1.45, bagM.position.z, T('Çantan'), true); else if (!out) M('mark', EV.kapi, 1.5, EV.z1, T('Kapı'), true); else M('mark', Math.max(0, P.x - 14), 1.6, 31.4 - (P.x < 14 ? 1 : 0), `${T('Okul')} ${Math.round(Math.hypot(P.x, P.z - 30))} m`, true);
    if (out && (bus.stop === 56) && P.x > 60) M('mark2', bus.on && bus.s > 45 ? bus.x : YER.durak, 3.2, 32.6, `${T('Servis')} ${Math.round(Math.hypot(P.x - YER.durak, P.z - 32))} m`); else off('mark2');
    if (out && dadC.visible && P.x > 60) M('mark3', dad.x, 1.9, dad.z, T('Babanın arabası')); else off('mark3');
  }
  soz($);
}
function soz($) {
  const e = $('say'); if (say) { const n = { anne: mom, baba: dadC, sofor, ece }; let who = say.m === dadIn ? 'baba' : 'ece'; for (const k in n) if (n[k] === say.m) who = k; e.textContent = `${T(SK.data.names[who])}: ${say.text}`; e.style.transform = `translate(${innerWidth / 2}px,${innerHeight * (innerWidth < innerHeight ? .56 : .74)}px) translate(-50%,-50%)`; e.style.opacity = 1; } else e.style.opacity = 0;
}
SK.sabah = { init, start, aksam, open, trafik: dt => { tick(dt); }, stop, tick, target, hud, bounds: [-13, 118, 14, 43.6], get on() { return on; }, get fed() { return fed; }, get late() { return Math.max(0, t - 160); }, get how() { return how || 'yaya'; },
  get test() { return { t, bagOn, fed, out, door, ride, light, bus, dad, V, yaya: yaya(), busHere: busHere(), cat, walkers, pets, say }; }, zaman(v) { t = v; } };
}
