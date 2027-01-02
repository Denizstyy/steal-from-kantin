// Tek kişilik roleplay: Kantinci, Öğretmen ya da Müdür olup yaramazlık yapan öğrencileri suçüstü yakala.
// Öğrenci rolü oyunun kendisidir. Günlük kayda dokunmaz; yalnız cüzdana para ve rol başına nöbet sayısı yazar.
{
const T = (...a) => SK.T(...a), C = SK.cfg.rol, L = 8, $ = id => document.getElementById(id);
const pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a);
const ROL = {
  k: { ad: 'Kantinci', look: 'k', kay: 'nk', yer: { x: -6.6, y: L, z: 5.6, yaw: -1.57 }, tur: ['kantin'], is: 'Kantinden bir şey aşırıp merdivene koşanları yakala.' },
  o: { ad: 'Öğretmen', look: 'd', kay: 'no', yer: { x: -4.4, y: L, z: -4.2, yaw: -1.57 }, tur: ['sinif'], ders: true, is: 'Derste sıralardan eşya alıp kaçanları merdivene varmadan yakala.' },
  m: { ad: 'Müdür', look: 'm', kay: 'nm', yer: { x: 0, y: 4, z: 0, yaw: 1.57 }, ihbar: true, tur: ['kantin', 'sinif', 'duvar'], is: 'Bütün okul senin. Hırsızları ve bahçe duvarından kaçanları yakala.' }
};
const SOZ = ['Tamam, geri koyuyorum!', 'Öğretmenim, valla ben değildim!', 'Bir daha yapmam, söz!', 'Nereden çıktınız ya!'];
let K, rol = null, R = null, kisiler = [], tutulan = 0, kacan = 0, hedef = 0, seviye = 0, model = null, bitti = false, ox = 0, oz = 0;

function ekran() {
  K.menu(); const s = K.save, kart = (id, ad, is, n) => `<div><b>${T(ad)}</b><small>${T(is)}${n ? '<br>' + T('Tamamlanan nöbet: {0}', n) : ''}</small><button id="r-${id}" class="${id === 'k' ? 'red' : ''}">${T('Oyna')}</button></div>`;
  K.G.show(`<div class="card rol"><h2>${T('Roleplay')}</h2><p>${T('Tek başına oyna: rolünü seç. Her nöbet en çok {0} saniye sürer.', C.sure)}</p><div class="shop">${kart('k', ROL.k.ad, ROL.k.is, s.nk)}${kart('o', ROL.o.ad, ROL.o.is, s.no)}${kart('m', ROL.m.ad, ROL.m.is, s.nm)}${kart('g', 'Öğrenci', 'Hikâyeyi oyna: kantinden aşır, derse gir, yakalanma.')}</div><div class="btns"><button id="bk" class="quiet">${T('Ana menü')}</button></div></div>`);
  for (const k in ROL) K.G.on('r-' + k, () => basla(k)); K.G.on('r-g', K.ogrenci); K.G.on('bk', K.title);
}
function basla(k) {
  temizle(); rol = k; R = ROL[k]; seviye = K.save[R.kay]; tutulan = kacan = 0; bitti = false; hedef = k === 'm' ? Math.min(C.hedefMudur, C.hedef + seviye) : Math.min(C.hedefMax, C.hedef + seviye); // Müdür üç katı dolaşır: hedefi ve kalabalığı az
  K.hazirla({ ...R.yer, look: R.look, ders: !!R.ders, sure: C.sure }); document.body.classList.add('rolde');
  const n = k === 'm' ? 1 : Math.min(C.kisiMax, 1 + seviye / 2 | 0); for (let i = 0; i < n; i++) { const m = SK.char(SK.data.pupils[i % 3]); K.scene.add(m); m.visible = false; kisiler.push({ m, st: 'bekle', t: 2.5 + i * 7, x: 0, y: 0, z: 0, r: 0, sp: 0, n: i }); }
  K.msg(T('{0}: {1} kişiyi suçüstü yakala. {2} kişi kaçarsa nöbet biter.', T(R.ad), hedef, C.kacan), 5);
}
function temizle() { for (const q of kisiler) { K.scene.remove(q.m); q.m.traverse(o => { if (o.geometry && o.geometry !== SK._sg) o.geometry.dispose(); }); } kisiler = []; rol = null; document.body.classList.remove('rolde'); }
function birak() { if (!rol) return; temizle(); K.topla(); }

