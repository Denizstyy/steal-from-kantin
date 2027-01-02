// Oyun: kontrol, hırsızlık, görevliler, günler, arayüz.
{
const $ = i => document.getElementById(i), A = SK.audio, S = A.sfx, V3 = THREE.Vector3;
const C = SK.cfg, D = SK.data, T = SK.T, Q = SK.quests, O = SK.school, X = SK.scare, M = SK.sabah, VL = SK.veli, FR = SK.firar, TK = SK.takim, RL = SK.rol, { later, on: ev } = SK.sys, DAYLEN = C.day.len;
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const angd = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

/* ---------- kayıt ---------- */
let save = SK.store.load();
const store = () => { if (!SK.store.write(save)) msg(T('Kayıt yazılamadı. İlerlemen bu oturumda kalır.'), 4); };
const gun = () => TK.on ? TK.gun : save.day, SINIR = () => C.day.strikes + (TK.on ? TK.kisi - 1 : 0); // arkadaşlarla oynarken kurucunun günü geçerlidir
const CAP = C.bag, quota = d => Math.round((d < 5 ? C.day.quota[d] : Math.min(C.day.extraMax, C.day.extraBase + (d - 4) * C.day.extraStep)) * (TK.on ? TK.kat : 1) / 10) * 10;
const dayName = d => d < 5 ? T(D.days[d]) : T('Ek mesai {0}', d - 4), val = id => Q.value(id, gun());

/* ---------- sahne ---------- */
let R; try { R = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: SK.set.quality !== 'low', powerPreference: 'high-performance' }); } catch (e) { SK.booted = false; SK.sys.note('webgl', e.message); SK.sys.fatal(T('3B grafik açılamadı'), T('Bu cihaz veya tarayıcı WebGL 2 desteklemiyor. Android System WebView ve Chrome\'u güncelleyip yeniden dene.')); throw e; }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(72, 1, .05, 170); scene.background = new THREE.Color('#bfe0ee');
cam.rotation.order = 'YXZ'; scene.add(cam, new THREE.HemisphereLight('#fff6e6', '#a99a86', 2.3)); { const d = new THREE.DirectionalLight('#fff', 1.3); d.position.set(.4, 1, .6); scene.add(d); }
const coarse = matchMedia('(pointer:coarse)').matches; let pr = 1, level = 'high', fxOn = true, maxStud = 18;
const fogF = new THREE.Fog('#dfe8ea', 34, 150);
// Kalite: elle seçilen profil ya da otomatik (telefonda orta, bilgisayarda yüksek başlar; kasarsa düşer).
function quality(auto) {
  level = auto || (SK.set.quality === 'auto' ? (coarse ? 'med' : 'high') : SK.set.quality); const q = C.quality[level];
  pr = Math.min(devicePixelRatio || 1, q.pr); fxOn = q.fx; maxStud = q.stud; scene.fog = q.fog ? fogF : null; if (SK.fxObj) for (const o of SK.fxObj) o.visible = fxOn; studs.forEach((s, i) => s.off = i >= maxStud); nf = slow = 0; size();
}
let EN = innerWidth, BOY = innerHeight; // her karede innerWidth okumak yerleşimi yeniden hesaplatır
function size() { const w = EN = innerWidth, h = BOY = innerHeight; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 84 : 70; cam.updateProjectionMatrix(); }
ev(window, 'resize', size);

/* ---------- durum ---------- */
const P = { x: 0, y: 0, z: 7.6, yaw: 0, pitch: 0, vx: 0, vz: 0, cr: 0, stam: 1, tired: false, h: 0, vh: 0, air: false, jq: 0, hidden: null, step: 0, bob: 0, reach: 0 };
// Oyuncu avatarı: düşük maliyetli, mevcut karakter sistemiyle uyumlu.
let thirdPerson = true, camOran = 1;
const OGRENCI = { shirt: '#2f7a63', pants: '#343a40', skin: '#d89a6e', hair: '#211b18', pack: '#2f63a8', shoe: '#25282d', size: 1 };
let avatar = SK.char(OGRENCI);
scene.add(avatar);
function giysi(look) { if (SK.phone3d) SK.phone3d.coz(); scene.remove(avatar); avatar.traverse(o => { if (o.geometry && o.geometry !== SK._sg) o.geometry.dispose(); }); avatar = SK.char(look); scene.add(avatar); } // role göre görünüş
let st = 'load', bag = [], earned = 0, time = 0, strikes = 0, held = 0, target = null, guards = [], studs = [], spots = [], restock = 0, chaseN = 0, bankedAll = 0, belled = false, t0 = 0, warned = false, questPay = 0, view = D.view.bahce, nf = 0, slow = 0;
let per = O.at(0), les = null, absent = 0, right = 0, askedAll = 0, card = 0, inDepo = 0, ghost = null, ghostT = 0, qLock = 0, fed = false, dinc = false, wary = 0, veliWhy = '';
const key = {}, inp = { mx: 0, mz: 0, act: false, run: false, cro: false };
const icons = {}; let W = P; // W: görevlinin o an baktığı oyuncu; tek kişilikte hep P
const L = 8; // lise zemini

/* ---------- eşyalar ---------- */
const itemsG = new THREE.Group(), itemsF = [0, 1, 2].map(() => { const g = new THREE.Group(); itemsG.add(g); return g; }); // kat kat
function spot(x, y, z, pool, ry = 0) { spots.push({ x, y: L + y, z, pool, ry, f: 2, zone: '', item: null, m: null }); }
function makeSpots() {
  [-4.9, -4.1, -3.3, -2.5, -1.6].forEach((x, i) => spot(x, 1.06, 7.36, [['simit', 'pogaca'], ['pogaca', 'tost'], ['tost'], ['tost', 'hamburger'], ['simit', 'hamburger']][i]));
  [-.3, .5, 1.3, 2.1, 2.9].forEach((x, i) => spot(x, 1.06, 7.42, i % 2 ? ['cikolata'] : ['sakiz', 'cikolata']));
  for (const x of [-9.4, -8.9, -8.05, -7.5]) for (const y of [1, 1.6]) spot(x, y, 7.17, y > 1.2 ? ['ayran', 'su', 'meyve'] : ['kola', 'ayran', 'meyve']);
  for (const s of [-1, 1]) for (const z of [4, 4.8, 5.6]) for (const y of [.8, 1.4]) spot(s * 9.66, y, z, y > 1 ? ['cips'] : ['cips', 'cikolata'], -s * Math.PI / 2);
  [-4.4, -3.4, -2.4, -1.4].forEach((x, i) => { spot(x, .96, 10.12, i % 2 ? ['doner'] : ['hamburger'], Math.PI); spot(x, 1.54, 10.18, ['cips', 'cikolata', 'meyve'], Math.PI); });
  spot(1.9, .96, 10.12, ['biftek']); spot(3.2, .96, 10.12, ['biftek', 'hamburger']);
  spot(-4.2, .77, 4.75, ['ayran', 'simit']); spot(3.7, .77, 4.8, ['tost', 'kola']);
  spot(5.7, 1.43, 7.5, ['kasa']); spot(-6.05, 1.1, 10.08, ['altin'], Math.PI);
  for (const p of SK.props) spots.push({ ...p, item: null, m: null }); // diğer odalar ve sıralar
}
function put(s, id) { TK.esya(s.n, id); if (s.m) itemsF[s.f].remove(s.m); s.item = id; s.m = null; if (id) { s.m = SK.itemMesh(id); s.m.position.set(s.x, s.y, s.z); s.m.rotation.y = s.ry; s.m.scale.setScalar(id === 'altin' ? 1.4 : 1.25); itemsF[s.f].add(s.m); } }
const total = () => spots.reduce((a, s) => a + (s.item && !s.zone ? val(s.item) : 0), 0); // yalnızca kantin
const classStock = all => { if (TK.misafir) return; for (const s of spots) if (s.zone && (all || s.zone === 'sinif' && !s.item)) put(s, Math.random() < .85 ? pick(s.pool) : null); };
function stockAll() { if (TK.misafir) return; // rastgele ama adil: gün hedefi her zaman yetecek kadar ürünle başlar
  classStock(true);
  for (let k = 0; k < 12; k++) { for (const s of spots) { if (s.zone) continue; const id = s.pool[0]; put(s, id === 'altin' ? (gun() >= 4 ? id : null) : id === 'kasa' ? id : Math.random() < C.shop.stock ? pick(s.pool) : null); } if (total() >= quota(gun()) * C.shop.minStockRatio) break; }
  const q = Q.now; if (q && q.item) { let n = spots.filter(s => s.item === q.item).length; for (const s of spots) if (n < q.n && s.item !== q.item && s.pool.includes(q.item)) { put(s, q.item); n++; } }
}

/* ---------- görevliler ---------- */
const STAT = [
  { x: .3, z: 8.6, r: Math.PI, t: [5, 8], m: 'look' }, { x: 2.6, z: 9.3, r: 0, t: [6, 9], m: 'work' }, { x: -3, z: 9.3, r: 0, t: [5, 8], m: 'work' },
  { x: -4, z: 8.6, r: Math.PI, t: [4, 7], m: 'look' }, { x: 5, z: 9.3, r: 0, t: [5, 7], m: 'work' }, { x: 1.7, z: 6.2, r: Math.PI, t: [4, 6], m: 'work' }];