/* ---------- yaramazlar ---------- */
function dogur(q) { // gözden uzak bir merdivenden gelir
  const tur = pick(R.tur), P = K.P, yan = Math.abs(P.y - L) < 2 && Math.abs(P.x) > 6 ? -Math.sign(P.x) : pick([-1, 1]); q.tur = tur; q.path = null; q.esya = null; q.s = null;
  if (tur === 'duvar') { Object.assign(q, { x: rnd(-6, 6), y: 0, z: 1, git: { x: -18.4, y: 0, z: 14 }, kac: { x: -18.4, y: 0, z: 28.8 } }); }
  else {
    const l = K.spots.filter(s => s.item && !kisiler.some(o => o !== q && o.s === s) && (tur === 'sinif' ? s.zone === 'sinif' && s.f === 2 : !s.zone && Math.abs(s.x) < 5.5 && s.z > 7.2 && s.z < 7.6)); if (!l.length) { q.t = 2; return; }
    const s = q.s = pick(l); q.git = tur === 'sinif' ? { x: s.x + .66, y: L, z: s.z } : { x: s.x, y: L, z: 6.5 };
    Object.assign(q, tur === 'sinif' && R.ders ? { x: rnd(1, 4), y: L, z: -8.8 } : { x: yan * 20.5, y: L, z: rnd(-1, 1) }); q.kac = { x: pick([-1, 1]) * 20.5, y: L, z: 0 };
  }
  q.st = 'gel'; q.m.visible = true; if (R.ihbar) { K.S.hm(); K.msg(T({ kantin: 'İhbar: kantinde bir şüpheli var!', sinif: 'İhbar: lise sınıfında bir şüpheli var!', duvar: 'İhbar: biri bahçeye çıkıp kaçacak!' }[tur]), 3); }
}
function hizi(q) { return Math.min(C.kosMax, C.kos + seviye * C.kosArt) * (q.tur === 'duvar' ? 1.05 : 1); }
function oynat(q, dt) {
  q.sp = 0; let md = 'walk';
  if (q.st === 'bekle') { q.m.visible = false; if ((q.t -= dt) <= 0) dogur(q); return; }
  if (q.st === 'gel') { if (K.go(q, q.git, 2.4, dt)) { q.st = 'is'; q.t = q.tur === 'duvar' ? .3 : C.calma; if (q.s) q.want = q.tur === 'sinif' ? -Math.PI / 2 : 0; } }
  else if (q.st === 'is') { md = 'work'; if ((q.t -= dt) <= 0) { if (q.s && q.s.item) { q.esya = q.s.item; K.put(q.s, null); } q.st = 'kac'; q.path = null; K.S.hm(); K.msg(T({ kantin: 'Kantinden eşya aşırdı, kaçıyor!', sinif: 'Sıradan eşya aldı, kaçıyor!', duvar: 'Biri bahçe duvarına koşuyor!' }[q.tur]), 2); } }
  else if (q.st === 'kac') { md = 'chase'; if (K.go(q, q.kac, hizi(q), dt)) { q.st = 'bekle'; q.t = rnd(2, 5); q.m.visible = false; kacan++; K.S.no(); K.msg(T('Kaçtı! {0}/{1}', kacan, C.kacan), 2.5); K.hudTop(); return; } }
  else if (q.st === 'yak') { md = ''; q.want = Math.atan2(K.P.x - q.x, K.P.z - q.z); if ((q.t -= dt) <= 0) { q.st = 'bekle'; q.t = rnd(2, 5); return; } }
  if (q.want !== undefined) q.r += Math.atan2(Math.sin(q.want - q.r), Math.cos(q.want - q.r)) * Math.min(1, dt * 9);
  q.m.visible = Math.abs(q.y - K.P.y) < 3; q.m.position.set(q.x, q.y, q.z); q.m.rotation.y = q.r; q.m.userData.anim(dt, q.sp, md);
}
const suclu = q => q.st === 'is' && q.tur !== 'duvar' || q.st === 'kac';
function yakala(q) {
  if (!suclu(q)) return; if (q.s && q.esya) K.put(q.s, q.esya); q.esya = null; q.st = 'yak'; q.t = 1.8; q.sp = 0; tutulan++; K.S.right(); K.pop(T('Yakaladın!'), 'rare'); K.msg(`"${T(pick(SOZ))}"`, 2); K.hudTop();
}
function target(test) { for (const q of kisiler) if (suclu(q) && Math.abs(q.y - K.P.y) < 1.5) test(q.x, q.y + 1.1, q.z, 2.5, () => ({ k: 'yakala-' + q.n, t: .12, lab: 'Yakala', txt: T('Yakala'), fn: () => yakala(q) })); }
function tick(dt) {
  const P = K.P, kosuyor = Math.hypot(P.x - ox, P.z - oz) > 1.5 * dt; ox = P.x; oz = P.z; // üstüne yürüyünce yakalar; duran oyuncu düğmeye basmalı
  for (const q of kisiler) { oynat(q, dt); if (kosuyor && suclu(q) && Math.abs(q.y - P.y) < 1.4 && Math.hypot(q.x - P.x, q.z - P.z) < .95) yakala(q); }
  if (tutulan >= hedef) son(true); else if (kacan >= C.kacan) son(false, T('{0} kişi elinden kaçtı.', kacan)); else if (K.time >= K.len) son(false, T('Zil çaldı!'));
}
function son(ok, neden) {
  if (bitti) return; bitti = true; const para = tutulan * C.pay + (ok ? C.odul : 0), k = rol, ad = R.ad, n = tutulan, h = hedef, s = K.save; if (ok) s[R.kay]++; s.money += para; K.persist(); K.S[ok ? 'win' : 'bell'](); K.son(); temizle(); K.topla();
  K.G.show(`<div class="card"><h2>${ok ? T('Nöbet tamam!') : T('Nöbet bitti')}</h2><p>${ok ? T('{0} olarak {1} kişiyi yakaladın.', T(ad), n) : `${neden} ${T('Yakalanan: {0} / {1}', n, h)}`}</p><p class="money">+${para}₺</p>${ok ? `<p>${T('Sonraki nöbet daha zor olacak.')}</p>` : ''}<div class="btns"><button id="go" class="red">${ok ? T('Sıradaki nöbet') : T('Tekrar dene')}</button><button id="rs">${T('Rol değiştir')}</button><button id="bk" class="quiet">${T('Ana menü')}</button></div></div>`);
  K.G.on('go', () => basla(k)); K.G.on('rs', ekran); K.G.on('bk', K.title);
}
function hudTop() {
  $('day').textContent = T(R.ad); $('qbar').style.width = Math.min(100, tutulan / hedef * 100) + '%'; $('qtxt').textContent = T('Yakalanan: {0} / {1}', tutulan, hedef); $('quest').textContent = T('Kaçan: {0} / {1}', kacan, C.kacan); $('quest').className = '';
  $('strikes').innerHTML = Array.from({ length: C.kacan }, (_, i) => `<i class="${i < kacan ? 'x' : ''}">X</i>`).join('');
}
function marks(proj) { const P = K.P, l = kisiler.filter(q => suclu(q) || R.ihbar && (q.st === 'gel' || q.st === 'is')).map(q => ({ q, d: Math.hypot(q.x - P.x, q.z - P.z) + Math.abs(q.y - P.y) * 6 })).sort((a, b) => a.d - b.d);
  for (const [i, id] of ['mark', 'mark2', 'mark3'].entries()) { const o = l[i], e = $(id); if (!o) { e.style.opacity = 0; continue; } const q = o.q, kat = Math.abs(q.y - P.y) > 2, y = kat ? T(['Lobi', 'Ortaokul', 'Lise'][Math.round(q.y / 4)]) : Math.round(o.d) + ' m'; e.lastElementChild.textContent = (!suclu(q) ? T('Şüpheli') : q.tur === 'duvar' ? T('Okuldan kaçıyor') : T('Hırsız')) + ' · ' + y; proj(e, q.x, q.y + 2.1, q.z, true); } }
SK.rol = { init(k) { K = k; }, ekran, basla, birak, tick, target, hudTop, marks, get on() { return !!rol; }, get rol() { return rol; }, get test() { return { kisiler, tutulan, kacan, hedef, seviye }; } };
}