const SAY = D.say, LOOK = D.looks;
function guard(kind, look, pts, o) {
  const m = SK.char(LOOK[look]); scene.add(m);
  const g = { kind, m, pts, i: 0, x: pts[0].x, y: pts[0].y ?? L, z: pts[0].z, r: 0, sus: 0, st: 'patrol', wait: 0, seen: 9, range: 11, half: .85, walk: 1.7, chase: 4.5, ...o, sayT: 0 };
  const G = new THREE.BufferGeometry(), n = 22; G.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 2) * 3), 3)); const id = [], ca = [1, 1, 1, 1]; for (let i = 0; i <= n; i++) ca.push(1, 1, 1, .12); G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ca), 4)); for (let i = 0; i < n; i++) id.push(0, i + 2, i + 1); G.setIndex(id);
  g.cone = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: '#ffd34a', vertexColors: true, transparent: true, opacity: .2, depthWrite: false, side: 2 })); g.cone.frustumCulled = false; scene.add(g.cone); g.n = n;
  g.tag = 0; guards.push(g); return g;
}
function makeGuards() {
  for (const g of guards) { scene.remove(g.m, g.cone); g.cone.geometry.dispose(); g.cone.material.dispose(); g.m.traverse(o => { if (o.geometry && o.geometry !== SK._sg) o.geometry.dispose(); }); } guards = [];
  const d = gun(), sp = 1 + Math.min(.16, Math.max(0, d - 1) * .035), pt = (x, z, f = 2) => ({ x, z, y: f * 4 });
  guard('k', 'k', STAT.map(s => ({ ...s, y: L })), { chase: 4.4 * sp, range: 10 });
  guard('t', 't', d < 1 ? [pt(20, 0), pt(7.4, .6), pt(-7.4, .6), pt(-20, 0), pt(0, -.6)] : [pt(20, 0), pt(7.4, 0), pt(6, 3.5), pt(-6, 3.5), pt(-7.4, 0), pt(-20, 0), pt(-16.3, -1), pt(0, -.6)], { chase: 4.7 * sp });
  if (d >= 1) guard('t', 't2', [pt(-20, 0, 1), pt(0, .5, 1), pt(20, 0, 1), pt(13.7, 5, 1), pt(7.7, -1, 1), pt(-4.3, -4, 1)], { chase: 4.7 * sp });
  if (d >= 1) for (const g of guards.slice(1)) { if (Math.random() < .5) g.pts.reverse(); g.i = Math.random() * g.pts.length | 0; } // rota her gün farklı başlar
  if (d >= 2) guard('m', 'm', [pt(0, 1, 0), pt(-20, 0, 0), pt(-20, 0, 1), pt(20, 0, 1), pt(20, 0, 2), pt(0, 0, 2), pt(-20, 0, 2), pt(-20, 0, 1), pt(20, 0, 1), pt(20, 0, 0)], { chase: Math.min(5.1, 4.8 * sp), range: 12 });
  const t = guard('d', 'd', per.k === 'd' ? [BOARD] : [pt(-9, -5.4, 0), pt(-7, -9, 0), pt(-9.5, .8, 0), pt(-11, -4.5, 0)], { chase: 4.3 * sp, range: per.k === 'd' ? 12 : 7 }); if (per.k === 'd') { t.at = true; t.ph = 'yaz'; t.pt = 6; t.r = -Math.PI / 2; }
}
const BOARD = { x: -5.15, y: L, z: -5.5 }, SEAT = { x: .48, y: L, z: -6.95 }, inClass = () => W.y > 7 && Math.abs(W.x) < 6 && W.z < -2.6;
const aliyor = w => w === P ? held > 0 && !!target && target.k === 'item' : w.al, tasir = w => w === P ? bag.length : w.n;
// Arkadaşlarla oynarken her oyuncunun 10-B'de ayrı sırası olur.
let SIRA = null; function koltuk() {
  if (!SIRA) { const a = { x: SEAT.x, z: SEAT.z }; SIRA = [a, ...SK.seats.filter(q => q.cls === '10-B' && !(Math.abs(q.x - a.x) < .1 && Math.abs(q.z - a.z) < .7)).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).filter((q, i, l) => !l.slice(0, i).some(o => Math.abs(o.x - q.x) < .1 && Math.abs(o.z - q.z) < .7)).slice(0, 3)]; }
  const n = TK.oda ? TK.ben : 0; SEAT.x = SIRA[n].x; SEAT.z = SIRA[n].z; const dolu = TK.oda ? TK.uyeler.map(u => SIRA[u.slot]) : []; for (const s of studs) s.bos = !!s.seat && dolu.some(d => Math.abs(d.x - s.seat.x) < .1 && Math.abs(d.z - s.seat.z) < .1);
}
// 10-B öğretmeni: ders boyunca sırayla tahtaya yazar (arkası dönük), sınıfa bakar, soru sorar.
const sorulur = () => TK.on ? (les.tur || 0) < C.lesson.questions && (P.seat && st === 'play' || TK.hedefler().some(r => r.seat)) : P.seat && les.asked < les.qs.length;
function updTeacher(g, dt) {
  const v = sees(g); g.sayT -= dt; g.sp = 0; let mode = '';
  if (!g.at) { if (go(g, BOARD, 2.7, dt)) { g.at = true; g.ph = 'yaz'; g.pt = 5; } }
  else {
    g.pt -= dt; if (g.ph === 'yaz') { g.want = -Math.PI / 2; mode = 'work'; if ((g.ch = (g.ch || 0) - dt) < 0) { g.ch = rnd(.9, 1.6); if (g.pt > 1.2 && inClass()) S.chalk(); } if (g.pt <= 0) { g.ph = 'bak'; g.pt = rnd(3, 4.6); } }
    else if (g.ph === 'bak') { g.want = Math.PI / 2 + Math.sin(g.pt * 1.6) * .4; mode = 'look'; if (g.pt <= 0) { if (sorulur() && per.left > C.lesson.answer + 2) { if (P.seat && st === 'play') ask(); if (TK.on) { les.tur = (les.tur || 0) + 1; TK.soru(); g.pt = C.lesson.answer + 1.5; } g.ph = 'soru'; } else { g.ph = 'yaz'; g.pt = rnd(6, 9); } } }
    else { g.want = Math.atan2(W.x - g.x, W.z - g.z); if (TK.on ? g.pt <= 0 : !les.cur && !(qLock > 0)) { g.ph = 'yaz'; g.pt = les.last ? rnd(10, 13) : rnd(5, 7); } }
  }
  let gu = 0; if (v) { if (aliyor(W)) gu = C.lesson.watch; else if (inClass() && !W.seat && ((W === P ? les.came : W.came) || per.from > C.lesson.grace)) gu = C.lesson.away; else if (!inClass() && tasir(W)) gu = .5; gu *= W.cr > .5 && !W.seat ? .65 : 1; }
  if (gu) { g.tp = W; g.sus += gu * v * dt * C.guard.susGain * dayK(); if (g.sus > .35 && g.sayT <= 0) { say(g, T(W.seat || !inClass() ? SAY.d.hm[0] : SAY.d.hm[1])); S.hm(); } } else g.sus = Math.max(0, g.sus - dt * C.guard.susDecay);
  if (g.sus >= 1) return yakala(g);
  if (g.want !== undefined) g.r += angd(g.want, g.r) * Math.min(1, dt * 5); g.m.position.set(g.x, g.y, g.z); g.m.rotation.y = g.r; g.m.userData.anim(dt, g.sp, g.md = mode);
}
const dayK = () => (gun() ? C.guard.dayBase + Math.min(C.guard.dayMax, gun() * C.guard.dayStep) : C.guard.firstDay) * (1 + (absent + wary) * C.lesson.absent) * (FR.sapka ? C.firar.hat : 1);
function go(a, d, sp, dt) { // hedefe yürü; varınca true
  const dx0 = d.x - a.x, dz0 = d.z - a.z; if (Math.abs(d.y - a.y) < .7 && Math.hypot(dx0, dz0) < .3) { a.path = null; a.sp = 0; return true; }
  a.rt = (a.rt || 0) - dt;
  if (!a.path || !a.pd || (a.rt <= 0 && Math.hypot(a.pd.x - d.x, a.pd.z - d.z, a.pd.y - d.y) > .4)) { a.path = SK.path(a.x, a.y, a.z, d.x, d.y, d.z); a.pi = 1; a.pd = { x: d.x, y: d.y, z: d.z }; a.rt = .3 + Math.random() * .1; if (!a.path) { a.sp = 0; return true; } }
  let left = sp * dt;
  while (left > 0) {
    const q = a.path[a.pi]; if (!q) { a.path = null; a.sp = 0; return true; }
    const dx = q.x - a.x, dz = q.z - a.z, l = Math.hypot(dx, dz); if (l < left + .02) { a.x = q.x; a.z = q.z; left -= l + .001; a.pi++; }
    else { a.x += dx / l * left; a.z += dz / l * left; a.want = Math.atan2(dx, dz); left = 0; }
    a.y = SK.groundY(a.x, a.z, a.y);
  }
  a.sp = sp; return false;
}
const eyeH = () => W.seat ? 1.1 : (W.cr > .5 ? .7 : 1.45) + W.h;
function sees(g) {
  if (W.hidden) return 0; const dx = W.x - g.x, dy = W.y - g.y, dz = W.z - g.z, d = Math.hypot(dx, dz); if (Math.abs(dy) > 2.3 || d > g.range) return 0;
  const a = Math.abs(angd(Math.atan2(dx, dz), g.r)); if (a > g.half && !(d < 1.4 && g.st === 'chase')) return 0;
  return SK.losT(g.x, g.y + 1.6, g.z, W.x, W.y + eyeH(), W.z) >= .999 ? 1 - d / g.range * .7 : 0;
}
const behind = () => W.y > 7 && W.z > 7.6 && Math.abs(W.x) < 10;
function guilt(g) {
  let s = tasir(W) && !(g.kind === 'd' && W.y > 7) ? .5 + .05 * tasir(W) : 0; /* zilden sonra çantayla sınıftan çıkmak olağan */ if (aliyor(W)) s += 1.3; if (behind()) s += .8;
  if (W.y < 1 && W.z < -2.6 && W.x < 6 && W.x > -18) s += W.x < -6 ? .7 : .4; // idare odaları ve depo yasak
  if (g.kind !== 'k' && per.k === 'd' && per.from > C.lesson.grace && !inClass()) s += C.lesson.truant; // ders kaçağı
  if (W.seat) s = aliyor(W) ? s : 0;
  if (g.kind !== 'k' && W.running) s += .28; return s * (W.cr > .5 ? .65 : 1);
}
function say(g, t) { g.text = t; g.sayT = 2.4; }
const teaching = g => g.kind === 'd' && per.k === 'd' && g.st === 'patrol';
function noise(x, y, z, r) { if (TK.misafir) return TK.ses(r); for (const g of guards) if (g.st !== 'chase' && Math.abs(g.y - y) < 2 && Math.hypot(g.x - x, g.z - z) < r) { if (teaching(g)) { if (g.at && g.ph === 'yaz' && inClass()) { g.ph = 'bak'; g.pt = 3; } continue; } g.st = 'check'; g.tp = W; g.last = { x, y, z }; g.wait = 2.2; g.path = null; if (g.sayT <= 0) { say(g, T(pick(SAY[g.kind].hm))); S.hm(); } } }
function setChase(g) { if (g.st === 'chase') return; g.st = 'chase'; g.tp = W; g.sus = 1; g.seen = 0; g.path = null; say(g, T(pick(SAY[g.kind].spot))); if (W === P || Math.abs(P.y - g.y) < 2) S.spot(); for (const o of guards) if (o !== g && o.st !== 'chase' && !teaching(o) && Math.abs(o.y - g.y) < 2 && Math.hypot(o.x - g.x, o.z - g.z) < 9) { o.st = 'check'; o.last = { x: W.x, y: W.y, z: W.z }; o.wait = 2; o.tp = W; } }
const yakala = g => { if (W === P) return caught(g); TK.yakala(W, g); sakin(g); };
function sakin(g) { g.st = 'patrol'; g.path = null; g.wait = g.kind === 'd' ? 0 : 3; g.sus = -2; }
// Birden çok oyuncu varsa görevli en şüpheli görünene bakar; kovalarken peşindekini bırakmaz.
const YOK = { x: 0, y: -99, z: 0, h: 0, cr: 0, seat: false, hidden: { s: 1 }, running: false, n: 0, al: false, came: true };
function bak(g, dt) {
  if (TK.kantinciKontrol && g === guards[0]) return; // Rıza Usta kurucunun kontrolünde.
  if (!TK.on) { W = P; return updGuard(g, dt); }
  const l = TK.hedefler(); if (st === 'play' && !FR.out && !TK.kantinciKontrol) l.push(P);
  if (g.st === 'chase') { if (l.includes(g.tp)) W = g.tp; else { g.st = 'patrol'; g.sus = 0; g.path = null; W = l[0] || YOK; } }
  else { let en = -1; W = l[0] || YOK; for (const o of l) { const eski = W; W = o; const v = sees(g), k = v ? v * (.01 + guilt(g)) : 0; if (k > en) en = k; else W = eski; } }
  updGuard(g, dt); W = P;
}
const benim = g => !TK.on || !guards.includes(g) || g.tp === P;
function updGuard(g, dt) {
  if (teaching(g)) return updTeacher(g, dt);
  const v = sees(g), gu = v ? guilt(g) : 0; g.sayT -= dt; g.sp = 0; let mode = '';
  if (g.st !== 'chase') {
    if (gu > 0) { g.tp = W; g.sus += gu * v * dt * C.guard.susGain * dayK(); g.last = { x: W.x, y: W.y, z: W.z }; if (g.sus > .4 && g.st === 'patrol') { g.st = 'check'; g.wait = 1.6; g.path = null; say(g, T(pick(SAY[g.kind].hm))); S.hm(); } } else g.sus = Math.max(0, g.sus - dt * C.guard.susDecay);
    if (g.sus >= 1) setChase(g);
  }
  if (g.st === 'chase') {
    if (v) { g.seen = 0; g.last = { x: W.x, y: W.y, z: W.z }; } else { g.seen += dt; if (g.seen < 1.2 && !W.hidden) g.last = { x: W.x, y: W.y, z: W.z }; }
    if (g.kind === 'k' && W.y < 6 && !W.hidden) { g.st = 'patrol'; g.sus = 0; g.path = null; say(g, T(SAY.k.lost[1])); }
    else {
      const d = Math.hypot(W.x - g.x, W.z - g.z), knows = W.hidden && W.hidden.by === g;
      if (d < (knows ? 1.3 : W.h > .4 ? C.jump.reach : .95) && Math.abs(W.y - g.y) < 1.2 && (!W.hidden || knows)) return yakala(g);
      const arr = go(g, knows ? { x: W.x, y: W.y, z: W.z + W.hidden.s * .8 } : g.last, g.chase, dt);
      if (g.seen > C.guard.lose || (arr && g.seen > 1.2 && !knows)) { g.st = 'check'; g.wait = 3; g.sus = .5; g.path = null; say(g, T(pick(SAY[g.kind].lost))); }
      mode = 'chase';
    }
  } else if (g.st === 'check') {
    const near = Math.hypot(g.last.x - g.x, g.last.z - g.z) < 2.2 && Math.abs(g.last.y - g.y) < 1.5;
    if (gu > 0 || near || go(g, g.last, g.walk * 1.35, dt)) { g.want = Math.atan2(g.last.x - g.x, g.last.z - g.z); if (gu <= 0) g.wait -= dt; mode = 'look'; if (!gu && near) g.want += Math.sin(g.wait * 2.4) * .8; }
    if (g.wait <= 0) { g.st = 'patrol'; g.path = null; }
  } else {
    const p = g.pts[g.i];
    if (g.wait > 0) { g.wait -= dt; mode = p.m || 'look'; if (p.r !== undefined) g.want = p.r; if (g.wait <= 0) { g.i = g.kind === 'k' ? (g.i + 1 + (Math.random() * (g.pts.length - 1) | 0)) % g.pts.length : (g.i + 1) % g.pts.length; } }
    else if (go(g, p, g.kind === 'd' && Math.abs(g.y - p.y) > 1 ? 2.3 : g.walk, dt)) g.wait = p.t ? rnd(...p.t) : rnd(.8, 2.6);
  }
  if (g.want !== undefined) g.r += angd(g.want, g.r) * Math.min(1, dt * (g.st === 'chase' ? 12 : 5));
  g.m.position.set(g.x, g.y, g.z); g.m.rotation.y = g.r; g.m.userData.anim(dt, g.sp, g.md = mode);
}
function cone(g) {
  const vis = Math.abs(g.y - P.y) < 3 && st !== 'title' && !(TK.kantinciKontrol && g === guards[0]); g.cone.visible = vis; if (!vis) return; const a = g.cone.geometry.attributes.position, y = g.y + .035; a.setXYZ(0, g.x, y, g.z);
  for (let i = 0; i <= g.n; i++) { const r = g.r - g.half + i / g.n * g.half * 2, dx = Math.sin(r) * g.range, dz = Math.cos(r) * g.range, t = SK.losT(g.x, g.y + 1.3, g.z, g.x + dx, g.y + 1.3, g.z + dz); a.setXYZ(i + 1, g.x + dx * t, y, g.z + dz * t); }
  a.needsUpdate = true; g.cone.material.color.set(g.st === 'chase' ? '#ff3b2a' : g.st === 'check' ? '#ff9a2a' : '#ffe27a'); g.cone.material.opacity = g.st === 'chase' ? .6 : .42;
}

/* ---------- öğrenciler ---------- */
function makeStuds() { // f kat, home: teneffüste oturduğu yer, seat: dersteki sırası
  const hair = ['#2b211b', '#5a3a22', '#8b5a2b', '#1c1a1f', '#b9843f'], skin = ['#e8b48c', '#d89a6e', '#f0c7a4', '#b97a50'], pack = ['#d8322a', '#f6b420', '#2f63a8', '#3f8a45', '#7a3f8f'], K = [.8, .82, .97];
  const mk = (f, i) => { const girl = i % 2; return SK.char({ shirt: ['#2f7a63', '#e6e0d0', '#7d2230'][f], pants: '#4a5058', skirt: girl && f ? '#4a5058' : 0, hair: pick(hair), skin: pick(skin), style: girl ? 'long' : '', pack: pick(pack), size: K[f], tie: f === 2 ? '#2b3340' : 0 }); };
  const cls = n => SK.seats.filter(q => q.cls === n && (Math.abs(q.x - SEAT.x) > .1 || Math.abs(q.z - SEAT.z) > .1)).map(q => ({ x: q.x, z: q.z, sx: q.x + .66, sz: q.z, r: -Math.PI / 2, h: .45 })), A10 = cls('10-B'), A6 = cls('6-B');
  const ece = A10.findIndex(q => Math.abs(q.x - SEAT.x) < .1 && Math.abs(q.z - SEAT.z) < .7), eceSeat = A10.splice(ece, 1)[0];
  const add = (f, i, o = {}) => { const m = o.m || mk(f, i), s = { m, f, k: o.k || K[f], x: rnd(-17, 17), y: f * 4, z: rnd(-1.4, 1.4), r: 0, wait: rnd(0, 5), v: rnd(1, 1.5), lag: rnd(0, 3), goal: null, sat: null, ...o }; if (s.home) { s.sat = s.home; } scene.add(m); studs.push(s); };
  const stool = [[-4, -1], [-4, 1], [-.2, 1], [3.6, -1]].map(([x, d]) => ({ x: x + d * .85, z: 4.9, sx: x + d * 1.35, sz: 4.9, r: -d * Math.PI / 2, h: .48 })), pull = (l, i) => l.splice(i * 5 % l.length, 1)[0];
  add(2, 1, { m: SK.char(LOOK.ece), k: 1, seat: eceSeat }); for (let i = 0; i < 4; i++) { add(2, i, { home: stool[i], seat: pull(A10, i) }); if (i < 2) add(0, i, { x: rnd(-17, 6), z: rnd(14, 26) }); }
  for (let i = 0; i < 17; i++) { const f = [2, 0, 1, 2, 1, 0][i % 6]; add(f, i, f === 2 ? { seat: pull(A10, i) } : f ? { seat: pull(A6, i) } : { x: rnd(-17, 6), z: rnd(14, 26) }); }
}
function updStud(s, dt) {
  const vis = Math.abs(s.y - (menu() ? view[1] - 1.7 : P.y)) < 3; s.m.visible = vis && !s.off && !s.bos; if (s.off || s.bos) return; const ders = per.k === 'd' && !menu(), at = ders ? s.seat : s.home, shade = s.m.children[s.m.children.length - 1];
  if (s.sat && s.sat !== at) { if ((s.wait = s.wait > 4 ? s.lag : s.wait - dt) > 0) return; s.x = s.sat.sx; s.z = s.sat.sz; s.sat = null; s.goal = null; s.path = null; shade.visible = true; }
  if (s.sat) { s.m.position.set(s.sat.x, s.y + s.sat.h - .84 * s.k + .03, s.sat.z); s.m.rotation.y = s.r = s.sat.r; shade.visible = false; if (vis) s.m.userData.anim(dt, 0, 'sit'); return; }
  s.sp = 0; if (at) { if (go(s, { x: at.sx, y: s.f * 4, z: at.sz }, s.v * 1.5, dt)) { s.sat = at; s.wait = 9; } }
  else if (s.wait > 0) s.wait -= dt; else { if (!s.goal && s.f && Math.random() < .2) s.goal = { x: pick([-16.3, -4.3, 7.7]), y: s.f * 4, z: -3.7 }; // sınıfa uğra
    if (!s.goal) s.goal = s.f === 0 ? ders || Math.random() < .55 ? { x: rnd(-18, 7), y: 0, z: rnd(13.5, 26.5) } : { x: rnd(-10, 10), y: 0, z: rnd(-1.5, 8) } : { x: rnd(-22, 22), y: s.f * 4, z: s.f === 2 && Math.random() < .5 ? rnd(3.2, 6.3) : rnd(-1.6, 1.6) }; if (s.goal.z > 3 && s.f === 2) s.goal.x = clamp(s.goal.x, -8, 8); if (go(s, s.goal, s.v, dt)) { s.goal = null; s.wait = rnd(2, 9); } }
  if (s.want !== undefined) s.r += angd(s.want, s.r) * Math.min(1, dt * 6);
  // oyuncuya yol ver
  let px = 0, pz = 0; const d = Math.hypot(s.x - P.x, s.z - P.z); if (d < .7 && Math.abs(s.y - P.y) < 1) { px = (s.x - P.x) / (d + .01) * (.7 - d); pz = (s.z - P.z) / (d + .01) * (.7 - d); }
  s.m.position.set(s.x + px, s.y, s.z + pz); s.m.rotation.y = s.r; if (vis) s.m.userData.anim(dt, s.sp, 'walk');
}

/* ---------- el ---------- */
const hand = new THREE.Group(); let handItem = null; cam.add(hand);
{ const { K, S: Sp, Y } = SK.prim; hand.add(new THREE.Mesh(SK.merge([[K(.045, .3), '#7d2230', SK.mtx(0, -.02, .2, 1.45)], [Y(.05, .05, .03), '#fff', SK.mtx(0, 0, .03, 1.5)], [Sp(.052), '#e8b48c', SK.mtx(0, .005, -.03, 0, 0, 0, .95, .75, 1.2)], [K(.014, .05), '#e8b48c', SK.mtx(-.04, .025, -.05, 1.3, 0, .5)]]), SK.charMat)); }
function setHand() { if (handItem) hand.remove(handItem); handItem = null; const id = bag[bag.length - 1]; if (id) { handItem = SK.itemMesh(id); handItem.position.set(0, .04, -.07); handItem.rotation.set(.15, .5, 0); handItem.scale.setScalar(.85); hand.add(handItem); } }

/* ---------- arayüz yardımcıları ---------- */
function quizOn(b) { $('quiz').hidden = !b; document.body.classList.toggle('soru', b); if (b) msgT = 0; }
let msgT = 0, curMode = ''; function msg(t, s = 2.4) { $('msg').textContent = t; $('msg').style.opacity = 1; msgT = s; }
function hudBag() { const c = CAP[save.bag], b = $('bag'); b.textContent = ''; for (let i = 0; i < c; i++) { const d = document.createElement('div'); if (bag[i]) { d.className = 'f ' + SK.items[bag[i]].cls; const im = new Image(); im.src = icons[bag[i]]; im.alt = T(SK.items[bag[i]].name); d.append(im); } b.append(d); } setHand(); }
function hudTop() {
  if (RL.on) return RL.hudTop();
  if (M.on) { $('day').textContent = dayName(SK.aksam.on ? SK.aksam.gun : gun()); return; }
  const q = quota(gun()); $('day').textContent = dayName(gun()); $('qbar').style.width = Math.min(100, earned / q * 100) + '%'; $('qtxt').textContent = earned >= q ? T('{0}₺ · Hedef tamam!', earned) : T('Hedef: {0} / {1}₺', earned, q);
  $('quest').textContent = Q.text(); $('quest').className = Q.done ? 'ok' : '';
  $('strikes').innerHTML = Array.from({ length: SINIR() }, (_, i) => `<i class="${i < strikes ? 'x' : ''}">X</i>`).join('');
}
const bagVal = () => bag.reduce((a, k) => a + val(k), 0);

function pop(t, cls = '') { const e = document.createElement('div'); e.className = 'pop ' + cls; e.textContent = t; document.body.append(e); later(() => e.remove(), 1100); }
function quest(name, item) { const p = Q.emit(name, item); if (p) { save.money += p; save.quests++; questPay += p; store(); S.win(); msg(T('Yan görev tamam! +{0}₺', p), 3); } hudTop(); }
/* ---------- ders ve teneffüs ---------- */
function setPeriod(p, quiet) {
  const was = per; per = p; const g = guards.find(q => q.kind === 'd');
  if (was.k === 'd' && les && !quiet) { les.cur = null; quizOn(false); const ok = TK.kantinciKontrol || les.sat >= was.len * C.lesson.attend; if (!ok) { absent++; if (absent >= C.veli.absent) callVeli('ders'); } msg(ok ? T('Teneffüs! Bu derste {0}/{1} doğru.', les.right, les.asked) : T('Yok yazıldın! Görevliler bugün daha dikkatli.'), 3.6); }
  les = p.k === 'd' ? O.lesson(gun(), p.n) : null; O.board(SK.board, les); if (g) { g.at = false; g.ph = ''; g.sus = Math.min(g.sus, .5); g.path = null; g.wait = 0; g.range = les ? 12 : 7; if (!les) g.pts = [{ ...BOARD, r: Math.PI / 2, t: [22, 26] }, { x: -9, y: 0, z: -5.4 }, { x: -7, y: 0, z: -9 }, { x: -9.5, y: 0, z: .8 }, { x: -11, y: 0, z: -4.5 }]; }
  if (quiet) return; S.bell(); if (les) { classStock(false); msg(T('Zil çaldı! {0} dersi, lise katı, 10-B.', T(les.sub.n)), 3.6); ghostT = 0; }
}
function ask() { const q = les.cur = les.qs[les.asked++]; askedAll++; les.left = C.lesson.answer; qLock = 0; S.hm(); quizOn(true); $('qzt').textContent = T(q.txt); $('quiz').querySelectorAll('button').forEach((b, i) => { b.className = ''; b.textContent = (isTouch() ? '' : i + 1 + '. ') + T(q.opts[i]); }); }
function answer(i) { // i < 0: süre doldu
  const q = les && les.cur; if (!q || st !== 'play') return; const ok = q.opts[i] === q.ok, bs = $('quiz').querySelectorAll('button'), g = guards.find(a => a.kind === 'd'); les.cur = null; les.last = ok; qLock = 1.3; bs.forEach((b, j) => b.className = q.opts[j] === q.ok ? 'ok' : j === i ? 'no' : '');
  if (ok) { les.right++; right++; save.money += C.lesson.pay; store(); S.right(); pop(`+${C.lesson.pay}₺`, 'rare'); say(g, T('Aferin!')); quest('right'); } else { S.no(); say(g, i < 0 ? T('Uyuyor musun?') : T('Yanlış. Dersi dinle!')); }
}
function sit() { P.seat = true; P.h = P.vh = P.jq = 0; P.air = false; P.hidden = null; P.x = SEAT.x; P.y = SEAT.y; P.z = SEAT.z; P.vx = P.vz = 0; P.yaw = Math.PI / 2; P.pitch = -.03; P.cr = 0; inp.cro = false; $('tcro').classList.remove('on'); if (les) les.came = true; }
function stand() { P.seat = false; P.x = SEAT.x + .66; }
function updSchool(dt) {
  const p = O.at(time); if (p.i !== per.i) setPeriod(p); per = p; X.tick(dt);
  if (les) { if (P.seat) les.sat += dt; if (les.cur && (les.left -= dt) <= 0) answer(-1); if (les.cur && !P.seat) { les.cur = null; quizOn(false); } }
  if (!les && per.left < 30 && per.i < C.day.plan.length - 1) { const g = guards.find(q => q.kind === 'd'); if (g.pts.length > 1) { g.pts = [{ ...BOARD, r: Math.PI / 2, t: [60, 61] }]; g.i = 0; g.wait = 0; g.path = null; } } // zilden önce sınıfa yürür
  if (qLock > 0 && (qLock -= dt) <= 0) quizOn(false);
  if (les && les.cur) $('qzb').style.width = les.left / C.lesson.answer * 100 + '%';
  updScares(dt);
}
/* ---------- jumpscare ---------- */
/* ---------- veli ---------- */
function callVeli(why) { if (VL.call()) { veliWhy = why; later(() => { if (st === 'play') msg(T(VL.who === 'anne' ? 'Okul anneni aradı, buraya geliyor!' : 'Okul babanı aradı, buraya geliyor!'), 3.5); }, 3900); } }
function resume() { hide(); hudBag(); hudTop(); st = 'play'; last = 0; curMode = ''; A.mode('calm'); lock(); }
function meetDone(r) { if (r.strike) { strikes = Math.max(0, strikes + r.strike); if (TK.misafir) TK.ceza(r.strike); else TK.skor(); } if (r.money) save.money = Math.max(0, save.money + r.money); if (r.wary) wary++; store(); Object.assign(P, { x: -16.3, y: 0, z: -1.4, yaw: -1.4, pitch: 0, vx: 0, vz: 0, hidden: null, seat: false, h: 0, vh: 0, air: false }); for (const g of guards) if (benim(g)) { g.st = 'patrol'; g.sus = 0; g.path = null; } resume(); msg(r.strike ? T('Bir uyarın silindi.') : r.wary ? T('Görevliler bugün daha dikkatli.') : r.money > 0 ? `+${r.money}₺` : T('Uyarıların duruyor.'), 3); }
function scare(kind, cb) { if (st !== 'play') return; st = 'scare'; held = 0; $('prompt').style.display = 'none'; $('hud').style.opacity = 0; X.start(kind, cam, () => { $('hud').style.opacity = 1; if (st === 'scare') st = 'play'; if (cb) cb(); }); }
const inDark = () => P.y < 1 && Math.abs(P.x) < 6 && P.z < -2.7;
function updScares(dt) {
  if (inDark()) { if (!inDepo) S.whisper(); inDepo += dt; if (inDepo > 4 && P.z < -5.6 && X.ready('golge', dt * .5)) return scare('golge'); } else inDepo = 0;
  if (P.y > 3 && P.y < 5 && P.x > -6 && P.x < -4.4 && P.z > 5.9 && P.z < 7.7 && !P.wc) { P.wc = true; if (X.ready('maske', C.scare.wc)) return scare('maske'); } else if (P.wc && P.x > -3) P.wc = false;
  // Ders kaçağı boş koridorda uzakta bir gölge görebilir; yaklaşınca kaybolur.
  if (ghost.visible) { ghostT -= dt; const d = Math.hypot(ghost.position.x - P.x, ghost.position.z - P.z); if (d < 6 || ghostT <= 0 || !les || Math.abs(ghost.position.y - P.y) > 1) { ghost.visible = false; if (d < 6 && X.ready('golge')) scare('golge'); } }
  else if (les && per.from > 18 && !inClass() && !P.hidden && !chaseN && SK.set.scare && !X.used('koridor') && Math.abs(P.z) < 2 && Math.abs(P.x) < 20) {
    if ((ghostT += dt) > 5) { const s = -Math.sin(P.yaw) > 0 ? 1 : -1, x = P.x + s * 13; if (Math.abs(x) < 22 && Math.abs(Math.sin(P.yaw)) > .8 && SK.losT(P.x, P.y + 1.4, P.z, x, P.y + 1.4, 0) > .99) { ghost.position.set(x, Math.round(P.y / 4) * 4, 0); ghost.rotation.y = -s * Math.PI / 2; ghost.visible = true; ghostT = 4; X.mark('koridor'); S.whisper(); } }
  }
}
/* ---------- olaylar ---------- */
let lunge = null; // yakalayan görevlinin yüzüne kısa yakın plan
function fade(cb) { st = 'fade'; $('fade').style.opacity = 1; later(() => { $('fade').style.opacity = 0; if (st === 'fade') cb(); }, 420); }
const dolduT = () => TK.on ? T('Uyarılar doldu! Hep birlikte disipline gittiniz.') : T('Üçüncü uyarı! Disipline gittin.');
function toLobby() { Object.assign(P, { x: 0, y: 0, z: 7.6, yaw: 0, pitch: 0, vx: 0, vz: 0, hidden: null, seat: false, cr: 0, h: 0, vh: 0, air: false, jq: 0 }); inp.cro = false; held = 0; }
function caught(g) {
  if (C.test) (SK.yakala = SK.yakala || []).push(g.kind + (les ? '-ders' : ''));
  if (save.pass > 0) { save.pass--; store(); S.door(); for (const o of guards) if (benim(o)) { o.st = 'patrol'; o.sus = 0; o.path = null; } g.wait = 6; g.sus = -3; P.hidden = null; say(g, T('Hmm, velinin izni varmış.')); msg(T('İzin kâğıdın seni kurtardı!')); return; }
  if (FR.kolla) { FR.kolla = false; S.door(); for (const o of [...guards.filter(benim), g]) { o.st = 'patrol'; o.sus = 0; o.path = null; } g.wait = 6; g.sus = -3; P.hidden = null; msg(T('Arkadaşların dikkatini dağıttı, kurtuldun!'), 3); return; }
  S.caught(); if (SK.set.scare) lunge = { g, t: 0 }; const free = gun() === 0 && !warned; warned = true; if (!free) { strikes++; if (TK.misafir) TK.ceza(1); else TK.skor(); } const n = bag.length; bag = []; $('hurt').style.opacity = 0; A.mode('off');
  const cls = !!les; if (les) { les.cur = null; quizOn(false); } const dis = FR.out; fade(() => { lunge = null; FR.close(); if (cls) sit(); else toLobby(); if (!TK.on) makeGuards(); else for (const o of guards) if (o === g || o.tp === P) sakin(o); hudBag(); hudTop(); if (strikes >= SINIR() && !TK.misafir) return endDay(false, dolduT(), 2); if (dis || strikes === SINIR() - 1) callVeli('uyari'); st = 'play'; A.mode('calm'); msg(T(SAY[g.kind].got) + (n ? '\n' + T('Çantandakileri geri aldılar.') : '') + (cls ? '\n' + T('Doğru sırana!') : '') + (free ? '\n' + T('İlk gün olduğu için uyarı almadın.') : ''), 3.8); });
}
function findTarget() {
  if (P.hidden) return { k: 'hide', t: .15, txt: T('Dolaptan çık') };
  const f = new V3(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch)), c = new V3(P.x, P.y + 1.25 + P.h, P.z); let best = null, bs = .8;
  const test = (x, y, z, R, mk) => { const dx = x - c.x, dy = y - c.y, dz = z - c.z, d = Math.hypot(dx, dy, dz); if (d > R) return; const a = (dx * f.x + dy * f.y + dz * f.z) / (d + 1e-6); if (a > bs) { bs = a; best = mk(); } };
  if (M.on) { bs = .5; return M.target(test) || best; }
  if (FR.out) { bs = .5; FR.target(test); return best; }
  if (RL.on) { bs = .35; RL.target(test); return best; }
  const kan = P.y > 7 && P.z > 2.6 && Math.abs(P.x) < 10; for (const s of spots) if (s.item && Math.abs(s.f * 4 - P.y) < 1 && (s.zone ? !kan && Math.hypot(s.x - P.x, s.z - P.z) < 2.6 && SK.losT(c.x, c.y, c.z, s.x, s.y + .12, s.z) > .93 : kan)) test(s.x, s.y + .06, s.z, P.seat ? C.lesson.reach : 2.1, () => { const it = SK.items[s.item]; return { k: 'item', s, t: it.t, txt: `${T(it.name)} · ${val(it.id)}₺${it.tier ? ' · ' + T(it.tier) : ''}`, cls: it.cls }; });
  if (TK.on && bag.length && !P.seat) for (const r of TK.digerleri) if (r.on && !r.hidden && r.bos > 0 && r.t < 2 && Math.abs(r.y - P.y) < 1) test(r.x, r.y + 1.1, r.z, 2.2, () => ({ k: 'ver-' + r.slot, t: .35, lab: 'Ver', txt: T('{0}: {1} ver', r.ad, T(SK.items[bag[bag.length - 1]].name)), fn() { const id = bag.pop(); hudBag(); S.grab(); TK.ver(r.slot, id); } }));
  if (best) return best; bs = .55; if (P.seat) return { k: 'stand', t: .5, txt: T('Ayağa kalk') };
  if (P.y > 7) test(SEAT.x, L + .7, SEAT.z, 2.2, () => ({ k: 'seat', t: .25, txt: T('Sırana otur') }));
  if (P.y < 1) { VL.target(test); if (best) return best; if (!SK.tut.frozen) FR.wall(test); if (bag.length) test(SK.locker.x, 1.3, SK.locker.z, 2.6, () => ({ k: 'bank', t: .4, txt: T('Dolabına koy · {0}₺', bagVal()) })); if (earned >= quota(gun())) test(0, 1.4, 29.9, 3, () => ({ k: 'exit', t: .5, txt: T('Günü bitir, okuldan çık') })); }
  for (const h of SK.hides) if (Math.abs(h.y - P.y) < 1) test(h.x, h.y + 1.2, h.z, 1.9, () => ({ k: 'hide', h, t: .3, txt: T('Dolaba saklan') }));
  return best;
}
const same = (a, b) => a && b && a.k === b.k && a.s === b.s && a.h === b.h;
function doAct(t) {
  held = 0; inp.act = false; key.KeyE = false; key.Mouse = false;
  if (t.fn) return t.fn();
  if (t.k === 'seat') { sit(); S.rustle(); if (les && les.sat === 0 && per.from > C.lesson.grace) { const g = guards.find(q => q.kind === 'd'); if (g.at) say(g, T('Geç kaldın, otur bakalım.')); } return; } if (t.k === 'stand') { stand(); S.rustle(); return; }
  if (t.k === 'item') {
    if (bag.length >= CAP[save.bag]) { S.no(); return msg(T('Çantan dolu. Lobideki dolabına götür!')); }
    const id = t.s.item; if (TK.misafir) TK.al(t.s.n, id); put(t.s, null); bag.push(id); P.reach = 1; S.grab(); hudBag(); pop('+' + T(SK.items[id].name), SK.items[id].cls); { const e = $('bag').children[bag.length - 1]; if (e) e.classList.add('new'); } if (les) quest('lesson'); if (P.cr > .5) quest('sneak'); else if (!P.seat) noise(P.x, P.y, P.z, C.noise.grab - save.shoe * C.noise.grabShoe); if (id === 'deney' && X.ready('iskelet', C.scare.lab)) scare('iskelet');
    if (id === 'altin') { msg(T('ALTIN TOST sende! Koş, dolaba!'), 3.5); const k = guards[0]; if (k.st !== 'chase') noise(P.x, P.y, P.z, C.noise.gold); } else if (bag.length === CAP[save.bag]) msg(T('Çanta doldu. Lobiye in!')); else if (bag.length === 1 && !earned) msg(T('Şimdi dikkat: çantan doluyken seni görmesinler.'));
  } else if (t.k === 'bank') { const v = bagVal(), was = earned; earned += v; save.money += v; bankedAll += bag.length; store(); S.bank(bag.length); const put_ = bag; if (TK.misafir) TK.koy(v, bag.length); else TK.kazandim(v); bag = []; hudBag(); hudTop(); pop(`+${v}₺`, 'rare'); msg(was < quota(gun()) && earned >= quota(gun()) ? T('Hedef tamam! Bahçe kapısından çıkabilirsin.') : `+${v}₺`, 3); for (const id of put_) quest('bank', id); }
  else if (t.k === 'exit') { if (TK.misafir) TK.cik(); else endDay(true, '', 0); }
  else if (P.hidden) { const h = P.hidden; P.hidden = null; P.x = h.x; P.z = h.z + h.s * .65; S.door(); }
  else { const h = t.h; if (!guards.some(g => g.st === 'chase') && X.ready('maske', C.scare.hide)) return scare('maske', () => msg(T('Dolapta biri varmış! Şakacı sınıf arkadaşın.'), 3)); let by = null; for (const g of guards) if (g.st === 'chase' && g.seen < .5) by = g; P.hidden = { ...h, by }; P.h = P.vh = P.jq = 0; P.air = false; P.x = h.x; P.z = h.z; P.yaw = h.s > 0 ? Math.PI : 0; P.pitch = 0; P.vx = P.vz = 0; S.door(); if (by) msg(T('Saklanırken seni gördü!')); quest('hide'); }
}

/* ---------- oyuncu ---------- */
const stairwell = () => Math.abs(P.x) > 17.6 && P.z < -2.7; // merdivende zıplanır ama korkuluk aşılmaz
function jump() { if (st !== 'play' || P.hidden || P.ride) return; if (P.seat) return stand(); P.jq = .13; }
// P.y kat zemini, P.h onun üstündeki yükseklik (havada veya mobilya üstünde)
function updJump(dt) {
  P.jq -= dt; if (P.jq > 0 && !P.air && !P.tired) { P.jq = 0; P.air = true; P.vh = C.jump.v; P.stam = Math.max(0, P.stam - C.jump.cost); inp.cro = false; $('tcro').classList.remove('on'); S.step(.9); }
  if (!P.air && !P.h) return;
  const was = P.h, k = stairwell() ? { top: 0, max: 2.1 } : SK.hop(P.x, P.z, P.y, P.h + (P.air ? C.jump.step : .05), C.player.radius * .55);
  if (!P.air) { if (k.top < P.h - .02) { P.air = true; P.vh = 0; } else return; }
  P.vh -= C.jump.g * dt; P.h += P.vh * dt; if (P.h > k.max) { P.h = k.max; P.vh = Math.min(0, P.vh); }
  if (P.vh <= 0 && P.h <= k.top) { P.h = k.top > was ? Math.min(k.top, was + dt * 3) : k.top; if (P.h < k.top) return; const v = -P.vh; P.vh = 0; P.air = false; P.land = Math.min(1, v / 5); S.step(.6 + v * .16); if (v > 2) noise(P.x, P.y, P.z, C.jump.noise - save.shoe * C.noise.grabShoe); }
}
const BOUND = [-23.6, 23.6, -10.1, 29.6], hopP = { x: 0, y: 0, z: 0 };
function updPlayer(dt) {
  let mx = inp.mx + (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0), mz = inp.mz + (key.KeyS || key.ArrowDown ? 1 : 0) - (key.KeyW || key.ArrowUp ? 1 : 0); const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  if (P.ride) { P.running = false; P.vx = P.vz = P.bob = 0; cam.position.copy(P.ride); }
  else if (P.seat) { P.running = false; P.vx = P.vz = 0; P.stam = clamp(P.stam + dt * C.player.regenIdle, 0, 1); cam.position.set(P.x - .06, P.y + 1.2, P.z); if (l > .6) { P.up = (P.up || 0) + dt; if (P.up > .45) { P.up = 0; stand(); } } else P.up = 0; }
  else if (P.hidden) { cam.position.set(P.x, P.y + 1.55, P.z); P.running = false; const c = P.hidden.s > 0 ? Math.PI : 0; P.yaw = c + clamp(angd(P.yaw, c), -.8, .8); }
  else {
    const cro = inp.cro || key.KeyC || key.ControlLeft; P.cr += ((cro ? 1 : 0) - P.cr) * Math.min(1, dt * 11); const mv = l > .1;
    if (P.stam <= 0) P.tired = true; if (P.stam > .3) P.tired = false; const run = (inp.run || key.ShiftLeft || key.ShiftRight) && mv && !cro && !P.tired; P.running = run;
    P.stam = clamp(P.stam + dt * (run ? -1 / (C.player.stamSec + (fed || M.on && M.fed ? C.morning.meal : 0) + save.stam * C.player.stamPerLevel) : (mv ? C.player.regenWalk : C.player.regenIdle) + save.stam * C.player.regenPerLevel), 0, 1);
    const sp = cro ? C.player.crouch + save.shoe * C.player.crouchShoe : run ? C.player.run : C.player.walk, s = Math.sin(P.yaw), c = Math.cos(P.yaw), tx = (mx * c + mz * s) * sp, tz = (-mx * s + mz * c) * sp, k = Math.min(1, dt * 12);
    P.vx += (tx - P.vx) * k; P.vz += (tz - P.vz) * k; const n = Math.ceil(Math.hypot(P.vx, P.vz) * dt / .15) || 1;
    for (let i = 0; i < n; i++) { P.x += P.vx * dt / n; P.z += P.vz * dt / n; if (P.h > 0 && !stairwell()) { hopP.x = P.x; hopP.z = P.z; hopP.y = P.y + P.h; SK.collide(hopP, C.player.radius, Math.max(.6, 1.6 - P.h)); P.x = hopP.x; P.z = hopP.z; } else SK.collide(P, C.player.radius, P.cr > .5 ? 1 : 1.6); { const b = M.on ? M.bounds : FR.out ? FR.bounds : BOUND; P.x = clamp(P.x, b[0], b[1]); P.z = clamp(P.z, b[2], b[3]); } const g = SK.groundY(P.x, P.z, P.y); P.y += (g - P.y) * (Math.abs(g - P.y) > .7 ? .25 : .6); }
    updJump(dt); P.land = Math.max(0, (P.land || 0) - dt * 5); const v = P.air ? 0 : Math.hypot(P.vx, P.vz); P.step += v * dt; P.bob += v * dt * 2.1;
    if (P.step > (run ? 2 : 1.55)) { P.step = 0; S.step((cro ? .25 : run ? 1.3 : .7) * (1 - save.shoe * .25)); if (run) noise(P.x, P.y, P.z, C.noise.run - save.shoe * C.noise.runShoe); }
    cam.position.set(P.x, P.y + P.h + 1.56 - P.cr * .62 - (RM.matches ? 0 : Math.sin(P.land * Math.PI) * .07) + (RM.matches ? 0 : Math.sin(P.bob * 2) * .022) * Math.min(1, v / 3), P.z);
  }
  if (thirdPerson && !P.ride && !P.hidden) {
    avatar.position.set(P.x, P.y + P.h, P.z); avatar.rotation.y = P.yaw + Math.PI;
    avatar.userData.anim(dt, Math.hypot(P.vx, P.vz), P.seat ? 'sit' : P.running ? 'chase' : '');
    // Kamera duvarın ve tavanın içine girmesin: engele gelince karaktere yaklaşır, çok yaklaşınca karakter gizlenir
    const distance = 4.35, targetY = P.y + P.h + (P.cr > .5 ? .95 : 1.22), horizontal = distance * Math.cos(P.pitch), ox = Math.sin(P.yaw) * horizontal, oz = Math.cos(P.yaw) * horizontal, ic = !M.on && !FR.out && P.z < 11;
    let oy = .18 - Math.sin(P.pitch) * distance, ust = ic ? SK.groundY(P.x, P.z, P.y) + 3.1 - targetY : 99, oran = Math.min(1, oy > ust ? Math.max(.1, ust / oy) : 1, oy < -1 ? 1 / -oy : 1);
    oran = Math.min(oran, Math.max(.08, SK.losT(P.x, targetY, P.z, P.x + ox, targetY + oy, P.z + oz) - .06)); camOran += (oran - camOran) * (oran < camOran ? 1 : Math.min(1, dt * 6));
    avatar.visible = camOran * distance > .9 && !TK.kantinciKontrol; cam.position.set(P.x + ox * camOran, targetY + oy * camOran, P.z + oz * camOran);
    cam.lookAt(P.x, targetY, P.z);
  } else { avatar.visible = false; cam.rotation.set(P.pitch, P.yaw, RM.matches ? 0 : Math.cos(P.bob) * .003); }
  P.reach = Math.max(0, P.reach - dt * 3); const ho = held > 0 && target && target.k === 'item' ? Math.min(1, held * 3) : P.reach, w = cam.aspect < 1 ? .13 : .27;
  hand.visible = !thirdPerson && !P.hidden && (bag.length > 0 || ho > 0); hand.position.set(w * (1 - ho * .5), -.23 + ho * .1 + Math.sin(P.bob * 2) * .006, -.42 - ho * .22); hand.rotation.set(-.05, .22, 0);
}
function updAct(dt) {
  if (TK.kantinciKontrol) { held = 0; target = null; $('prompt').style.display = 'none'; $('tact').className = 'dim'; $('tact').textContent = T('Al'); hand.visible = false; return; }
  const t = findTarget(); if (!same(t, target)) { held = 0; } const old = target; target = t; if (old && old.s && old.s.m && (!t || t.s !== old.s)) old.s.m.scale.setScalar(old.s.item === 'altin' ? 1.4 : 1.25);
  const p = $('prompt'); if (!t) { p.style.display = 'none'; $('tact').className = 'dim'; $('tact').textContent = T(RL.on ? 'Yakala' : 'Al'); held = 0; return; }
  p.style.display = P.seat && les && (les.cur || qLock > 0) && t.k === 'stand' ? 'none' : 'block'; p.className = t.cls || ''; const pre = document.body.classList.contains('touch') ? '' : 'E  '; $('ptxt').textContent = pre + t.txt; $('tact').className = ''; $('tact').textContent = T(t.lab || { item: 'Çal', bank: 'Koy', exit: 'Çık', hide: P.hidden ? 'Çık' : 'Saklan', seat: 'Otur', stand: 'Kalk' }[t.k]);
  if (t.s && t.s.m) t.s.m.scale.setScalar((t.s.item === 'altin' ? 1.4 : 1.25) * (1.12 + Math.sin(t0 * 7) * .06));
  if (key.KeyE || inp.act || key.Mouse) { if (held === 0 && t.k === 'item') S.rustle(); held += dt; if (held >= t.t) doAct(t); } else held = 0;
  $('pbar').style.width = Math.min(100, held / t.t * 100) + '%';
}

/* ---------- işaretler ---------- */
const v = new V3(); let mk = { x: 0, y: 1.5, z: 0 }, mkT = 0, mkGoal = null;
function proj(el, x, y, z, clampIt) { v.set(x, y, z).project(cam); let X = v.x, Y = v.y; const back = v.z > 1; if (back) { X = -X; Y = -.75; } if (!clampIt && (back || Math.abs(X) > 1.1 || Math.abs(Y) > 1.1)) { el.style.opacity = 0; return; } if (clampIt) { const s = isTouch() && EN > BOY ? .44 : .88; if (back) X = X < 0 ? -s : s; X = clamp(X, -s, s); Y = clamp(Y, -.45, .6); } el.style.transform = `translate(${(X + 1) / 2 * EN}px,${(1 - Y) / 2 * BOY}px) translate(-50%,-50%)`; el.style.opacity = 1; }
function marks(dt) {
  if (RL.on) return RL.marks(proj);
  const full = bag.length >= CAP[save.bag] || bag.length && (chaseN || P.y < 7 || earned + bagVal() >= quota(gun()) && !(gun() === 4 && !bag.includes('altin') && earned < quota(4))), q = earned >= quota(gun());
  if (FR.out) { mkGoal = null; return FR.marks(proj, $); }
  { const e = $('mark2'), on = P.y < 1 && P.z > 11 && !SK.tut.frozen; if (on) { e.lastElementChild.textContent = T('Kaçış duvarı'); proj(e, FR.DUVAR.x, 1.9, 29.6); } else e.style.opacity = 0; }
  const cl = les && !full && per.from < 25 && !P.seat && !inClass();
  const g = VL.goal && !les && !bag.length ? VL.goal : cl ? { x: 1.1, y: L, z: -6.4, n: '10-B' } : les && inClass() ? null : full ? { x: -10.6, y: 0, z: 5.5, n: T('Dolabım') } : q && !bag.length ? { x: 0, y: 0, z: 28.6, n: T('Çıkış') } : P.y > 7 && P.z > 2.7 && Math.abs(P.x) < 10 ? null : { x: P.x < 0 ? -7.4 : 7.4, y: L, z: 3.4, n: T('Kantin') };
  mkT -= dt; if (!g || P.hidden) { $('mark').style.opacity = 0; mkGoal = null; return; }
  if (mkT <= 0 || !mkGoal || mkGoal.n !== g.n) {
    mkT = .5; const p = SK.path(P.x, P.y, P.z, g.x, g.y, g.z); let d = 0, o = null; if (p) { for (let i = 1; i < p.length; i++) { d += Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z); if (!o && d >= 6) o = p[i]; } o = o || p[p.length - 1]; } else o = g;
    if (!mkGoal || Math.hypot(mk.x - o.x, mk.z - o.z) > 12) mk = { x: o.x, y: o.y + 1.5, z: o.z }; mkGoal = { ...o, n: g.n, d };
  }
  const k = Math.min(1, dt * 5); mk.x += (mkGoal.x - mk.x) * k; mk.y += (mkGoal.y + 1.5 - mk.y) * k; mk.z += (mkGoal.z - mk.z) * k; $('mark').lastElementChild.textContent = `${g.n} ${Math.round(mkGoal.d)} m`; proj($('mark'), mk.x, mk.y, mk.z, true);
}
function hudLive(dt) {
  msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; const left = Math.max(0, DAYLEN - time), c = $('clock'); c.textContent = `${left / 60 | 0}:${String(left % 60 | 0).padStart(2, '0')}`; c.className = left < 45 ? 'low' : '';
  { const g = les && guards.find(q => q.kind === 'd'), e = $('ders'), m = Math.ceil(per.left), tx = les ? T('Ders: {0}', T(les.sub.n)) : T('Teneffüs'), sm = !les ? '' : !P.seat ? (inClass() ? T('Sırana otur') : T('Sınıfın: 10-B')) : !g.at ? T('Öğretmen geliyor') : g.ph === 'yaz' ? T('Öğretmen tahtada') : T('Öğretmen bakıyor!');
    const k = tx + sm + m + st; if (k !== e.dataset.k) { e.dataset.k = k; e.className = les ? 'd' : ''; e.textContent = `${tx} · ${m / 60 | 0}:${String(m % 60).padStart(2, '0')}`; if (les) { const i = document.createElement('small'); i.textContent = sm; i.className = P.seat && g.at ? g.ph === 'yaz' ? 'yaz' : 'bak' : ''; e.append(i); } } }
  const f = 2 - Math.round(clamp(P.y / 4, 0, 2));[...$('floors').children].forEach((e, i) => e.className = i === f ? 'on' : '');
  let m = 0, ch = 0, sp = null, who = null; for (const g of FR.out ? [FR.guard] : VL.npc ? [...guards, VL.npc] : guards) { if (g.st === 'chase' && benim(g)) ch++; if (g.sus > m && benim(g)) { m = g.sus; who = g; } if (g.sayT > 0 && Math.abs(g.y - P.y) < 3 && (!sp || g.sayT > sp.sayT)) sp = g; }
  const md = ch ? 'chase' : FR.out ? 'calm' : inDark() || ghost.visible || les && per.from > 14 && !inClass() && !(P.y > 7 && P.z > 2.6) ? 'dark' : les && inClass() ? 'off' : 'calm'; if (md !== curMode) A.mode(curMode = md); if (!ch && chaseN) { msg(T('Atlattın!'), 1.6); } chaseN = ch;
  const e = $('eye'); e.style.opacity = m > .04 || ch ? 1 : 0; const col = ch ? '#ff3b2a' : m > .55 ? '#ff9a2a' : '#ffe27a'; e.firstElementChild.style.background = `conic-gradient(${col} ${m * 360}deg,#0009 0)`; e.firstElementChild.textContent = ch ? '!' : '?'; e.lastElementChild.textContent = ch ? T('KAÇ!') : T('Şüpheleniyorlar');
  { const d = $('dir'), on = who && (m > .15 || ch) && Math.abs(who.y - P.y) < 3; d.style.opacity = on ? 1 : 0; if (on) { const dx = who.x - P.x, dz = who.z - P.z, a = Math.atan2(dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw), -dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)); d.style.transform = `rotate(${a}rad)`; d.style.color = col; } }
  $('hurt').style.opacity = ch ? .35 + (RM.matches ? 0 : Math.sin(t0 * 8) * .15) : 0; $('stam').style.opacity = P.stam < .98 ? 1 : 0; $('stam').firstElementChild.style.width = P.stam * 100 + '%'; $('stam').firstElementChild.style.background = P.tired ? '#ff6a55' : '#8fe0b0';
  if (sp) { $('say').textContent = sp.text; proj($('say'), sp.x, sp.y + 2.25, sp.z, false); } else $('say').style.opacity = 0; marks(dt);
}

/* ---------- ekranlar ---------- */
const ui = $('ui'); function show(html, shade = true) { ui.className = shade ? 'shade' : ''; ui.innerHTML = html; $('hud').hidden = true; ui.scrollTop = 0; } function hide() { ui.innerHTML = ''; ui.className = ''; $('hud').hidden = false; }
const on = (id, f) => { const e = $(id); if (e) e.onclick = () => { A.init(); S.click(); f(); }; };
const isTouch = () => document.body.classList.contains('touch'), menu = () => st === 'title' || st === 'scene';
function title() {
  RL.birak(); if (TK.oda || TK.on) TK.birak(); leaveMorning(); VL.reset(); FR.reset(); X.stop(cam); $('hud').style.opacity = 1; lunge = null; les = null; per = O.at(0); ghost.visible = false; P.seat = false; quizOn(false);
  st = 'title'; view = D.view.bahce; A.mode('calm'); unlock(); $('hurt').style.opacity = 0; $('tut').hidden = true; const has = gun() || save.money;
  show(`<section class="title"><h1>Steal from Kantin</h1><p>${T('Teneffüste kantinden bir şeyler aşır, zil çalınca derse gir, öğretmen tahtaya dönünce sıraları yokla. Yakalanmadan lobideki dolabına sakla.')}</p>
  <div class="btns"><button id="go" class="${save.sonlar ? 'quiet' : 'red'}">${sonsuz() ? T('Hikâyenin sonunu oyna') : has ? T(save.sonlar ? 'İsteğe bağlı: {0}' : 'Devam et: {0}', dayName(gun())) : T('Oyuna başla')}</button>${has ? `<button id="nw" class="quiet">${T('Yeni oyun')}</button>` : ''}${save.done || save.sonlar ? `<button id="sonlar"${save.sonlar ? ' class="red"' : ''}>${T('Sonlar')}</button>` : ''}<button id="rol">${T('Roleplay')}</button><button id="mp">${T('Arkadaşlarla oyna')}</button><button id="cfg" class="quiet">${T('Ayarlar')}</button></div>
  <div class="btns"><button id="update" class="quiet">Güncellemeleri kontrol et</button><span id="update-status" class="ver" role="status"></span></div>
  <p class="keys">${isTouch() ? T('Çubukla yürü, ekranın diğer yarısını kaydırarak bak. "Çal" düğmesini basılı tut.') : T('WASD yürü · Fare bak · Shift koş · Boşluk zıpla · C eğil · E basılı tut: çal, otur, saklan · 1 2 3 cevapla · P durdur')}</p><p class="ver">${SK.set.scare ? T('Jumpscare içerir. Ayarlardan kapatabilirsin.') + '<br>' : ''}v${C.version}${SK.store.ok ? '' : ' · ' + T('Kayıt kapalı: ilerleme saklanamıyor')}</p></section>`, false);
  on('go', enter); on('mp', () => TK.ekran()); on('rol', () => RL.ekran()); on('sonlar', sonlarEkrani); on('cfg', () => SK.settings.open(G, title));
  on('update', async () => {
    const b = $('update'), status = $('update-status');
    if (!b || b.disabled) return;
    b.disabled = true; b.textContent = 'Kontrol ediliyor…'; if (status) status.textContent = '';
    try {
      const response = await fetch('https://api.github.com/repos/Denizstyy/steal-from-kantin/releases/latest', { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
      if (!response.ok) throw new Error('GitHub bağlantısı başarısız (' + response.status + ')');
      const release = await response.json(), latest = String(release.tag_name || '').replace(/^v/, '');
      const parts = v => String(v).split(/[.+-]/).map(x => Number(x) || 0);
      const a = parts(latest), c = parts(C.version); let diff = 0;
      for (let i = 0; i < Math.max(a.length, c.length); i++) { diff = (a[i] || 0) - (c[i] || 0); if (diff) break; }
      if (diff > 0) {
        const assets = Array.isArray(release.assets) ? release.assets : [];
        const apk = assets.find(x => /Steal-from-Kantin.*\.apk$/i.test(x.name || '') && x.browser_download_url);
        if (/KantinApp\/1/i.test(navigator.userAgent) && apk) {
          if (status) status.textContent = 'Yeni Android sürümü bulundu: ' + latest;
          if (confirm('Steal from Kantin ' + latest + ' APK dosyası indirilsin mi? Kurulum Android tarafından onaylanır.')) location.href = apk.browser_download_url;
        } else if (location.protocol === 'https:' || location.protocol === 'http:') {
          if (status) status.textContent = 'Yeni web sürümü bulundu: ' + latest;
          if (confirm('Steal from Kantin ' + latest + ' web sürümüne geçilsin mi? Kayıtların korunur.')) location.reload();
        } else {
          if (status) status.textContent = 'Yeni masaüstü sürümü bulundu: ' + latest;
          if (confirm('Steal from Kantin ' + latest + ' yayınlandı. İndirme sayfası açılsın mı?')) location.href = 'https://github.com/Denizstyy/steal-from-kantin/releases/latest';
        }
      } else if (diff === 0 && status) status.textContent = 'Oyun güncel · v' + C.version;
      else if (status) status.textContent = 'Bu kurulumdaki sürüm, yayınlanan sürümden daha yeni.';
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update().catch(() => {});
          if (reg.waiting && navigator.serviceWorker.controller && confirm('Web oyun güncellemesi hazır. Şimdi yeniden yüklensin mi?')) reg.waiting.postMessage('SKIP_WAITING');
        }
      }
    } catch (e) { if (status) status.textContent = 'Kontrol edilemedi: ' + e.message; }
    finally { if ($('update')) { $('update').disabled = false; $('update').textContent = 'Güncellemeleri kontrol et'; } }
  });
  on('nw', () => { const b = $('nw'); if (b.dataset.sure) { SK.store.erase(); save = SK.store.fresh(); store(); enter(); } else { b.dataset.sure = 1; b.textContent = T('Kayıt silinsin mi?'); } });
}
// sabah: günü evden başlatır; okul kapısına varınca startDay çalışır
function morning() {
  SK.sys.clearTimers(); X.stop(cam); lunge = null; quizOn(false); les = null; ghost.visible = false; bag = []; held = 0; fed = false; msgT = 0; $('fade').style.opacity = 0; $('hurt').style.opacity = 0; $('hud').style.opacity = 1; SK.tut.stop(); VL.reset(); FR.reset(); toLobby(); M.start(save.veli); if (save.veli) { save.veli = 0; store(); } document.body.classList.add('sabah'); hide(); setHand(); hudTop(); st = 'play'; curMode = ''; A.mode('calm'); S.alarm(); lock(); full();
  msg(save.tut ? T('Günaydın! {0} sabahı.', dayName(gun())) : T(isTouch() ? 'Günaydın! Çubukla yürü, ekranı kaydırarak bak, düğmeyi basılı tut.' : 'Günaydın! WASD ile yürü, fareyle bak, E\'yi basılı tut.'), 5);
}
function leaveMorning() { M.stop(); document.body.classList.remove('sabah'); }
function arrive() { const f = M.fed, late = M.late, yaw = P.yaw; startDay(); fed = fed || f; P.x = clamp(P.x, -1.6, 1.6); if (Math.abs(angd(yaw, 0)) < 1.2) P.yaw = yaw; if (late > 0) { time = Math.min(C.morning.maxLate, late); msg(T('Geç kaldın! Teneffüsün kısaldı.'), 3.5); } }
// akşam: başarılı günden sonra ev; yatınca sıradaki gün gelir
function evde(gun) {
  SK.sys.clearTimers(); hide(); bag = []; held = 0; msgT = 0; $('msg').style.opacity = 0; $('fade').style.opacity = 0; setHand(); toLobby();
  SK.aksam.basla({ G, S, P, msg, menu() { st = 'shop'; for (const k in key) key[k] = false; stopTouch(); unlock(); }, don: resume, para(n) { save.money += n; store(); }, uyu(yedi) { S.door(); fade(() => { dinc = yedi; leaveMorning(); enter(); if (yedi) msg(T('İyi uyudun: bugün daha uzun koşarsın.'), 4); }); } }, gun);
  document.body.classList.add('sabah'); hudTop(); st = 'play'; curMode = ''; A.mode('calm'); lock();
}
// Beş gün bitti ama son görülmediyse (8.5'te donan final, çok oyunculu cuma) ek mesaiden önce final oynanır.
const sonsuz = () => save.done && !save.sonlar, enter = () => sonsuz() ? finalOyna() : SK.story.play(G, gun(), 'in', brief);
function sceneView(name) { st = 'scene'; view = D.view[name]; A.mode('calm'); unlock(); const g = guards[0]; if (name === 'kantin' && g) Object.assign(g, { x: .3, y: L, z: 8.6, i: 0, r: Math.PI, wait: 1e9, path: null }); }
function brief() {
  st = 'title'; view = D.view.bahce; const e = Q.event(gun()), q = Q.def(gun());
  show(`<div class="card"><h2>${dayName(gun())}</h2>${e ? `<p class="money">${T(e.name)}</p>` : ''}<p>${T('Zil çalmadan dolabına {0}₺ değerinde eşya koy. Üç kez yakalanırsan gün yanar.', `<b class="money">${quota(gun())}</b>`)}</p><p>${T(D.tips[gun()] || D.tipExtra)}</p><p><b>${T('Yan görev')}:</b> ${T(q.txt)} (+${q.pay}₺)</p>${save.day ? `<p>${T('İstersen bahçe duvarından kaçıp arkadaşlarınla çarşıya git. İkinci uyarıda velin okula çağrılır.')}</p>` : ''}${shop()}<div class="btns"><button id="go" class="red">${T('Evden çık')}</button><button id="direct">${T('Doğrudan okula')}</button><button id="bk" class="quiet">${T('Ana menü')}</button></div></div>`); bindShop(brief); on('go', morning); on('direct', () => startDay()); on('bk', title);
}
const UPT = { bag: l => l < C.up.bag.length ? T('{0} yerine {1} eşya', CAP[l], CAP[l + 1]) : T('En büyük çanta'), shoe: () => T('Daha az ses, hızlı eğilme'), stam: () => T('Daha uzun koş, çabuk dinlen'), pass: l => l ? T('Hazır: 1 yakalanmayı affettirir') : T('1 yakalanmayı affettirir') };
function shop() { return `<div class="money">${T('Cüzdan: {0}₺', save.money)}</div><div class="shop">${D.upgrades.map(([k, n]) => { const p = C.up[k][save[k]]; return `<div><b>${T(n)}</b><small>${UPT[k](save[k])}</small><button id="u-${k}" ${p === undefined || save.money < p ? 'disabled' : ''}>${p === undefined ? T('Tamam') : p + '₺'}</button></div>`; }).join('')}</div>`; }
function bindShop(re) { for (const [k] of D.upgrades) on('u-' + k, () => { const p = C.up[k][save[k]]; if (p !== undefined && save.money >= p) { save.money -= p; save[k]++; store(); S.bank(2); re(); } }); }
function startDay() { RL.birak(); leaveMorning(); VL.reset(); FR.reset(); wary = 0; fed = dinc; dinc = false; SK.sys.clearTimers(); X.stop(cam); $('hud').style.opacity = 1; X.reset(); lunge = null; absent = right = askedAll = 0; curMode = ''; ghost.visible = false; ghostT = inDepo = qLock = 0; quizOn(false); setPeriod(O.at(0), true); document.querySelectorAll('.pop').forEach(e => e.remove()); $('fade').style.opacity = 0; Q.start(gun()); questPay = 0; warned = false; restock = C.shop.restockSec; P.tired = false; earned = 0; time = 0; strikes = 0; bag = []; bankedAll = 0; belled = false; chaseN = 0; P.stam = 1; P.wc = false; toLobby(); koltuk(); P.z = 27.5; if (TK.on) P.x = [-.8, .8, -2.2, 2.2][TK.ben]; stockAll(); makeGuards(); if (TK.kantinciKontrol && guards[0]) { P.x = guards[0].x; P.y = guards[0].y; P.z = guards[0].z; P.yaw = guards[0].r; P.pitch = 0; P.vx = P.vz = 0; } hide(); hudBag(); hudTop(); st = 'play'; A.mode('calm'); S.bell(); lock(); full(); if (save.tut || TK.on) msg(T('{0}: {1}₺ topla', dayName(gun()), quota(gun())), 3); if (!save.tut && !TK.on) SK.tut.start(); else SK.tut.stop(); }
let sonKart = null;
const SONLAR = { truth: ['Kantinin sesi oldun!', 'Gerçeği ortaya çıkardın. Öğrenciler ve öğretmenler kantini birlikte kurtardı.'], board: ['Adalet yerini buldu!', 'Kanıtları sundun. Rıza Usta kantinin resmi işletmecisi oldu.'], apprentice: ['Yeni Usta doğdu!', 'Rıza Usta’nın çırağı oldun. Altın Tost’un geleceği artık senin ellerinde.'] }, sonu = () => SONLAR[save.ending];
/* ---------- final kaçış sinematiği ---------- */
let finalRun = null;
function buildFinalRun() {
  if (finalRun) return finalRun;
  const root = new THREE.Group(); scene.add(root); root.visible = false;
  const mat = (color, roughness = .8) => new THREE.MeshStandardMaterial({ color, roughness });
  const floorMat = mat('#a9a39a'), wallMat = mat('#d5d0c6'), bandMat = mat('#315d50'), ceilingMat = mat('#77736e'), lightMat = new THREE.MeshBasicMaterial({ color: '#ffe3a2' });
  const chunks = [];
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group(); root.add(g);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(7, .25, 12), floorMat); floor.position.set(0, -.16, -6); g.add(floor);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(7, .2, 12), ceilingMat); ceil.position.set(0, 3.35, -6); g.add(ceil);
    for (const x of [-3.55, 3.55]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(.22, 3.5, 12), wallMat); wall.position.set(x, 1.6, -6); g.add(wall);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(.035, .55, 12), bandMat); stripe.position.set(x + (x < 0 ? .13 : -.13), .85, -6); g.add(stripe);
      for (let z = -2; z >= -10; z -= 4) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(.75,.08,.5), lightMat); lamp.position.set(x * .65, 3.18, z); g.add(lamp); }
    }
    const obstacle = new THREE.Mesh(new THREE.BoxGeometry(1.15, .9, .75), mat('#c27a32'));
    obstacle.position.set(0, .42, -9); g.add(obstacle);
    const glow = new THREE.PointLight('#ffd99a', 1.3, 5); glow.position.set(0, 2.8, -3); g.add(glow);
    chunks.push({ g, lane: 0, passed: false, obstacle });
  }
  const monster = SK.char(SK.data.looks.k); monster.scale.multiplyScalar(1.45); monster.position.set(0, 0, 11); root.add(monster);
  const red = new THREE.PointLight('#d52d24', 2.2, 13); red.position.set(0, 2.4, 8); root.add(red);
  return finalRun = { root, chunks, monster, red, lane: 0, jump: 0, elapsed: 0, distance: 0, hit: false, oldBg: null, oldFog: null, oldPos: new THREE.Vector3(), oldRot: new THREE.Euler(), oldFov: cam.fov };
}
function kapatRun() {
  finalRun.root.visible = false; scene.background = finalRun.oldBg; scene.fog = finalRun.oldFog;
  cam.position.copy(finalRun.oldPos); cam.rotation.copy(finalRun.oldRot); cam.fov = finalRun.oldFov; cam.updateProjectionMatrix();
  $('fade').style.opacity = 0; $('hud').style.opacity = 1; hand.visible = false;
}
function finishRun(success, draw) {
  if (!finalRun) return;
  draw = finalRun.draw || draw;
  kapatRun();
  if (success) { st = 'end'; S.win(); creditsFinal(true); }
  else { st = 'end'; show(`<div class="card"><h2>${T('Son anda yakalandın!')}</h2><p>${T('Kantinci canavar koridorun sonunda sana yetişti. Kaçışı yeniden deneyebilirsin.')}</p><div class="btns"><button id="retry" class="red">${T('Kaçışı tekrar dene')}</button><button id="story-back" class="quiet">${T('Finali geç')}</button></div></div>`); on('retry', () => startFinalRun(draw)); on('story-back', () => { draw(); }); }
}
function creditsFinal(kacti) {
  const k = Object.keys(SONLAR), e = sonu(), n = k.filter((_, i) => save.sonlar & 1 << i).length;
  st = 'end'; show(`<div class="card son"><h1>${T('STEAL FROM KANTİN')}</h1><h2>${kacti ? T('KAÇIŞ BAŞARILI') : T('SON')}</h2><p>${T('Koridorların sonuna ulaştın. Kantin canavarını atlattın ve okulun sırrını çözdün.')}</p>${e ? `<p class="bu"><b>${T(e[0])}</b><br>${T(e[1])}</p>` : ''}<p><b>${T('Hikâye tamamlandı.')}</b> ${T('Görülen sonlar: {0} / {1}', n, k.length)}</p><div class="btns"><button id="title" class="red">${T('Ana menüye dön')}</button><button id="baska">${T('Başka bir son seç')}</button><button id="post" class="quiet">${T('Ek mesaiye devam et')}</button></div></div>`); on('title', title); on('baska', finalOyna); on('post', enter);
}
// Finali yeniden oynatır: gün, para ve çanta değişmez.
function finalOyna() { SK.story.final(G, () => startFinalRun(() => creditsFinal(false))); }
function sonlarEkrani() {
  show(`<div class="card son"><h2>${T('Sonlar')}</h2><p>${T('Cuma gününden sonra verdiğin karar hikâyenin sonunu belirler. Üç son var.')}</p><div class="shop">${Object.values(SONLAR).map((e, i) => save.sonlar & 1 << i ? `<div><b>${T(e[0])}</b><small>${T(e[1])}</small></div>` : `<div class="kilit"><b>? ? ?</b><small>${T('Henüz görmedin.')}</small></div>`).join('')}</div><div class="btns"><button id="oyna" class="red">${T('Finali oyna')}</button><button id="bk" class="quiet">${T('Ana menü')}</button></div></div>`);
  on('oyna', finalOyna); on('bk', title);
}
function startFinalRun(draw) {
  const r = buildFinalRun(); r.root.visible = true; r.oldBg = scene.background; r.oldFog = scene.fog; r.oldPos.copy(cam.position); r.oldRot.copy(cam.rotation); r.oldFov = cam.fov;
  scene.background = new THREE.Color('#101319'); scene.fog = new THREE.Fog('#101319', 16, 72);
  r.lane = 0; r.jump = 0; r.elapsed = 0; r.distance = 0; r.hit = false; r.dur = false; r.draw = draw; for (const k in key) key[k] = false;
  r.chunks.forEach((q, i) => { q.g.position.z = -i * 12; q.lane = Math.floor(Math.random() * 3) - 1; q.passed = false; q.obstacle.position.x = q.lane * 1.65; q.obstacle.visible = true; });
  r.monster.position.set(0, 0, 11); r.monster.rotation.y = Math.PI; r.monster.visible = true;
  cam.position.set(0, 1.65, 0); cam.rotation.set(0, 0, 0); cam.fov = 78; cam.updateProjectionMatrix();
  P.x = 0; P.y = 0; P.z = 0; st = 'finalrun'; unlock(); $('hud').hidden = true; $('hud').style.opacity = 0; hand.visible = false;
  show(`<div id="final-hud" style="position:fixed;inset:0;pointer-events:none;color:white;text-align:center;text-shadow:0 2px 5px #000;padding:5vh 12px"><h2>${T('KAÇ!')}</h2><p>${T('Kantinci canavara dönüştü! Koridorun sonuna ulaş!')}</p><p id="run-meter">${T('Kaçış: {0}%', 0)}</p>${isTouch() ? '' : `<p>${T('A / D veya ← →: şerit değiştir · Boşluk: zıpla · Esc: durdur')}</p>`}<div style="position:absolute;left:0;right:0;bottom:24px;display:flex;justify-content:center;gap:12px;pointer-events:auto"><button id="run-left">◀</button><button id="run-jump" class="red">${T('ZIPLA')}</button><button id="run-right">▶</button></div></div>`, false);
  on('run-left', () => serit(-1)); on('run-right', () => serit(1)); on('run-jump', zipla);
}
const serit = d => { const r = finalRun; if (!r.dur) r.lane = clamp(r.lane + d, -1, 1); }, zipla = () => { const r = finalRun; if (!r.dur && r.jump < .12) r.jump = .72; }; // havadayken yeniden zıplanmaz
function durdurRun() {
  const r = finalRun, d = $('run-dur'); if (r.dur) { r.dur = false; if (d) d.remove(); return; }
  r.dur = true; const e = document.createElement('div'); e.id = 'run-dur'; e.innerHTML = `<div class="card"><h2>${T('Mola')}</h2><p>${T('Oyun durdu.')}</p><div class="btns"><button id="rgo" class="red">${T('Devam et')}</button><button id="rbk" class="quiet">${T('Ana menü')}</button></div></div>`; $('final-hud').append(e); on('rgo', durdurRun); on('rbk', () => { kapatRun(); title(); });
}
function finalTus(c) { if (c === 'ArrowLeft' || c === 'KeyA') serit(-1); else if (c === 'ArrowRight' || c === 'KeyD') serit(1); else if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') zipla(); else if (c === 'Escape' || c === 'KeyP') durdurRun(); else return false; return true; }
// Konuşma ve seçim sahneleri klavyeyle: Enter/Boşluk ilerletir, 1 2 3 seçer.
function sahneTus(c) { const n = /^(Digit|Numpad)[1-9]$/.test(c) ? $('sec' + (c.slice(-1) - 1)) : /^(Enter|Space)$/.test(c) && !/BUTTON/.test(document.activeElement.tagName) ? ui.querySelector('button.red') : null; if (n) n.click(); return !!n; }
function tickFinalRun(dt) {
  const r = finalRun; if (!r || st !== 'finalrun' || r.dur) return;
  r.jump = Math.max(0, r.jump - dt); r.elapsed += dt; const speed = 10.5, dx = r.lane * 1.65;
  cam.position.x += (dx - cam.position.x) * Math.min(1, dt * 9); cam.position.y = 1.65 + (r.jump > 0 ? Math.sin((.72 - r.jump) / .72 * Math.PI) * 1.15 : 0);
  r.distance += speed * dt; for (const q of r.chunks) { q.g.position.z += speed * dt; if (!q.passed && q.g.position.z >= 8.6) { q.passed = true; const hit = Math.abs(cam.position.x - q.lane * 1.65) < .82 && r.jump < .12; if (hit) { r.hit = true; r.monster.position.z = 3.8; finishRun(false, r.draw); return; } } if (q.g.position.z > 24) { q.g.position.z -= 96; q.lane = Math.floor(Math.random() * 3) - 1; q.obstacle.position.x = q.lane * 1.65; q.passed = false; } }
  r.monster.position.z = 11 - Math.min(6.2, r.distance * .035); r.monster.position.x = Math.sin(r.elapsed * 2.4) * .5; r.monster.userData.anim(dt, 2.8, 'chase'); r.red.intensity = 1.8 + Math.sin(r.elapsed * 8) * .35;
  cam.rotation.y = Math.sin(r.elapsed * 9) * .012; cam.rotation.z = Math.sin(r.elapsed * 13) * .012;
  const meter = $('run-meter'); if (meter) meter.textContent = T('Kaçış: {0}%', Math.min(100, Math.floor(r.distance / 190 * 100)));
  if (r.distance >= 190) finishRun(true);
}
function endDay(ok, why, n = 1) {
  const mis = TK.misafir, hedef = quota(gun()); if (TK.on) { X.stop(cam); $('hud').style.opacity = 1; $('fade').style.opacity = 0; lunge = null; if (!mis) TK.son(ok && earned >= hedef, n); }
  FR.close(); st = 'end'; unlock(); SK.tut.stop(); $('hurt').style.opacity = 0; A.mode('off'); ok = ok && (mis || earned >= hedef); const was = gun(); if (ok) { S.win(); if (!strikes && !warned) quest('clean'); }
  les = null; per = O.at(0); O.board(SK.board, null); quizOn(false); P.seat = false; ghost.visible = false; const note = askedAll || absent ? `<p><b>${T('Karne')}:</b> ${T('{0}/{1} doğru cevap', right, askedAll)}${absent ? ' · ' + T('{0} derste yok yazıldın', absent) : ''}</p>` : '';
  const aksam = { day: was, uyari: strikes > 0 || warned, veli: !!save.veli && VL.state !== '' };
  const vnote = save.veli && ['git', 'bitti'].includes(VL.state) ? `<p>${T('Velin bugün okula çağrıldı. Evde konuşulacak...')}</p>` : ''; VL.reset(); const stars = ok ? 1 + (strikes || warned ? 0 : 1) + (Q.done ? 1 : 0) : 0, qt = Q.text(), qd = Q.done, qp = questPay; if (ok && !mis) { save.day++; if (was === 4) save.done = true; store(); } const ortak = TK.oda; if (ortak) TK.macBitti();
  const finale = ok && was === 4 && !ortak;
  const credits = () => {
    st = 'end'; A.mode('off'); unlock();
    show(`<div class="card"><h1>${T('STEAL FROM KANTİN')}</h1><h2>${T('SON ZİL ÇALDI')}</h2><p>${T('Beş gün boyunca koridorlarda koştun, kantinin sırrını çözdün ve kendi hikâyeni yazdın.')}</p><div class="stars" role="img" aria-label="${stars}/3">${[0, 1, 2].map(i => `<i class="${i < stars ? 'on' : ''}">★</i>`).join('')}</div><p><b>${T('Bu hikâyenin sonu.')}</b></p><p>${T('Steal from Kantin · Bir okul macerası')}</p><div class="btns"><button id="title" class="red">${T('Ana menüye dön')}</button><button id="extra" class="quiet">${T('Ek mesaiye devam et')}</button></div></div>`);
    on('title', title); on('extra', enter);
  };
  const draw = () => {
    st = 'end'; show(`<div class="card"><h2>${ok ? (was === 4 ? T(sonu() ? sonu()[0] : 'Kantinin efsanesi oldun!') : T('{0} tamam!', dayName(was))) : T('Gün yandı')}</h2>${ok ? `<div class="stars" role="img" aria-label="${stars}/3">${[0, 1, 2].map(i => `<i class="${i < stars ? 'on' : ''}">★</i>`).join('')}</div>` : ''}<p>${ok ? (was === 4 ? T(sonu() ? sonu()[1] : 'Beş günü atlattın, kantin kurtuldu.') : T('Dolabına {0} eşya, toplam {1}₺ koydun.', bankedAll, earned)) : `${why} ${T('{0}₺ topladın, hedef {1}₺ idi. Kazandığın para sende kaldı.', earned, hedef)}`}</p>${ortak ? TK.kisiler() : ''}${finale ? '' : `<p><b>${T('Yan görev')}:</b> ${qt} ${qd ? `<b class="money">+${qp}₺</b>` : '· ' + T('tamamlanmadı')}</p>${note}${vnote}${shop()}`}<div class="btns">${mis ? `<p>${T('Kurucunun başlatması bekleniyor…')}</p>` : finale ? `<button id="finish" class="red">${T('Finali tamamla')}</button><button id="extra" class="quiet">${T('Ek mesaiye devam et')}</button>` : `${ok && !ortak ? `<button id="eve" class="red">${T('Eve git')}</button>` : ''}<button id="go" ${ok && !ortak ? '' : 'class="red"'}>${ok ? T('Sıradaki: {0}', dayName(gun())) : T('Tekrar dene')}</button>`}<button id="bk" class="quiet">${ortak ? T('Odadan çık') : T('Ana menü')}</button></div></div>`);
    if (!finale) bindShop(draw);
    on('finish', credits); on('extra', enter); on('eve', () => evde(aksam)); on('go', ortak ? TK.basla : enter); on('bk', title);
  }; sonKart = draw; if (ok && !ortak) SK.story.play(G, was, 'out', () => was === 4 ? SK.story.final(G, () => startFinalRun(draw)) : draw()); else draw();
}
function pause() {
  if (st !== 'play') return; if (SK.phone3d) SK.phone3d.set(false); st = 'pause'; unlock(); for (const k in key) key[k] = false; stopTouch(); A.mode('off');
  show(`<div class="card"><h2>${T('Mola')}</h2><p>${TK.on ? T('Arkadaşların oynamaya devam ediyor.') : T('Oyun durdu.')}</p><div class="btns"><button id="go" class="red">${T('Devam et')}</button><button id="cfg">${T('Ayarlar')}</button><button id="snd">${sndOn ? T('Sesi kapat') : T('Sesi aç')}</button>${SK.tut.on ? `<button id="tskip" class="quiet">${T('Öğreticiyi geç')}</button>` : ''}${M.on ? `<button id="direct">${T('Okula atla')}</button>` : ''}<button id="bk" class="quiet">${TK.on ? T('Odadan çık') : RL.on ? T('Nöbeti bırak') : T('Günü bırak')}</button></div></div>`);
  on('direct', () => startDay()); on('go', () => { hide(); st = 'play'; chaseN = 0; last = 0; A.mode('calm'); curMode = ''; SK.tut.draw(); hudTop(); lock(); }); on('cfg', () => SK.settings.open(G, () => { st = 'play'; pause(); })); on('tskip', () => { SK.tut.stop(); save.tut = true; store(); $('go').click(); }); on('snd', () => { sndOn = A.toggle(); $('snd').textContent = sndOn ? T('Sesi kapat') : T('Sesi aç'); }); on('bk', title);
}
let sndOn = true;
// Diğer modüllerin (hikâye, ayarlar) kullandığı dar arayüz.
const G = { show, on, portraits: {}, get save() { return save; }, persist: () => store(), scene: sceneView, sound: n => S[n](), quality: () => quality(), diag: () => `v${C.version} · ${T({ low: 'Düşük', med: 'Orta', high: 'Yüksek' }[level])} · ${innerWidth}×${innerHeight} · ${fps | 0} fps${SK.sys.log.length ? ' · ' + SK.sys.log[SK.sys.log.length - 1] : ''}` };

/* ---------- girdiler ---------- */
let noLock = false, drag = null;
function lock() { if (isTouch() || noLock) return; try { const p = $('gl').requestPointerLock(); if (p && p.catch) p.catch(() => { noLock = true; }); } catch (e) { noLock = true; } }
function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
function full() { if (!isTouch() || /KantinApp/.test(navigator.userAgent)) return; try { const p = document.documentElement.requestFullscreen(); p && p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { }); } catch (e) { } }
ev(document, 'pointerlockerror', () => noLock = true);
ev(document, 'pointerlockchange', () => { if (document.pointerLockElement && !['play', 'scare', 'fade'].includes(st)) return unlock(); // kilit geç geldiyse menüde fareyi bırak
  if (!document.pointerLockElement && st === 'play' && !isTouch() && !telefonda()) pause(); });
const turn = (dx, dy, k) => { P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -1.35, 1.3); };
ev(window, 'mousemove', e => { if (st === 'play' && document.pointerLockElement) turn(clamp(e.movementX, -180, 180), clamp(e.movementY, -180, 180), C.look.mouse * SK.set.sensM); });
function toggleCamera() { thirdPerson = !thirdPerson; if (SK.phone3d && SK.phone3d.visible) SK.phone3d.set(true); const b = $('tview'); if (b) { b.textContent = thirdPerson ? '3. ŞAHIS' : '1. ŞAHIS'; b.setAttribute('aria-label', thirdPerson ? 'Üçüncü şahıs kamera' : 'Birinci şahıs kamera'); } msg(T(thirdPerson ? 'Üçüncü şahıs kamera' : 'Birinci şahıs kamera'), 1.4); }
const telefonda = () => !!(SK.phoneApp && SK.phoneApp.open), yaziyor = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName);
ev(window, 'keydown', e => { if (e.repeat || yaziyor(e)) return; if (telefonda()) { if (e.code === 'KeyT' || e.code === 'Escape') { e.preventDefault(); SK.phoneApp.close(); } return; } if (st === 'finalrun' && finalTus(e.code) || st === 'scene' && sahneTus(e.code)) return e.preventDefault(); key[e.code] = true; if (st === 'play') { if (e.code === 'KeyT' && SK.phoneApp) { e.preventDefault(); SK.phoneApp.show(); } if (e.code === 'KeyG' && TK.on) TK.panelAc(); if (TK.panel && /^(Digit|Numpad)[1-6]$/.test(e.code)) return TK.seslen(+e.code.slice(-1) - 1); const d = 'Digit1Digit2Digit3Numpad1Numpad2Numpad3'.indexOf(e.code); if (d >= 0 && /\d$/.test(e.code)) answer(+e.code.slice(-1) - 1); if (e.code === 'Space') jump(); if (e.code === 'KeyV') { toggleCamera(); e.preventDefault(); } if (e.code === 'KeyP' || e.code === 'Escape') pause(); if (/Arrow|Space|Control/.test(e.code)) e.preventDefault(); } });
ev(window, 'keyup', e => key[e.code] = false); ev(window, 'blur', () => { for (const k in key) key[k] = false; });
ev(document, 'visibilitychange', () => { if (document.hidden) { if (st === 'finalrun' && !finalRun.dur) durdurRun(); pause(); A.suspend(); } else A.resume(); });
let sid = null, lid = null, lx = 0, ly = 0, sx = 0, sy = 0; const stick = $('stick');
function stopTouch() { sid = lid = null; inp.mx = inp.mz = 0; inp.act = false; stick.firstElementChild.style.transform = ''; }
ev(window, 'pointerdown', e => { if (e.pointerType === 'touch' && !isTouch()) { document.body.classList.add('touch'); SK.tut.draw(); } });
ev($('gl'), 'pointerdown', e => {
  if (st !== 'play') return; if (e.pointerType !== 'touch') { if (!document.pointerLockElement) { if (noLock) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; } else lock(); } else if (e.button === 0) key.Mouse = true; return; }
  const mv = SK.set.left ? e.clientX > innerWidth * .56 : e.clientX < innerWidth * .44; if (mv && sid === null) { sid = e.pointerId; const r = stick.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top + r.height / 2; if (Math.hypot(e.clientX - sx, e.clientY - sy) > 110) { sx = e.clientX; sy = e.clientY; } moveStick(e); } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; }
});
function moveStick(e) { let x = (e.clientX - sx) / 52, y = (e.clientY - sy) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } inp.mx = Math.abs(x) < .12 ? 0 : x; inp.mz = Math.abs(y) < .12 ? 0 : y; stick.firstElementChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; }
ev(window, 'pointermove', e => { if (st !== 'play') return; if (e.pointerId === sid) moveStick(e); else if (e.pointerId === lid) { turn(e.clientX - lx, e.clientY - ly, e.pointerType === 'touch' ? C.look.touch * SK.set.sensT : C.look.drag * SK.set.sensM); lx = e.clientX; ly = e.clientY; } });
const up = e => { key.Mouse = false; if (e.pointerId === sid) { sid = null; inp.mx = inp.mz = 0; stick.firstElementChild.style.transform = ''; } if (e.pointerId === lid) lid = null; }; ev(window, 'pointerup', up); ev(window, 'pointercancel', up);
{ const viewBtn = $('tview'); if (viewBtn) ev(viewBtn, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); toggleCamera(); }); const a = $('tact'); ev(a, 'pointerdown', e => { e.preventDefault(); inp.act = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) ev(a, n, () => inp.act = false);
  const tg = (id, k, o) => ev($(id), 'pointerdown', e => { e.preventDefault(); inp[k] = !inp[k]; if (inp[k]) inp[o] = false; $('trun').classList.toggle('on', inp.run); $('tcro').classList.toggle('on', inp.cro); }); ev($('tjmp'), 'pointerdown', e => { e.preventDefault(); jump(); }); tg('trun', 'run', 'cro'); tg('tcro', 'cro', 'run'); $('bpause').onclick = pause; $('quiz').querySelectorAll('button').forEach((b, i) => ev(b, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); answer(i); })); }
ev(window, 'contextmenu', e => e.preventDefault()); if (coarse) document.body.classList.add('touch');
window.kantinPause = pause;
window.kantinBack = () => { if (st === 'play') { pause(); return true; } if (st === 'scene') { SK.story.end(); return true; } if (st === 'shop') { resume(); return true; } if (st === 'fade' || st === 'scare') return true; if ($('ui').querySelector('.set')) { $('go').click(); return true; } if (st === 'load' || st === 'title' && $('ui').querySelector('.title')) return false; if (st === 'pause') { $('go').click(); return true; } title(); return true; };

/* ---------- döngü ---------- */
function vis() { if (st === 'finalrun') { SK.floorsG.forEach(g => g.visible = false); SK.outG.visible = false; itemsF.forEach(g => g.visible = false); for (const g of guards) { g.m.visible = false; g.cone.visible = false; } return; } const y = menu() ? view[1] - 1.7 : P.y, f = clamp(Math.round(y / 4), 0, 2), mx = Math.sign(P.x) * 20.5 - P.x, mz = -6 - P.z, md = Math.hypot(mx, mz), near = !menu() && Math.abs(P.x) > 12 && (md < 6 || (-Math.sin(P.yaw) * mx - Math.cos(P.yaw) * mz) / md > .15); /* komşu katlar yalnız merdivene bakarken çizilir */ SK.floorsG.forEach((g, i) => g.visible = i === f || near && Math.abs(i - f) < 2); SK.outG.visible = f === 0; if (M.on || FR.out) SK.floorsG.forEach((g, i) => g.visible = !i && P.x < 30); itemsF.forEach((g, i) => g.visible = SK.floorsG[i].visible); for (const g of guards) g.m.visible = !(TK.kantinciKontrol && g === guards[0] && (!thirdPerson || camOran * 4.35 < .9)) && Math.abs(g.y - y) < 4.5 && (!(M.on || FR.out) || P.x < 30); }
function tick(dt) {
  if (st === 'finalrun') { tickFinalRun(dt); return; }
  t0 += dt; if (fxOn) for (const a of SK.anims) a(t0); for (const m of SK.flags) if (SK.outG.visible) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, Math.sin(x * 3.4 + t0 * 4) * .1 * (.9 - x)); } a.needsUpdate = true; }
  if (TK.on) TK.tick(dt);
  if (menu()) { const a = RM.matches ? 0 : Math.sin(t0 * .12), k = st === 'title' ? 1 : .12; cam.position.set(view[0] + a * 2.5 * k, view[1], view[2]); cam.rotation.set(view[4], view[3] + a * .1 * k, 0); hand.visible = false; if (!TK.on) updGuard0(dt); for (const s of studs) updStud(s, dt); }
  if (st === 'scare') X.update(dt, cam, RM.matches);
  if (st === 'fade' && lunge) { const g = lunge.g, k = Math.min(1, (lunge.t += dt) / .22), h = 1.6 * (LOOK[g.kind].size || 1), dx = P.x - g.x, dz = P.z - g.z, d = Math.hypot(dx, dz) || 1, e = 1 - (1 - k) * (1 - k); cam.position.lerp(v.set(g.x + dx / d * .8, g.y + h, g.z + dz / d * .8), e * .5); g.r = Math.atan2(dx, dz); g.m.rotation.y = g.r; cam.rotation.set(0, Math.atan2(dx, dz), RM.matches ? 0 : Math.sin(t0 * 60) * .03 * (1 - k)); hand.visible = false; }
  if (M.on && (st === 'play' || st === 'fade')) {
    if (st === 'play') { if (M.tick(dt)) return fade(arrive); updPlayer(dt); updAct(dt); }
    if (st === 'play') { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; $('eye').style.opacity = $('dir').style.opacity = 0; $('stam').style.opacity = P.stam < .98 ? 1 : 0; $('stam').firstElementChild.style.width = P.stam * 100 + '%'; M.hud(proj, $); } return;
  }
  if (RL.on) { if (st === 'play') rolTick(dt); return; }
  if (TK.on && st !== 'play') return dunya(dt);
  if (st === 'play') {
    updSchool(dt); if (st !== 'play') return;
    if (!SK.tut.frozen) time += dt; if (time > DAYLEN - C.day.warn && !belled) { belled = true; msg(T('Son {0} saniye!', C.day.warn)); S.hm(); }
    updPlayer(dt); if (TK.kantinciKontrol && guards[0]) { const r = guards[0]; r.x = P.x; r.y = P.y; r.z = P.z; r.r = P.yaw + Math.PI; r.sp = Math.hypot(P.vx, P.vz); r.md = P.running ? 'chase' : ''; r.m.position.set(r.x, r.y, r.z); r.m.rotation.y = r.r; r.m.userData.anim(dt, r.sp, r.md); for (const u of TK.hedefler()) if (!u.hidden && Math.abs(u.y - r.y) < 1.4 && Math.hypot(u.x - r.x, u.z - r.z) < 1.3) { W = u; const suc = guilt(r); W = P; if (suc > 0) TK.yakala(u, r); } /* eli boş öğrenci yakalanmaz */ } updAct(dt); if (st !== 'play') return; VL.tick(dt, { ders: !!les, disari: FR.out, mesgul: chaseN > 0 }); if (st !== 'play') return;
    if (FR.out) { if (TK.on && !TK.misafir) for (const g of guards) bak(g, dt); FR.tick(dt); if (st !== 'play') return; hudLive(dt); if (time >= DAYLEN) dayOver(); return; }
    if (SK.tut.on && SK.tut.update(dt, { yaw: P.yaw, x: P.x, z: P.z, kantin: P.y > 7 && P.z > 2.6 && Math.abs(P.x) < 10, crouch: P.cr > .5, bag: bag.length, hidden: !!P.hidden, banked: earned > 0 })) { save.tut = true; store(); msg(T('Öğretici bitti. İyi avlar!'), 3); } if (!TK.misafir) for (const g of guards) { bak(g, dt); if (st !== 'play') return; } for (const s of studs) updStud(s, dt); for (const g of guards) cone(g);
    tazele(dt);
    hudLive(dt); if (time >= DAYLEN) dayOver();
  }
}
function rolTick(dt) { time += dt; per.left = Math.max(0, DAYLEN - time); updPlayer(dt); updAct(dt); if (st !== 'play') return; updGuard0(dt); for (const s of studs) updStud(s, dt); tazele(dt); RL.tick(dt); if (st === 'play') hudLive(dt); }
function tazele(dt) {
    if (!TK.misafir && (restock -= dt * (TK.on ? TK.kisi : 1)) < 0) { restock = C.shop.restockSec; const e = spots.filter(s => !s.item && !s.zone && !['kasa', 'altin'].includes(s.pool[0]) && Math.hypot(s.x - P.x, s.z - P.z) + Math.abs(s.y - P.y) > 4); if (e.length) { const s = pick(e); put(s, pick(s.pool)); } }
}
// Kurucu menüdeyken, düşmüşken ya da konuşurken de okul arkadaşları için yürür.
function dunya(dt) {
  if (!TK.misafir) time += dt; const p = O.at(time); if (p.i !== per.i) setPeriod(p); per = p; if (TK.misafir) return;
  for (const g of guards) bak(g, dt); tazele(dt); if (time >= DAYLEN) dayOver();
}
const dayOver = () => { if (TK.misafir) return; S.bell(); if (earned >= quota(gun())) endDay(true, '', 0); else endDay(false, T('Zil çaldı!'), 1); };
function updGuard0(dt) { const g = guards[0]; if (!g) return; const p = g.pts[g.i]; g.sp = 0; if (g.wait > 0) { g.wait -= dt; g.want = p.r; if (g.wait <= 0) g.i = (g.i + 1) % 5; } else if (go(g, p, g.walk, dt)) g.wait = 4; g.r += angd(g.want || 0, g.r) * Math.min(1, dt * 5); g.m.position.set(g.x, g.y, g.z); g.m.rotation.y = g.r; g.m.userData.anim(dt, g.sp, g.wait > 0 ? p.m : ''); g.cone.visible = false; if (guards[1]) guards[1].cone.visible = false; }
let last = 0, manual = false, fps = 60, lost = false;
function frame(t) {
  if (manual) return; requestAnimationFrame(frame); if (st === 'pause' && !TK.on || lost || document.hidden) { last = 0; return; }
  const cap = menu() || st === 'end' ? 30 : C.quality[level].fps; if (!last) last = t - 16; const raw = (t - last) / 1000; if (cap < 60 && raw < .9 / cap) return; // menüde 30 kare: pil ve ısı
  last = t; fps += (1 / Math.max(.001, raw) - fps) * .05; tick(Math.min(.05, raw)); vis(); R.render(scene, cam);
  if (st === 'play' && raw < .5 && SK.set.quality === 'auto') { slow += raw; if (++nf === 90) { const avg = slow / 90; nf = slow = 0; if (avg > .026) { if (pr > .8) { pr = Math.max(.75, pr * .8); size(); } else if (level !== 'low') { const p = pr; quality('low'); pr = p; size(); } } } }
}
ev($('gl'), 'webglcontextlost', e => { e.preventDefault(); lost = true; SK.sys.note('webgl', 'bağlam kayboldu'); pause(); });
ev($('gl'), 'webglcontextrestored', () => { lost = false; last = 0; SK.sys.note('webgl', 'bağlam geri geldi'); });
function makeIcons() { const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 1, .01, 5); s.add(new THREE.HemisphereLight('#fff', '#b9a58c', 2.6)); const d = new THREE.DirectionalLight('#fff', 1.6); d.position.set(-1, 2, 1); s.add(d); R.setPixelRatio(1); R.setSize(96, 96, false); R.setClearColor(0, 0); for (const id in SK.items) { const m = SK.itemMesh(id); m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere, k = b.radius * 3.9; m.rotation.y = .5; c.position.set(0, b.center.y + k * .55, k * .84); c.lookAt(0, b.center.y, 0); s.add(m); R.render(s, c); icons[id] = R.domElement.toDataURL(); s.remove(m); }
  R.setSize(160, 160, false); c.fov = 24; c.updateProjectionMatrix(); for (const k in LOOK) { const m = SK.char(LOOK[k]); m.rotation.y = .25; s.add(m); const h = 1.6 * (LOOK[k].size || 1); c.position.set(0, h + .02, 1.75); c.lookAt(0, h - .02, 0); R.render(s, c); G.portraits[k] = R.domElement.toDataURL(); s.remove(m); m.traverse(o => { if (o.geometry && o.geometry !== SK._sg) o.geometry.dispose(); }); }
}
async function boot() {
  const step = async (n, t) => { $('lbar').style.width = n + '%'; $('ltxt').textContent = T(t); await new Promise(r => setTimeout(r, 16)); };
  SK.setLang(SK.set.lang); await step(10, 'Okul açılıyor…');
  try { await Promise.race([Promise.all(['40px "Paytone One"', '500 40px "Baloo 2"', '700 40px "Baloo 2"'].map(f => document.fonts.load(f, 'KANTİNğşı₺'))), new Promise(r => setTimeout(r, 3000))]); } catch (e) { SK.sys.note('font', e.message); }
  await step(35, 'Sıralar diziliyor…'); SK.build(); scene.add(SK.root, itemsG); makeSpots(); spots.forEach((s, i) => s.n = i);
  await step(75, 'Tostlar hazırlanıyor…'); makeIcons(); Q.start(gun()); stockAll(); makeGuards(); makeStuds(); { const g = SK.face('iskelet'); g.position.set(5.35, 4, 9.6); g.rotation.y = -2.4; g.material = SK.charMat; SK.floorsG[1].add(g); ghost = SK.face('golge'); ghost.visible = false; scene.add(ghost); } O.board(SK.board, null); quality(); SK.settings.apply(G); M.init({ P, cam, scene, msg, S, fade: cb => fade(() => { st = 'play'; cb(); }), crowd: () => level === 'low' ? 3 : 6, extra: () => FR.out ? [...FR.friends, FR.guard] : [] });
  TK.init({ P, scene, G, S, msg, pop, proj, put, caught, title, startDay: () => startDay(), spots, guards: () => guards, gunAdi: dayName, aliyor: () => aliyor(P), came: () => !!(les && les.came), yer: () => CAP[save.bag] - bag.length, sonCiz: () => sonKart && sonKart(), koptu: title, koltuk,
    get st() { return st; }, get save() { return save; }, get bag() { return bag; }, get time() { return time; }, set time(v) { time = v; }, get earned() { return earned; }, get strikes() { return strikes; }, get adet() { return bankedAll; },
    phoneReceive: (from, kind, data) => window.dispatchEvent(new CustomEvent('sfk-phone', { detail: { from, kind, data } })),
    esc: t => { const d = document.createElement('i'); d.textContent = t; return d.innerHTML; }, menu() { st = 'title'; view = D.view.bahce; }, sesim: r => noise(P.x, P.y, P.z, r), noise(r, n) { W = r; noise(r.x, r.y, r.z, n); W = P; },
    skor(e, s, a) { earned = e; strikes = s; bankedAll = a; hudTop(); }, kazan(v, n) { earned += v; bankedAll += n; hudTop(); }, ceza(n) { strikes = Math.max(0, strikes + n); hudTop(); TK.skor(); if (strikes >= SINIR()) endDay(false, dolduT(), 2); },
    bitir() { if (earned >= quota(gun())) endDay(true, '', 0); }, son(ok, n) { endDay(ok, n === 2 ? dolduT() : T('Zil çaldı!'), n); }, soru() { if (st === 'play' && P.seat && les && !les.cur && les.asked < les.qs.length) ask(); },
    verildi(id, ad) { if (bag.length >= CAP[save.bag]) return false; bag.push(id); hudBag(); S.grab(); msg(ad ? T('{0} sana {1} verdi.', ad, T(SK.items[id].name)) : T('Eşya sana geri geldi.'), 2.4); return true; },
    geri(id) { const i = bag.lastIndexOf(id); if (i < 0) return; bag.splice(i, 1); hudBag(); S.no(); msg(T('Arkadaşın senden önce aldı!')); } });
  RL.init({ P, scene, G, S, msg, pop, put, go, spots, title, ogrenci: () => enter(), hudTop, persist: store, get save() { return save; }, get time() { return time; }, len: DAYLEN, menu() { st = 'title'; view = D.view.bahce; },
    hazirla(o) { // nöbet: okul açık, oyuncuyu kovalayan görevli yok, süre günün sonundan geriye sayar
      leaveMorning(); VL.reset(); FR.reset(); SK.sys.clearTimers(); X.stop(cam); X.reset(); SK.tut.stop(); document.querySelectorAll('.pop').forEach(e => e.remove()); $('fade').style.opacity = $('hurt').style.opacity = 0; $('hud').style.opacity = 1; quizOn(false); ghost.visible = false; lunge = null; chaseN = 0; curMode = '';
      bag = []; earned = strikes = 0; restock = C.shop.restockSec; time = DAYLEN - o.sure; les = null; per = { ...O.at(0), k: o.ders ? 'd' : 't', left: o.sure, from: 0 }; O.board(SK.board, o.ders ? O.lesson(gun(), 0) : null); Q.start(gun()); stockAll(); makeGuards();
      for (const g of guards.slice(o.look === 'k' ? 0 : 1)) scene.remove(g.m, g.cone); guards.length = o.look === 'k' ? 0 : 1; giysi(LOOK[o.look]); for (const s of studs) { s.m.visible = true; s.off = false; }
      toLobby(); Object.assign(P, { x: o.x, y: o.y, z: o.z, yaw: o.yaw, stam: 1, tired: false, wc: false }); held = 0; target = null; hide(); hudBag(); st = 'play'; A.mode('calm'); S.bell(); lock(); full(); hudTop();
    },
    son() { st = 'end'; unlock(); for (const k in key) key[k] = false; stopTouch(); A.mode('off'); }, topla() { per = O.at(0); O.board(SK.board, null); giysi(OGRENCI); makeGuards(); } });
  SK.phone = {
    get money() { return save.money; },
    get upgrades() { return D.upgrades.map(([k, n]) => ({ key: k, name: T(n), level: save[k], price: C.up[k][save[k]], detail: UPT[k](save[k]) })); },
    buy(k) { if (!D.upgrades.some(x => x[0] === k)) return { ok: false, message: 'Geçersiz yükseltme.' }; const p = C.up[k][save[k]]; if (p === undefined) return { ok: false, message: 'Bu yükseltme zaten tamamlandı.' }; if (save.money < p) return { ok: false, message: 'Yeterli paran yok.' }; save.money -= p; save[k]++; store(); S.bank(2); return { ok: true, message: T('{0} yükseltildi!', T(D.upgrades.find(x => x[0] === k)[1])) }; },
    get playing() { return st === 'play' && TK.on; },
    get inGame() { return st === 'play'; },
    acildi() { for (const k in key) key[k] = false; stopTouch(); unlock(); }, kapandi() { if (st === 'play') lock(); }
  };
  { const f = cb => fade(() => { st = 'play'; cb(); }), base = { P, scene, S, T, G, msg, say, sees, cone, fade: f, quest: n => quest(n), persist: store, get save() { return save; } };
    VL.init({ P, scene, S, G, msg, say, go, fade: f, get save() { return save; }, reason: () => veliWhy, emptyBag: () => { const n = bag.length; bag = []; return n; }, done: meetDone });
    FR.init({ ...base, get save() { return save; }, caught, feed: () => { fed = true; }, seen: () => { for (const g of guards) if (Math.abs(g.y - P.y) < 2 && sees(g) > 0) { setChase(g); msg(T('Kaçarken görüldün!')); return true; } return false; }, newGuard: (...a) => { const g = guard(...a); guards.pop(); return g; }, dropGuard: g => { scene.remove(g.m, g.cone); }, enterShop: () => { st = 'shop'; for (const k in key) key[k] = false; stopTouch(); unlock(); }, leaveShop: resume }); } await step(100, 'Hazır!');
  // Premium graphite 3D smartphone prop, physically modeled front and rear details.
  const phoneRig = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#343a42', metalness: .88, roughness: .22 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: '#69717b', metalness: .82, roughness: .24 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#080d14', metalness: .18, roughness: .12, clearcoat: 1, clearcoatRoughness: .08 });
  const blackMat = new THREE.MeshStandardMaterial({ color: '#05070a', metalness: .35, roughness: .2 });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: '#101e35', metalness: .72, roughness: .12, clearcoat: 1 });
  const flashMat = new THREE.MeshBasicMaterial({ color: '#fff0bd' });
  const addBox = (w,h,d,mat,x,y,z,rx=0,ry=0,rz=0) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); phoneRig.add(m); return m; };
  const addLens = (x,y,z,r=.043) => { const rim=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.018,24),edgeMat); rim.rotation.x=Math.PI/2; rim.position.set(x,y,z); phoneRig.add(rim); const lens=new THREE.Mesh(new THREE.CylinderGeometry(r*.72,r*.72,.02,24),lensMat); lens.rotation.x=Math.PI/2; lens.position.set(x,y,z+(z<0?-.012:.012)); phoneRig.add(lens); const glint=new THREE.Mesh(new THREE.SphereGeometry(r*.13,8,6),new THREE.MeshBasicMaterial({color:'#9bc9ff'})); glint.position.set(x-r*.22,y+r*.24,z+(z<0?-.025:.025)); phoneRig.add(glint); };
  // Slim metal chassis and dark front glass.
  addBox(.70,1.36,.095,frameMat,0,0,0);
  addBox(.674,1.326,.018,blackMat,0,0,.052);
  addBox(.638,1.255,.009,glassMat,0,-.005,.063);
  // Subtle screen reflection and camera island on the rear.
  const reflection = new THREE.Mesh(new THREE.PlaneGeometry(.22,.86),new THREE.MeshBasicMaterial({color:'#9bb4ca',transparent:true,opacity:.055}));
  reflection.position.set(-.18,0,.069); phoneRig.add(reflection);
  addBox(.22,.28,.018,blackMat,-.205,.49,-.056);
  addLens(-.26,.57,-.071,.047); addLens(-.15,.57,-.071,.047); addLens(-.205,.445,-.071,.047);
  const flash=new THREE.Mesh(new THREE.CircleGeometry(.018,16),flashMat); flash.position.set(-.205,.365,-.069); phoneRig.add(flash);
  // Earpiece, front camera, slim buttons and charging port.
  addBox(.105,.012,.008,blackMat,0,.625,.071);
  const selfie=new THREE.Mesh(new THREE.CircleGeometry(.018,14),lensMat); selfie.position.set(.105,.625,.071); phoneRig.add(selfie);
  addBox(.018,.16,.026,edgeMat,.357,.28,0);
  addBox(.018,.105,.026,edgeMat,-.357,.34,0);
  addBox(.018,.075,.026,edgeMat,-.357,.205,0);
  addBox(.12,.018,.024,blackMat,0,-.674,0);
  for(let i=0;i<6;i++){ const port=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.012,8),blackMat); port.rotation.z=Math.PI/2; port.position.set(-.045+i*.018,-.675,.012); phoneRig.add(port); }
  // Hand grip: palm, thumb and cuff remain attached to the physical prop.
  const handMat = new THREE.MeshStandardMaterial({ color: '#bd896d', roughness: .86 });
  const palm = new THREE.Mesh(new THREE.CapsuleGeometry(.105,.22,4,8),handMat);
  palm.position.set(.015,-.79,-.025); palm.rotation.z=-.08; phoneRig.add(palm);
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(.045,.31,4,8),handMat);
  thumb.rotation.set(.05,0,-.45); thumb.position.set(.355,-.18,.045); phoneRig.add(thumb);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.12,.155,.34,16),new THREE.MeshStandardMaterial({color:'#263f58',roughness:.92}));
  sleeve.rotation.x=Math.PI/2; sleeve.position.set(.015,-.98,-.12); phoneRig.add(sleeve);
  phoneRig.position.set(.29,-.12,-.88); phoneRig.rotation.set(-.12,-.18,-.1); phoneRig.visible=false; cam.add(phoneRig);
  SK.phone3d = { set(open) {
    const show = !!open && st === 'play';
    if (thirdPerson) { if (phoneRig.parent !== avatar.children[5]) { phoneRig.parent && phoneRig.parent.remove(phoneRig); avatar.children[5].add(phoneRig); phoneRig.scale.setScalar(.48); phoneRig.position.set(.015, -.49, .1); phoneRig.rotation.set(-.1, 0, -.08); } }
    else if (phoneRig.parent !== cam) { phoneRig.parent && phoneRig.parent.remove(phoneRig); cam.add(phoneRig); phoneRig.scale.setScalar(1); phoneRig.position.set(.29, -.12, -.88); phoneRig.rotation.set(-.12, -.18, -.1); }
    phoneRig.visible = show;
  }, coz() { phoneRig.visible = false; if (phoneRig.parent) phoneRig.parent.remove(phoneRig); cam.add(phoneRig); phoneRig.scale.setScalar(1); phoneRig.position.set(.29, -.12, -.88); phoneRig.rotation.set(-.12, -.18, -.1); }, get visible() { return phoneRig.visible; } };
  if (C.test) SK.game = { G, P, inp, key, cam, scene, R, tick, vis, guards: () => guards, spots, studs, get st() { return st; }, set st(v) { st = v; }, get earned() { return earned; }, get bag() { return bag; }, get time() { return time; }, get strikes() { return strikes; }, set strikes(v) { strikes = v; }, get level() { return level; }, get pr() { return pr; }, get save() { return save; }, startDay, morning, M, TK, get W() { return W; }, callVeli, resume, title, pause, endDay, brief, enter, render() { vis(); R.render(scene, cam); }, manual(b) { manual = b; if (!b) { last = 0; requestAnimationFrame(frame); } }, get target() { return target; }, doAct, sees, val, jump, scare, answer, sit, stand, get per() { return per; }, get les() { return les; }, get absent() { return absent; }, ghost: () => ghost, skip(t) { time = t; }, quota, total, DAYLEN };
  SK.booted = true; title(); requestAnimationFrame(frame);
}
boot().catch(e => { SK.booted = false; SK.sys.note('açılış', e.message); SK.sys.fatal(T('Oyun açılamadı'), T('Beklenmeyen bir hata oldu.')); });
}
